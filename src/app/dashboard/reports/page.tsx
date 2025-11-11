'use client';

import { useEffect, useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getHistoricalData } from '@/hooks/use-data-stream';
import { summarizeDailyReport } from '@/ai/flows/summarize-daily-report';
import type { SensorData, AlertData } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { FileText } from 'lucide-react';

export default function ReportsPage() {
  const [summary, setSummary] = useState('');
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const generateReport = async () => {
    setLoading(true);
    try {
      const sensorData = (await getHistoricalData('sensor_data', 24)) as SensorData[];
      const alertData = (await getHistoricalData('alerts', 24)) as AlertData[];
      
      if (sensorData.length === 0) {
        setStats({
          avgTemp: 'N/A',
          minTemp: 'N/A',
          maxTemp: 'N/A',
          avgHumidity: 'N/A',
          alertCount: 0,
        });
        setSummary('Not enough data to generate a report for the last 24 hours.');
        setLoading(false);
        return;
      }
      
      const temps = sensorData.map(d => d.temperature);
      const hums = sensorData.map(d => d.humidity);

      const calculatedStats = {
        avgTemp: (temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(1),
        minTemp: Math.min(...temps).toFixed(1),
        maxTemp: Math.max(...temps).toFixed(1),
        avgHumidity: (hums.reduce((a, b) => a + b, 0) / hums.length).toFixed(1),
        alertCount: alertData.length,
      };
      setStats(calculatedStats);

      const reportInput = `
        Last 24 hours greenhouse data summary:
        - Average Temperature: ${calculatedStats.avgTemp}°C (Min: ${calculatedStats.minTemp}°C, Max: ${calculatedStats.maxTemp}°C)
        - Average Humidity: ${calculatedStats.avgHumidity}%
        - Total Alerts Triggered: ${calculatedStats.alertCount}
        - Recent sensor readings (latest first):
        ${sensorData.slice(0, 10).map(d => `  - Temp: ${d.temperature.toFixed(1)}°C, Hum: ${d.humidity.toFixed(1)}%`).join('\n')}
      `;

      const result = await summarizeDailyReport({ dailyReport: reportInput });
      setSummary(result.summary);
    } catch (error) {
      console.error('Failed to generate report:', error);
      setSummary('An error occurred while generating the report.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generateReport();
  }, []);

  const StatItem = ({ label, value, unit }: { label: string, value: string | number, unit?: string }) => (
    <div className="flex justify-between items-baseline">
      <p className="text-muted-foreground">{label}</p>
      {loading ? <Skeleton className="h-6 w-20" /> : <p className="text-lg font-bold">{value} {unit}</p>}
    </div>
  )

  return (
    <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Daily Reports</h1>
          <p className="text-muted-foreground">Generate a summary report of greenhouse conditions.</p>
        </div>
        <Button onClick={generateReport} disabled={loading}>
          {loading ? 'Generating...' : 'Regenerate Report'}
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>Key Metrics (24h)</CardTitle>
            <CardDescription>At-a-glance statistics.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <StatItem label="Average Temperature" value={stats?.avgTemp ?? ''} unit="°C" />
            <StatItem label="Min Temperature" value={stats?.minTemp ?? ''} unit="°C" />
            <StatItem label="Max Temperature" value={stats?.maxTemp ?? ''} unit="°C" />
            <StatItem label="Average Humidity" value={stats?.avgHumidity ?? ''} unit="%" />
            <StatItem label="Alerts Triggered" value={stats?.alertCount ?? 0} />
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><FileText /> AI-Generated Summary</CardTitle>
            <CardDescription>A concise summary of the daily report, highlighting key trends and anomalies.</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            ) : (
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{summary}</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
