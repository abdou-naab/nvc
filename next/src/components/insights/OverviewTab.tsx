import React from "react";
import {
  GitPullRequest,
  CircleDotDashed,
  MessageSquareMore,
  CircleSlash,
} from "lucide-react";
import StatsCard from "./StatsCard";
import { AuditActions, OverviewStats } from "@/data/types";
import { ProgressBar } from "./ProgressBar";
import { ChartConfig } from "../ui/chart";
import { StackedBarChart } from "./StackedBarChart";

function getRoundedPercentages(...numbers: number[]): number[] {
  const sum = numbers.reduce((acc, num) => acc + num, 0);
  if (sum === 0) return numbers.map(() => 0);

  let percentages = numbers.map((num) => Math.round((num / sum) * 100));
  let difference = percentages.reduce((acc, num) => acc + num, 0) - 100;

  while (difference !== 0) {
    let index = percentages.findIndex((num) => num > 0);
    if (index === -1) break;
    percentages[index] -= Math.sign(difference);
    difference -= Math.sign(difference);
  }

  return percentages;
}

const dailyActivityConfig = AuditActions satisfies ChartConfig;

const OverviewTab = ({ data }: { data: OverviewStats }) => {
  const { stats, dailyActivity } = data;

  const transformedDailyData = dailyActivity.map((entry) => {
    const dateStr = entry.date;
    const transformedEntry: { date: string } & {
      [key: string]: number | string;
    } = {
      date: dateStr,
    };
    Object.keys(dailyActivityConfig).forEach((action) => {
      transformedEntry[action] =
        entry.activities[action as keyof typeof entry.activities] || 0;
    });
    return transformedEntry;
  });

  const [approved_prs, deleted_prs, open_prs, rejected_prs] =
    getRoundedPercentages(
      stats.prsByStatus.APPROVED,
      stats.prsByStatus.DELETED,
      stats.prsByStatus.OPEN,
      stats.prsByStatus.REJECTED
    );
  const [iss_facultatif, iss_prioritaire, iss_secondaire, iss_urgent] =
    getRoundedPercentages(
      stats.issuesByPriority.Facultatif,
      stats.issuesByPriority.Prioritaire,
      stats.issuesByPriority.Secondaire,
      stats.issuesByPriority.Urgent
    );
  const [iss_en_cours, iss_ferme, iss_ouvert, iss_resolu] =
    getRoundedPercentages(
      stats.issuesByStatus.En_cours,
      stats.issuesByStatus.Fermé,
      stats.issuesByStatus.Ouvert,
      stats.issuesByStatus.Résolu
    );

  return (
    <div className="space-y-4">
      <StackedBarChart
        data={transformedDailyData}
        config={dailyActivityConfig}
      />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pull Requests Stats */}
        <StatsCard
          number={stats.totalPRs}
          label="Pull Requests"
          icon={<GitPullRequest className="w-4 h-4" />}
        >
          <>
            <span className="font-semibold">By status:</span>
            <ProgressBar
              progressBar={[
                {
                  label: "Open",
                  value: stats.prsByStatus.OPEN,
                  percentage: open_prs,
                  color: "bg-slate-400",
                },
                {
                  label: "Approved",
                  value: stats.prsByStatus.APPROVED,
                  percentage: approved_prs,
                  color: "bg-emerald-400",
                },
                {
                  label: "Deleted",
                  value: stats.prsByStatus.DELETED,
                  percentage: deleted_prs,
                  color: "bg-yellow-500",
                },
                {
                  label: "Rejected",
                  value: stats.prsByStatus.REJECTED,
                  percentage: rejected_prs,
                  color: "bg-red-500",
                },
              ]}
            />
          </>
        </StatsCard>

        {/* Issues Stats */}
        <StatsCard
          number={stats.totalIssues}
          label={`Issues`}
          icon={<CircleDotDashed className="w-4 h-4" />}
        >
          <>
            <span className="font-semibold">By status:</span>
            <ProgressBar
              progressBar={[
                {
                  label: "En cours",
                  percentage: iss_en_cours,
                  color: "bg-sky-500",
                  value: stats.issuesByStatus.En_cours,
                },
                {
                  label: "Fermé",
                  percentage: iss_ferme,
                  color: "bg-slate-700",
                  value: stats.issuesByStatus.Fermé,
                },
                {
                  label: "Ouvert",
                  percentage: iss_ouvert,
                  color: "bg-slate-400",
                  value: stats.issuesByStatus.Ouvert,
                },
                {
                  label: "Résolu",
                  percentage: iss_resolu,
                  color: "bg-green-400",
                  value: stats.issuesByStatus.Résolu,
                },
              ]}
            />
          </>
          <>
            <span className="font-semibold">By priority:</span>
            <ProgressBar
              progressBar={[
                {
                  label: "Facultatif",
                  percentage: iss_facultatif,
                  color: "bg-blue-400",
                  value: stats.issuesByPriority.Facultatif,
                },
                {
                  label: "Secondaire",
                  percentage: iss_secondaire,
                  color: "bg-yellow-400",
                  value: stats.issuesByPriority.Secondaire,
                },
                {
                  label: "Prioritaire",
                  percentage: iss_prioritaire,
                  color: "bg-orange-300",
                  value: stats.issuesByPriority.Prioritaire,
                },
                {
                  label: "Urgent",
                  percentage: iss_urgent,
                  color: "bg-red-500",
                  value: stats.issuesByPriority.Urgent,
                },
              ]}
            />
          </>
        </StatsCard>
      </div>
      <div className="flex justify-evenly flex-wrap">
        <StatsCard
          label="Comments on issues"
          number={stats.totalComments}
          className="w-8"
          icon={<MessageSquareMore size={29} />}
          forNumberOnly
        />
        <StatsCard
          label="Deleted issues"
          number={stats.deletedIssuesCount}
          className="w-8"
          icon={<CircleSlash size={29} />}
          forNumberOnly
        />
      </div>
    </div>
  );
};

export default OverviewTab;
