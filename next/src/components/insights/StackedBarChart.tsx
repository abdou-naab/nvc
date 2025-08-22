"use client";

import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

interface StackedBarChartProps {
  data: Array<{ [key: string]: any }>;
  config: ChartConfig;
}

export function StackedBarChart({ data, config }: StackedBarChartProps) {
  const configEntries = Object.entries(config);

  return (
    <Card>
      <CardContent>
        <ChartContainer className="mx-auto max-h-[400px]" config={config}>
          <BarChart
            data={data}
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              tickFormatter={(value) => {
                const [year, month, day] = value.split("-");
                const monthNames = [
                  "Jan",
                  "Feb",
                  "Mar",
                  "Apr",
                  "May",
                  "Jun",
                  "Jul",
                  "Aug",
                  "Sep",
                  "Oct",
                  "Nov",
                  "Dec",
                ];
                return `${monthNames[parseInt(month) - 1]} ${parseInt(day)}`;
              }}
            />
            <ChartTooltip content={<ChartTooltipContent ignoreZeros />} />
            <ChartLegend content={<ChartLegendContent />} />
            {configEntries.map(([key, { color }], index, array) => {
              const isFirst = index === 0;
              const isLast = index === array.length - 1;
              let radius: [number, number, number, number] = [0, 0, 0, 0];
              if (isFirst) radius = [0, 0, 4, 4];
              if (isLast) radius = [4, 4, 0, 0];
              return (
                <Bar
                  key={key}
                  dataKey={key}
                  stackId="a"
                  fill={color}
                  radius={radius}
                />
              );
            })}
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
