import { DateContributions } from "@/data/types";
import { formatDate } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ProjectActivityHeatmapProps {
  data: DateContributions[];
  date: {
    value: string | Date | undefined;
    setter: (date: string | Date | undefined) => void;
  };
  year: {
    value: number | string;
    setter: (year: number | string) => void;
  };
}

export default function ProjectActivityHeatmap({
  data,
  date,
  year,
}: ProjectActivityHeatmapProps) {
  const generateDatesForYear = (year: number) => {
    const dates = [];
    const start = new Date(year, 0, 1);
    const end = new Date(year, 11, 31);
    let current = start;

    while (current <= end) {
      dates.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    return dates;
  };

  const getContributionLevel = (count: number) => {
    if (count === 0) return 0;
    if (count <= 3) return 1;
    if (count <= 6) return 2;
    if (count <= 9) return 3;
    return 4;
  };

  //  O(1) lookup
  const contributionMap = new Map(
    data.map((item) => [new Date(item.date).toISOString().split("T")[0], item])
  );

  const allDates = generateDatesForYear(Number(year.value));
  const weeks = [];
  let currentWeek: any = [];

  allDates.forEach((date) => {
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
    currentWeek.push(date);
  });
  if (currentWeek.length > 0) {
    weeks.push(currentWeek);
  }

  const years = Array.from(
    { length: 10 },
    (_, i) => new Date().getFullYear() - i
  );

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Activity</CardTitle>
        <Select
          value={year.value.toString()}
          onValueChange={(v) => year.setter(Number(v))}
        >
          <SelectTrigger className="w-[120px]">
            <SelectValue placeholder="Select year" />
          </SelectTrigger>
          <SelectContent>
            {years.map((y) => (
              <SelectItem key={y} value={y.toString()}>
                {y}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent>
        <div className="flex gap-1">
          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="flex flex-col gap-1">
              {week.map((day: any) => {
                const dateStr = day.toISOString().split("T")[0];
                const dayData = contributionMap.get(dateStr);
                const level = getContributionLevel(
                  dayData?.totalContributions || 0
                );

                return (
                  <HoverCard key={dateStr}>
                    <HoverCardTrigger>
                      <div
                        onClick={() => date.setter(day)}
                        className={`w-3 h-3 rounded-sm cursor-pointer transition-colors ${
                          level === 0
                            ? "bg-zinc-100 dark:bg-zinc-800"
                            : level === 1
                            ? "bg-green-200 dark:bg-green-900"
                            : level === 2
                            ? "bg-green-300 dark:bg-green-700"
                            : level === 3
                            ? "bg-green-400 dark:bg-green-600"
                            : "bg-green-500 dark:bg-green-500"
                        }`}
                      />
                    </HoverCardTrigger>
                    <HoverCardContent className="w-fit">
                      <div className="flex flex-col gap-1 text-sm">
                        <span className="font-medium">{formatDate(day)}</span>
                        <span>
                          {dayData?.totalContributions || 0} contributions
                        </span>
                      </div>
                    </HoverCardContent>
                  </HoverCard>
                );
              })}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
