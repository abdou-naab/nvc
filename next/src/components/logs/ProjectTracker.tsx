"use client";
import { useEffect, useState } from "react";
import ProjectActivityHeatmap from "./ProjectActivityHeatmap";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import Loading from "../Loading";
import {
  DateContributions,
  DateIssuesAndPrChanges,
  IssueDTO,
  PrChangesDTO,
} from "@/data/types";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import PrChange from "../pull-requests/rcs/PrChange";
import IssueLog from "../issues/IssueLog";

const sortActivities = (
  data: DateIssuesAndPrChanges
): { type: "issue" | "prChange"; data: IssueDTO | PrChangesDTO }[] => {
  const activities = [
    ...data.issues.map((issue) => ({ type: "issue" as const, data: issue })),
    ...data.prChanges.map((change) => ({
      type: "prChange" as const,
      data: change,
    })),
  ];

  return activities.sort((a, b) => {
    const dateA = a.data.createdAt ? new Date(a.data.createdAt).getTime() : 0;
    const dateB = b.data.createdAt ? new Date(b.data.createdAt).getTime() : 0;
    return dateB - dateA;
  });
};

export default function ProjectTracker({
  projectId,
}: {
  projectId: number | string;
}) {
  const [selectedDate, setSelectedDate] = useState<string>();
  const [selectedYear, setSelectedYear] = useState<number | string>(
    new Date().getFullYear()
  );
  const [selected, setSelected] = useState<DateContributions>();
  useEffect(() => {
    if (selectedDate) {
      setSelected(data?.find((d) => d.date == selectedDate));
    } else {
      setSelected(undefined);
    }
  }, [selectedDate]);

  const { data, isLoading, error } = useQuery({
    queryKey: ["activities-by-date", selectedYear, projectId.toString()],
    queryFn: async () => {
      const response = await api.get<DateContributions[]>(
        `/stats/project/${projectId}/activities-by-date`,
        {
          params: { year: selectedYear },
        }
      );
      return response.data;
    },
    staleTime: 1000 * 60 * 10,
  });
  const {
    data: changes,
    isLoading: changesLoading,
    error: changesError,
  } = useQuery({
    queryKey: ["activities-by-date-more", selected?.date, projectId.toString()],
    queryFn: async () => {
      const response = await api.get<DateIssuesAndPrChanges>(
        `/stats/project/${projectId}/activities-more/${selected?.date}`
      );
      return response.data;
    },
    enabled: !!selected,
  });

  if (isLoading) return <Loading />;

  if (error)
    return (
      <div className="text-destructive">
        Error loading activities: {error.message}
      </div>
    );

  return (
    <div className="max-w-full space-y-8 ">
      <ProjectActivityHeatmap
        data={data || []}
        selectedDate={{ value: selectedDate, setter: setSelectedDate }}
        year={{ value: selectedYear, setter: setSelectedYear }}
      />

      {selected && selected.actions.length && (
        <Card>
          <CardHeader>
            <CardTitle>
              {selected.date} :{" "}
              <span className="text-blue-500 font-semibold">
                {selected.totalContributions}{" "}
              </span>
              contributions.
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between gap-2">
              {(() => {
                return selected.actions.map((action) => (
                  <span key={action.action}>
                    {action.action} :{" "}
                    <span className="text-blue-500 font-semibold">
                      {action.count}
                    </span>
                  </span>
                ));
              })()}
            </div>
            <div className="border-t-2 mt-2 pt-8 space-y-1.5">
              {(() => {
                if (changesLoading) return <Loading />;
                if (changesError)
                  return (
                    <div className="text-destructive">
                      Error loading activities: {changesError.message}
                    </div>
                  );
                if (
                  !changes ||
                  (!changes.issues.length && !changes.prChanges.length)
                )
                  return null;
                return sortActivities(changes).map((act) => {
                  if (act.type == "prChange")
                    return (
                      <PrChange
                        key={act.data.id}
                        change={act.data as PrChangesDTO}
                        forPage="logs"
                      />
                    );
                  if (act.type == "issue")
                    return (
                      <IssueLog
                        key={act.data.id}
                        issue={act.data as IssueDTO}
                      />
                    );
                });
              })()}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
/*
    
    function YearPicker({ selectedYear, onChange }: {
    selectedYear: number,
    onChange: (year: number) => void 
    }) {
    const years = Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - i);
    
    return (
    <Select value={selectedYear} onValueChange={(v) => onChange(Number(v))}>
    <SelectTrigger className="w-[180px]">
    <SelectValue placeholder="Select year" />
    </SelectTrigger>
    <SelectContent>
    {years.map(year => (
    <SelectItem key={year} value={String(year)}>
    {year}
    </SelectItem>
    ))}
    </SelectContent>
    </Select>
    );
    }
    */
