import { IssueDTO, IssuePriority } from "@/data/types";
import { Badge, PriorityBadge } from "../ui/badge";
import { Label } from "../ui/label";
import { CircleDotDashed } from "lucide-react";
import Link from "next/link";
import { Button } from "../ui/button";

export default function IssueLog({ issue }: { issue: IssueDTO }) {
  return (
    <div className="relative pl-4 border-border group">
      <div className="absolute -left-[5px] top-1">
        <CircleDotDashed className="w-4 h-4 text-muted-foreground" />
      </div>

      <div className="space-y-2 pb-4">
        <div className="flex items-start justify-between">
          <div className="font-medium text-sm flex gap-2 items-center">
            <span>issue id-[{issue.id}]</span>
            <span className="ml-2 text-xs text-muted-foreground font-normal">
              {new Date(issue.createdAt!).toLocaleString()}
            </span>
          </div>
        </div>

        <div className="border rounded-md p-3 bg-muted/20 flex flex-col gap-1.5">
          <div className="flex justify-between gap-1">
            <Link href={`/issues/${issue.id}`}>
              <Button variant={"link"}>{issue.title}</Button>
            </Link>
            <div className="inline-flex gap-1">
              <Badge variant={"outline"}>{issue.status}</Badge>
              <PriorityBadge priority={issue.priority as IssuePriority} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
