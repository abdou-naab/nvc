import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DeveloperStatsDTO } from "@/data/types";
import { getRandomImageSrc } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Badge } from "../ui/badge";
import { UserRadarChart } from "./UserRadarChart";
import Link from "next/link";

type ContributorCardProps = {
  dev: DeveloperStatsDTO;
};

const ContributorCard = ({ dev }: ContributorCardProps) => {
  const {
    user,
    commentsCount,
    issuesReported,
    issuesResolved,
    prsApproved,
    prsCreated,
    radarData,
  } = dev;
  const initials = user.email.slice(0, 2).toUpperCase();

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <Avatar className="h-8 w-8 border">
              <AvatarImage src={getRandomImageSrc()} alt={user.username} />
              <AvatarFallback className="">{initials}</AvatarFallback>
            </Avatar>
            <CardTitle className="mb-1 text-blue-500 font-medium hover:underline ">
              <Link href={`/users/${user.matricule}`}> {user.username} </Link>
            </CardTitle>
          </div>
          <div className="text-sm "></div>
        </div>
        <CardDescription className="flex gap-1.5 flex-wrap ">
          <Badge variant={"outline"}>commented: {commentsCount}</Badge>
          <Badge variant={"outline"}>issues reported: {issuesReported}</Badge>
          <Badge variant={"outline"}>issues resolved: {issuesResolved}</Badge>
          <Badge variant={"outline"}>prs approved: {prsApproved}</Badge>
          <Badge variant={"outline"}>prs created: {prsCreated}</Badge>
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <UserRadarChart data={radarData} />
      </CardContent>
    </Card>
  );
};

export default ContributorCard;
