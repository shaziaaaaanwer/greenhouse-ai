'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useDataStream } from '@/hooks/use-data-stream';
import type { SensorData, PredictionData } from '@/lib/types';
import { addDoc } from '@/lib/firestore-client';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis, ReferenceDot, Legend } from 'recharts';
import { BrainCircuit } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

type Horizon = '1' | '3' | '6';

export default function PredictionsPage() {
  const [horizon, setHorizon] = useState<Horizon>('1');
  const [isPredicting, setIsPredicting] = useState(false);
  
  const { data: sensorData, loading: sensorLoading } = useDataStream<'sensor_data'>('sensor_data', { timeRange: '6h' });
  const { data: predictionData, loading: predictionLoading } = useDataStream<'predictions'>('predictions', { timeRange: '6h' });

  const handlePredict = async () => {
    setIsPredicting(true);
    const latestSensorData = sensorData[0];
    if (!latestSensorData) {
      setIsPredicting(false);
      return;
    }

    const predictions: Omit<PredictionData, 'id'>[] = [];
    let lastTemp = latestSensorData.temperature;
    let lastHum = latestSensorData.humidity;

    const steps = parseInt(horizon) * 4; // 15-min intervals

    for (let i = 1; i <= steps; i++) {
      const futureTimestamp = new Date(new Date().getTime() + i * 15 * 60 * 1000);
      lastTemp += (Math.random() - 0.45) * 0.5; // Simulate a slight trend
      lastHum += (Math.random() - 0.5) * 1.5;

      // Clamp values
      lastTemp = Math.max(15, Math.min(40, lastTemp));
      lastHum = Math.max(30, Math.min(90, lastHum));
      
      const newPrediction = {
        timestamp: futureTimestamp,
        temperature: parseFloat(lastTemp.toFixed(2)),
        humidity: parseFloat(lastHum.toFixed(2)),
      };
      await addDoc('predictions', newPrediction);
      predictions.push(newPrediction);
    }
    
    setTimeout(() => setIsPredicting(false), 1000); // Simulate API delay
  };

  const combinedData = [
    ...sensorData.map(d => ({ ...d, type: 'real' as const, time: new Date(d.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) })),
    ...predictionData.map(d => ({ ...d, type: 'predicted' as const, time: new Date(d.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }))
  ].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());


  const predictedRangeTemp = predictionData.length > 0 ? {
    min: Math.min(...predictionData.map(p => p.temperature)),
    max: Math.max(...predictionData.map(p => p.temperature))
  } : null;

  const predictedRangeHum = predictionData.length > 0 ? {
    min: Math.min(...predictionData.map(p => p.humidity)),
    max: Math.max(...predictionData.map(p => p.humidity))
  } : null;


  return (
    <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><BrainCircuit /> AI Predictions</CardTitle>
            <CardDescription>Predict future temperature and humidity based on current trends.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col sm:flex-row items-center gap-4">
            <p className="font-medium">Prediction Horizon:</p>
            <Select value={horizon} onValueChange={(value: Horizon) => setHorizon(value)}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Select horizon" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1 Hour</SelectItem>
                <SelectItem value="3">3 Hours</SelectItem>
                <SelectItem value="6">6 Hours</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={handlePredict} disabled={isPredicting}>
              {isPredicting ? 'Predicting...' : 'Generate Forecast'}
            </Button>
          </CardContent>
          {(predictedRangeTemp || predictedRangeHum) && !isPredicting && (
             <CardFooter className="flex flex-col items-start gap-2 border-t pt-4">
                <h3 className="font-semibold">Forecast Summary (next {horizon}h):</h3>
                <div className="text-sm text-muted-foreground flex gap-4">
                  {predictedRangeTemp && <p>Temperature: {predictedRangeTemp.min.toFixed(1)}°C - {predictedRangeTemp.max.toFixed(1)}°C</p>}
                  {predictedRangeHum && <p>Humidity: {predictedRangeHum.min.toFixed(1)}% - {predictedRangeHum.max.toFixed(1)}%</p>}
                </div>
            </CardFooter>
          )}
        </Card>

        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle>Temperature Forecast</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80 w-full">
            {sensorLoading ? <Skeleton className="h-full w-full"/> : (
              <ChartContainer config={{
                  temperature: { label: "Actual", color: "hsl(var(--chart-1))" },
                  predicted_temp: { label: "Predicted", color: "hsl(var(--chart-1))" },
                }}>
                <AreaChart data={combinedData} margin={{ left: 12, right: 12 }}>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="time" tickLine={false} axisLine={false} tickMargin={8} />
                  <YAxis unit="°C" tickLine={false} axisLine={false} tickMargin={8} />
                  <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />
                  <defs>
                      <linearGradient id="fillTemp" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0.1}/>
                      </linearGradient>
                  </defs>
                  <Area dataKey={(d) => d.type === 'real' ? d.temperature : null} type="monotone" fill="url(#fillTemp)" stroke="hsl(var(--chart-1))" name="Actual" strokeWidth={2} dot={false} />
                  <Area dataKey={(d) => d.type === 'predicted' ? d.temperature : null} type="monotone" fill="url(#fillTemp)" stroke="hsl(var(--chart-1))" name="Predicted" strokeWidth={2} strokeDasharray="5 5" dot={false} />
                  <Legend />
                </AreaChart>
              </ChartContainer>
            )}
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle>Humidity Forecast</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80 w-full">
            {sensorLoading ? <Skeleton className="h-full w-full"/> : (
               <ChartContainer config={{
                humidity: { label: "Actual", color: "hsl(var(--chart-2))" },
                predicted_hum: { label: "Predicted", color: "hsl(var(--chart-2))" },
              }}>
                <AreaChart data={combinedData} margin={{ left: 12, right: 12 }}>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="time" tickLine={false} axisLine={false} tickMargin={8} />
                  <YAxis unit="%" tickLine={false} axisLine={false} tickMargin={8} />
                  <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />
                   <defs>
                      <linearGradient id="fillHum" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0.1}/>
                      </linearGradient>
                  </defs>
                  <Area dataKey={(d) => d.type === 'real' ? d.humidity : null} type="monotone" fill="url(#fillHum)" stroke="hsl(var(--chart-2))" name="Actual" strokeWidth={2} dot={false} />
                  <Area dataKey={(d) => d.type === 'predicted' ? d.humidity : null} type="monotone" fill="url(#fillHum)" stroke="hsl(var(--chart-2))" name="Predicted" strokeWidth={2} strokeDasharray="5 5" dot={false}/>
                  <Legend />
                </AreaChart>
              </ChartContainer>
            )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
