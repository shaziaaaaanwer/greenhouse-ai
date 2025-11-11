'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useDataStream } from '@/hooks/use-data-stream';
import type { AlertData } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';
import { Icons } from '@/components/icons';
import { Skeleton } from '@/components/ui/skeleton';

export default function AlertsPage() {
  const { data: alerts, loading } = useDataStream<'alerts'>('alerts', { limit: 50 });

  return (
    <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
      <Card>
        <CardHeader className="px-7">
          <CardTitle className="flex items-center gap-2"><Icons.Alerts />Automated Alerts Log</CardTitle>
          <CardDescription>A log of all triggered alerts when parameters exceed their thresholds.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Parameter</TableHead>
                <TableHead>Value</TableHead>
                <TableHead>Message / Recommendation</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading && alerts.length === 0 ? (
                [...Array(5)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-full" /></TableCell>
                  </TableRow>
                ))
              ) : alerts.length > 0 ? (
                alerts.map((alert: AlertData) => (
                  <TableRow key={alert.id}>
                    <TableCell>
                      {formatDistanceToNow(new Date(alert.timestamp), { addSuffix: true })}
                    </TableCell>
                    <TableCell>
                      <Badge variant="destructive">{alert.parameter}</Badge>
                    </TableCell>
                    <TableCell>
                      {alert.value.toFixed(1)} {alert.parameter === 'Temperature' ? '°C' : '%'}
                    </TableCell>
                    <TableCell className="max-w-[400px] truncate">{alert.message}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center">
                    No alerts triggered recently. System is stable.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
