'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { useDataStream } from '@/hooks/use-data-stream';
import type { SensorData } from '@/lib/types';
import { Icons } from '@/components/icons';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type TimeRange = '1h' | '6h' | '24h';

const chartConfigs = {
  temperature: {
    label: 'Temperature',
    color: 'hsl(var(--chart-1))',
    unit: '°C',
    icon: Icons.Temperature
  },
  humidity: {
    label: 'Humidity',
    color: 'hsl(var(--chart-2))',
    unit: '%',
    icon: Icons.Humidity
  },
  soilMoisture: {
    label: 'Soil Moisture',
    color: 'hsl(var(--chart-4))',
    unit: '%',
    icon: Icons.SoilMoisture
  },
  lightIntensity: {
    label: 'Light Intensity',
    color: 'hsl(var(--chart-5))',
    unit: ' lux',
    icon: Icons.Light
  },
};

export default function VisualizationPage() {
  const [timeRange, setTimeRange] = useState<TimeRange>('1h');
  const { data: sensorData, loading } = useDataStream<'sensor_data'>('sensor_data', { timeRange });

  const chartData = (sensorData as SensorData[]).map(d => ({
    ...d,
    timestamp: new Date(d.timestamp),
    time: new Date(d.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  })).reverse();

  return (
    <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Data Visualization</h1>
          <p className="text-muted-foreground">Detailed charts for all greenhouse parameters.</p>
        </div>
        <Select value={timeRange} onValueChange={(value: TimeRange) => setTimeRange(value)}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select time range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1h">Last 1 hour</SelectItem>
            <SelectItem value="6h">Last 6 hours</SelectItem>
            <SelectItem value="24h">Last 24 hours</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {Object.entries(chartConfigs).map(([key, config]) => (
          <Card key={key} id={key}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="grid gap-1">
                <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                  <config.icon className="h-5 w-5 text-muted-foreground" />
                  {config.label}
                </CardTitle>
                <CardDescription>Historical data for the last {timeRange.replace('h', ' hour')}.</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-60 w-full">
                <ChartContainer config={{ [key]: { label: config.label, color: config.color } }}>
                  <AreaChart data={chartData} margin={{ left: 12, right: 12, top: 10, bottom: 0 }}>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" />
                    <XAxis dataKey="time" tickLine={false} axisLine={false} tickMargin={8} tickCount={6} />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                      tickCount={4}
                      unit={config.unit}
                    />
                    <ChartTooltip
                      cursor={true}
                      content={
                        <ChartTooltipContent
                          indicator="dot"
                          formatter={(value) => `${Number(value).toFixed(1)}${config.unit}`}
                        />
                      }
                    />
                    <defs>
                      <linearGradient id={`fill${key}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={config.color} stopOpacity={0.8}/>
                        <stop offset="95%" stopColor={config.color} stopOpacity={0.1}/>
                      </linearGradient>
                    </defs>
                    <Area
                      dataKey={key}
                      type="monotone"
                      fill={`url(#fill${key})`}
                      stroke={config.color}
                      strokeWidth={2}
                      dot={false}
                    />
                  </AreaChart>
                </ChartContainer>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
