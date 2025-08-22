import { DeveloperStatsDTO, RadarChartDataDTO } from "@/data/types";
import { ChartConfig } from "../ui/chart";
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { cn } from "@/lib/utils";

interface Props {
  data: RadarChartDataDTO;
}

export function UserRadarChart({ data }: Props) {
  const chartConfig: ChartConfig = {
    performance: {
      label: "Performance",
      color: "hsl(var(--chart-1))",
    },
  };
  const labelMap: Record<string, string> = {
    "Code Changes": "code changes",
    Collaboration: "comments on other's issues",
    Comments: "comments",
    Issues: "issue activity (reported + resolved + comments)",
    PRs: "pull request activity (created + reviewed)",
  };

  const radarChartData = [
    { name: "Code Changes", value: data.codeChanges },
    { name: "Collaboration", value: data.collaborationScore },
    { name: "Comments", value: data.commentActivity },
    { name: "Issues", value: data.issueActivity },
    { name: "PRs", value: data.prActivity },
  ];

  return (
    <ChartContainer
      config={chartConfig}
      className="w-full mx-auto aspect-square max-h-[300px]"
    >
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={radarChartData}>
          <ChartTooltip
            cursor={false}
            content={
              <ChartTooltipContent
                hideLabel
                formatter={(value, name, _, __, payload) => {
                  return (
                    <div
                      className={cn(
                        "flex w-full flex-wrap items-stretch gap-2",
                        "items-center"
                      )}
                    >
                      <div
                        className={cn(
                          "flex flex-1 flex-wrap justify-between leading-none",
                          "items-center"
                        )}
                      >
                        <span className="text-muted-foreground">
                          {(payload as any).name
                            ? labelMap[(payload as any).name]
                            : name}
                        </span>
                        {value && (
                          <span className="font-mono font-medium tabular-nums text-foreground ml-1">
                            {value.toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                }}
              />
            }
          />
          <PolarGrid gridType="circle" radialLines={false} />
          <PolarAngleAxis dataKey="name" tick={{ fontSize: 12 }} />
          <Radar
            name="Performance"
            dataKey="value"
            fill="hsl(var(--primary))"
            fillOpacity={0.6}
            stroke="hsl(var(--primary))"
            dot={{
              r: 4,
              fill: "hsl(var(--primary))",
              fillOpacity: 1,
            }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
