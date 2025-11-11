'use client';

import { StatCard } from '@/components/stat-card';
import { Icons } from '@/components/icons';
import { useDataStream } from '@/hooks/use-data-stream';
import type { SensorData } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardPage() {
  const { data: latestData, loading } = useDataStream<'sensor_data'>('sensor_data', { limit: 1 });
  const { data: historicalData } = useDataStream<'sensor_data'>('sensor_data', { limit: 20 });
  
  const currentData = latestData[0] as SensorData | undefined;

  const getTrend = (key: keyof SensorData) => {
    if (historicalData.length < 2) return 0;
    const current = historicalData[0]?.[key] as number ?? 0;
    const previous = historicalData[1]?.[key] as number ?? 0;
    return current - previous;
  }

  const parameters = [
    {
      title: 'Temperature',
      icon: Icons.Temperature,
      value: currentData?.temperature,
      unit: '°C',
      trend: getTrend('temperature'),
      dataKey: 'temperature',
      color: 'hsl(var(--chart-1))',
      link: '/dashboard/visualization#temperature'
    },
    {
      title: 'Humidity',
      icon: Icons.Humidity,
      value: currentData?.humidity,
      unit: '%',
      trend: getTrend('humidity'),
      dataKey: 'humidity',
      color: 'hsl(var(--chart-2))',
      link: '/dashboard/visualization#humidity'
    },
    {
      title: 'Soil Moisture',
      icon: Icons.SoilMoisture,
      value: currentData?.soilMoisture,
      unit: '%',
      trend: getTrend('soilMoisture'),
      dataKey: 'soilMoisture',
      color: 'hsl(var(--chart-4))',
      link: '/dashboard/visualization#soil-moisture'
    },
    {
      title: 'Light Intensity',
      icon: Icons.Light,
      value: currentData?.lightIntensity,
      unit: ' lux',
      trend: getTrend('lightIntensity'),
      dataKey: 'lightIntensity',
      color: 'hsl(var(--chart-5))',
      link: '/dashboard/visualization#light-intensity'
    },
  ];

  if (loading && !currentData) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-[180px] w-full" />
        ))}
      </div>
    );
  }


  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {parameters.map((param) => (
            <StatCard 
                key={param.title}
                title={param.title}
                icon={param.icon}
                value={param.value}
                unit={param.unit}
                trend={param.trend}
                chartData={historicalData.map(d => ({ value: d[param.dataKey as keyof SensorData] as number, timestamp: d.timestamp })).reverse()}
                chartDataKey="value"
                chartColor={param.color}
                link={param.link}
            />
        ))}
    </div>
  );
}
