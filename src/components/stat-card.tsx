'use client';

import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowUpRight, ArrowDownRight, ArrowRight } from 'lucide-react';
import type { Icon } from '@/components/icons';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts';

interface StatCardProps {
  title: string;
  icon: Icon;
  value?: number;
  unit: string;
  trend: number;
  chartData: any[];
  chartDataKey: string;
  chartColor: string;
  link: string;
}

export function StatCard({
  title,
  icon: Icon,
  value,
  unit,
  trend,
  chartData,
  chartDataKey,
  chartColor,
  link
}: StatCardProps) {
  const TrendIcon = trend > 0 ? ArrowUpRight : ArrowDownRight;
  const trendColor = trend > 0 ? 'text-green-500' : 'text-red-500';

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">
          {value !== undefined ? `${value.toFixed(1)}${unit}` : 'Loading...'}
        </div>
        <div className="text-xs text-muted-foreground flex items-center">
            {trend !== 0 && (
                <>
                    <span className={trendColor}><TrendIcon className="inline h-4 w-4" /></span>
                    <span className="ml-1">{Math.abs(trend).toFixed(1)} {unit} from last</span>
                </>
            )}
        </div>
        <div className="h-[60px] w-full mt-2">
          <ChartContainer config={{
                [chartDataKey]: {
                  label: title,
                  color: chartColor,
                },
              }}>
            <AreaChart
                accessibilityLayer
                data={chartData}
                margin={{
                    left: -20,
                    right: 0,
                    top: 5,
                    bottom: 0,
                }}
                >
                <defs>
                    <linearGradient id={`fill${title}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={chartColor} stopOpacity={0.8}/>
                        <stop offset="95%" stopColor={chartColor} stopOpacity={0.1}/>
                    </linearGradient>
                </defs>
                <Area
                    dataKey={chartDataKey}
                    type="natural"
                    fill={`url(#fill${title})`}
                    stroke={chartColor}
                    stackId="a"
                />
                <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent hideLabel hideIndicator />}
                    formatter={(value) => `${value}${unit}`}
                />
            </AreaChart>
          </ChartContainer>
        </div>
      </CardContent>
      <CardFooter>
        <Link href={link} className="w-full">
            <Button variant="outline" className="w-full">
                View Full Details
                <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
