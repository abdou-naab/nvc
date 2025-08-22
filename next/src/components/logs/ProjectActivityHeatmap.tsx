"use client";

import React from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DateContributions } from "@/data/types";

interface ProjectActivityHeatmapProps {
  data: DateContributions[];
  selectedDate: {
    value: string | undefined;
    setter: (date: string | undefined) => void;
  };
  year: {
    value: number | string;
    setter: (year: number | string) => void;
  };
}
const levelColors = [
  "hsl(var(--muted) /0.3)", // 0: no activity
  "hsl(var(--primary) / 0.2)", // 1: low activity
  "hsl(var(--primary) / 0.4)", // 2: medium activity
  "hsl(var(--primary) / 0.7)", // 3: high activity
  "hsl(var(--primary))", // 4: very high activity
];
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

interface TooltipDay {
  date: string;
  count: number;
}
const dateToYMD = (date: Date) => {
  return date.toISOString().split("T")[0];
};

const ProjectActivityHeatmap: React.FC<ProjectActivityHeatmapProps> = ({
  data,
  selectedDate,
  year,
}) => {
  const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const getTooltipContent = (day: TooltipDay | null): string => {
    if (!day) return "";
    const date = new Date(day.date);
    const formattedDate = `${
      monthNames[date.getMonth()]
    } ${date.getDate()}, ${date.getFullYear()}`;
    const count = day.count;
    return `${count} ${
      count === 1 ? "activity" : "activities"
    } on ${formattedDate}`;
  };

  const generateCalendarData = (year: number) => {
    const startDate = new Date(Number(year), 0, 1);
    const endDate = new Date(Number(year), 11, 31);

    const dayOfWeek = startDate.getDay();
    if (dayOfWeek !== 0) {
      startDate.setDate(startDate.getDate() - dayOfWeek);
    }

    const monthLabels = [];
    let currentMonth = -1;
    const weeks = [];
    let currentDate = new Date(startDate);

    while (currentDate <= endDate) {
      const week = [];
      for (let i = 0; i < 7; i++) {
        const day = new Date(currentDate);
        // new month on the first day of the week
        if (i === 0 && day.getMonth() !== currentMonth) {
          currentMonth = day.getMonth();
          monthLabels.push({
            month: currentMonth,
            weekIndex: weeks.length,
          });
        }

        const dateString = day.toISOString().split("T")[0];

        const normalizedDay = dateToYMD(day);
        const normalizedNow = dateToYMD(new Date());

        const isInSelectedYear = day.getFullYear() === year;
        const isInFuture = normalizedDay > normalizedNow;

        if (isInSelectedYear && !isInFuture) {
          const record = data.find((record) => record.date == dateString);
          week.push({
            date: dateString,
            count: record?.totalContributions || 0,
            level: getActivityLevel(record?.totalContributions || 0),
          });
        } else {
          week.push({
            date: dateString,
            count: 0,
            level: 0,
          });
        }

        currentDate.setDate(currentDate.getDate() + 1);
      }

      weeks.push(week);
    }

    return { weeks, monthLabels };
  };
  //  normalization
  const maxActivity = Math.max(
    1,
    ...Object.values(data.map((d) => d.totalContributions))
  );

  const getActivityLevel = (count: number) => {
    if (count === 0) return 0;
    const normalizedValue = count / maxActivity;
    if (normalizedValue <= 0.25) return 1;
    if (normalizedValue <= 0.5) return 2;
    if (normalizedValue <= 0.75) return 3;
    return 4;
  };

  const { weeks, monthLabels } = generateCalendarData(Number(year.value));
  const cellSize = 12;
  const cellSpacing = 3;
  const cellSizeWithSpacing = cellSize + cellSpacing;

  return (
    <Card className="w-full overflow-hidden">
      <CardHeader>
        <CardTitle>Project Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-40" type="always">
          <div className="flex w-[800px] px-4 mx-auto">
            <div className="flex justify-center  ">
              {/* Day labels column */}
              <div className="pr-1 -mt-0.5 ">
                {daysOfWeek.map((day, index) => (
                  <div
                    key={day}
                    className="text-[0.6rem] sm:text-xs text-gray-600"
                    style={{
                      height: `${cellSizeWithSpacing}px`,
                      lineHeight: `${cellSizeWithSpacing}px`,
                      visibility: index % 2 === 0 ? "visible" : "hidden",
                    }}
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar grid */}
              <div>
                <div className="relative ">
                  {/* Day cells */}
                  <div className="flex w-3/4">
                    {weeks.map((week, weekIndex) => (
                      <div
                        key={`week-${weekIndex}`}
                        className="flex flex-col"
                        style={{ marginRight: `${cellSpacing}px` }}
                      >
                        <TooltipProvider delayDuration={400}>
                          {week.map((day, dayIndex) => (
                            <Tooltip key={`day-${dayIndex}`}>
                              <TooltipTrigger asChild>
                                <div
                                  style={{
                                    width: `${cellSize}px`,
                                    height: `${cellSize}px`,
                                    backgroundColor: levelColors[day.level],
                                    marginBottom: `${cellSpacing}px`,
                                  }}
                                  className="rounded-sm cursor-pointer"
                                  onClick={() => selectedDate.setter(day.date)}
                                  role="gridcell"
                                  tabIndex={-1}
                                  aria-selected={
                                    !!(
                                      selectedDate &&
                                      day.date === selectedDate.value
                                    )
                                  }
                                />
                              </TooltipTrigger>
                              <TooltipContent className="text-xs">
                                {getTooltipContent(day)}
                              </TooltipContent>
                            </Tooltip>
                          ))}
                        </TooltipProvider>
                      </div>
                    ))}
                  </div>

                  {/* Month labels */}
                  <div className="relative mt-2">
                    {monthLabels.map((label, index) => (
                      <div
                        key={`month-${index}`}
                        className="absolute text-xs text-gray-500"
                        style={{
                          left: `${label.weekIndex * cellSizeWithSpacing}px`,
                        }}
                      >
                        {index == 0 ? "" : monthNames[label.month]}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
        {/* Legend */}
        <div className="flex gap-6 items-center mt-2 text-xs text-muted-foreground">
          <div className=" flex items-center ">
            <span className="mr-2">Less</span>
            {levelColors.map((color, index) => (
              <div
                key={index}
                className="w-3 h-3 mx-1 rounded-sm border border-border"
                style={{ backgroundColor: color }}
              />
            ))}
            <span className="ml-2">More</span>
          </div>

          <Select
            defaultValue={String(year.value)}
            onValueChange={(v) => year.setter(Number(v))}
          >
            <SelectTrigger className="w-[100px]">
              <SelectValue placeholder="Year" />
            </SelectTrigger>
            <SelectContent>
              {Array.from(
                { length: 5 },
                (_, i) => new Date().getFullYear() - i
              ).map((year) => (
                <SelectItem key={year} value={String(year)}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardContent>

      <CardFooter className="gap-6 flex-row pb-0"></CardFooter>
    </Card>
  );
};
export default ProjectActivityHeatmap;
