import { DevelopersStatsDTO } from "@/data/types";
import ContributorCard from "./ContributorCard";

const ContributionsTab = ({ data }: { data: DevelopersStatsDTO }) => {
  const { developers } = data;
  if (!developers || !developers.length) return <>No info</>;
  return (
    <div className="grid gap-4 grid-cols-1 lg:grid-cols-2 ">
      {developers.map((dev) => (
        <ContributorCard key={dev.user.matricule} dev={dev} />
      ))}
    </div>
  );
};

export default ContributionsTab;
