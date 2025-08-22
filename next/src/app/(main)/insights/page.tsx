"use client";

import ContributionsTab from "@/components/insights/ContributionsTab";
import InsightsSidebar from "@/components/insights/InsightsSidebar";
import OverviewTab from "@/components/insights/OverviewTab";
import PeriodSelector from "@/components/insights/PeriodSelector";
import Loading from "@/components/Loading";
import api from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { DevelopersStatsDTO, OverviewStats } from "../../../data/types";

const GitHubInsights = () => {
  const [activeTab, setActiveTab] = useState<"overview" | "contributions">(
    "overview"
  );
  const [selectedYear, onYearChange] = useState<number>(
    new Date().getFullYear()
  );
  const [selectedMonth, onMonthChange] = useState<number>(
    new Date().getMonth() + 1
  );

  useEffect(() => {
    if (selectedYear != new Date().getFullYear()) onMonthChange(1);
    else onMonthChange(new Date().getMonth() + 1);
  }, [selectedYear]);

  const overview = useQuery({
    queryKey: ["insights-overview", selectedYear, selectedMonth],
    queryFn: async () => {
      const res = await api.get<OverviewStats>("/stats/overview", {
        params: { year: selectedYear, month: selectedMonth },
      });
      return res.data;
    },
    enabled: activeTab == "overview",
  });
  const developers = useQuery({
    queryKey: ["insights-developers", selectedYear, selectedMonth],
    queryFn: async () => {
      const res = await api.get<DevelopersStatsDTO>("/stats/developers", {
        params: { year: selectedYear, month: selectedMonth },
      });
      return res.data;
    },
    enabled: activeTab == "contributions",
  });

  const renderTabContent = () => {
    switch (activeTab) {
      case "overview":
        if (overview.isLoading) return <Loading />;
        if (overview.isError)
          return (
            <div className="text-destructive">
              Error retrieving the project: {overview.error.message}
            </div>
          );
        return <OverviewTab data={overview.data!} />;
      case "contributions":
        if (developers.isLoading) return <Loading />;
        if (developers.isError)
          return (
            <div className="text-destructive">
              Error retrieving the project: {developers.error.message}
            </div>
          );
        return <ContributionsTab data={developers.data!} />;
      default:
        return (
          <div className="p-6 text-center text-slate-400">
            <p>This tab is not implemented in the current version.</p>
          </div>
        );
    }
  };

  return (
    <div className="h-full container grid grid-cols-1 lg:grid-cols-6 gap-4">
      <InsightsSidebar
        className="grid-cols-1"
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      <div className="flex-1 p-6 col-span-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <PeriodSelector
            onMonthChange={onMonthChange}
            onYearChange={onYearChange}
            selectedMonth={selectedMonth}
            selectedYear={selectedYear}
          />
        </div>

        {renderTabContent()}
      </div>
    </div>
  );
};

export default GitHubInsights;
