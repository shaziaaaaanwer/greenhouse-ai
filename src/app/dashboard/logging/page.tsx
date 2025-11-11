'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useDataStream } from '@/hooks/use-data-stream';
import type { SensorData, PredictionData, CombinedData } from '@/lib/types';
import { format } from 'date-fns';
import { Icons } from '@/components/icons';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { exportToCsv } from '@/lib/csv-export';
import { Badge } from '@/components/ui/badge';

export default function LoggingPage() {
  const { data: sensorData, loading: sensorLoading } = useDataStream<'sensor_data'>('sensor_data', { limit: 100 });
  const { data: predictionData, loading: predictionLoading } = useDataStream<'predictions'>('predictions', { limit: 100 });

  const loading = sensorLoading || predictionLoading;

  const combinedData: CombinedData[] = useMemo(() => {
    const sData = sensorData.map(d => ({
      ...d,
      type: 'real' as const,
      temperature: d.temperature,
      humidity: d.humidity,
      soilMoisture: d.soilMoisture,
      lightIntensity: d.lightIntensity,
    }));
    const pData = predictionData.map(d => ({
      ...d,
      type: 'predicted' as const,
      temperature: d.temperature,
      humidity: d.humidity,
      soilMoisture: null,
      lightIntensity: null,
    }));
    return [...sData, ...pData].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [sensorData, predictionData]);

  const handleExport = () => {
    exportToCsv(combinedData, `greenai-datalog-${new Date().toISOString().split('T')[0]}.csv`);
  };

  return (
    <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
      <Card>
        <CardHeader className="px-7">
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center gap-2"><Icons.Logging /> Data Logs</CardTitle>
              <CardDescription>A complete log of all simulated and predicted data from Firestore.</CardDescription>
            </div>
            <Button onClick={handleExport} disabled={combinedData.length === 0}>
                Export to CSV
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="max-h-[60vh] overflow-auto">
            <Table>
              <TableHeader className="sticky top-0 bg-background">
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Temperature (°C)</TableHead>
                  <TableHead className="text-right">Humidity (%)</TableHead>
                  <TableHead className="text-right">Soil Moisture (%)</TableHead>
                  <TableHead className="text-right">Light (lux)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading && combinedData.length === 0 ? (
                  [...Array(10)].map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20 ml-auto" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20 ml-auto" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20 ml-auto" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20 ml-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : combinedData.length > 0 ? (
                  combinedData.map((d) => (
                    <TableRow key={d.id}>
                      <TableCell>{format(new Date(d.timestamp), 'Pp')}</TableCell>
                      <TableCell>
                        <Badge variant={d.type === 'real' ? 'secondary' : 'outline'}>{d.type}</Badge>
                      </TableCell>
                      <TableCell className="text-right font-mono">{d.temperature?.toFixed(2) ?? '—'}</TableCell>
                      <TableCell className="text-right font-mono">{d.humidity?.toFixed(2) ?? '—'}</TableCell>
                      <TableCell className="text-right font-mono">{d.soilMoisture?.toFixed(2) ?? '—'}</TableCell>
                      <TableCell className="text-right font-mono">{d.lightIntensity?.toFixed(0) ?? '—'}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                      No data available. The simulation is starting...
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
