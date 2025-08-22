"use client";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { notFound, useParams, useRouter } from "next/navigation";

import { PrStatus, PullRequestMoreDTO } from "@/data/types";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import Loading from "@/components/Loading";
import { statusColors } from "@/components/pull-requests/PullRequestDataClient";
import PrChange from "@/components/pull-requests/rcs/PrChange";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Dialog } from "@/components/ui/dialog";
import { useState } from "react";
import RespondToPrDialogContent from "@/components/pull-requests/RespondToPrDialogContent";
import ScrollToTop from "@/components/ScrollToTop";
import { CornerUpLeft } from "lucide-react";

type PrDialogAction = "accept" | "reject" | "delete" | null;

export default function PullRequestDetailPage() {
  const [activeDialog, setActiveDialog] = useState<PrDialogAction>(null);

  const params = useParams();
  const projectId = params?.projectId as string;
  const prId = params?.prId as string;
  const router = useRouter();
  const {
    data: pr,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["pr", prId, projectId],
    queryFn: async () => {
      const res = await api.get(`/prs/${prId}`);
      return res.data as PullRequestMoreDTO;
    },
  });

  if (isLoading) {
    return <Loading />;
  }
  if (error) {
    <div className="text-destructive">
      Error retrieving the project: {error.message}
    </div>;
  }
  if (!pr) {
    notFound();
  }
  const creator = pr?.creator;
  const prChanges = pr.prChanges;

  return (
    <Dialog
      open={activeDialog !== null}
      onOpenChange={() => setActiveDialog(null)}
    >
      <Button variant={"link"} className="mt-0" onClick={() => router.back()}>
        <CornerUpLeft />
        Go Back
      </Button>
      <div className="w-full mx-auto px-2 py-1 sm:py-3 flex flex-col gap-10">
        <ScrollToTop />
        <Card>
          <CardHeader className="space-y-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-2xl">{pr.title}</CardTitle>
              <Badge className={statusColors[pr.status]}>{pr.status}</Badge>
            </div>
            <div className="text-sm text-muted-foreground">
              Created by {creator?.email || creator?.matricule} on{" "}
              {new Date(pr.createdAt).toLocaleString()}
            </div>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap">{pr.description}</p>
          </CardContent>
          {pr.status == PrStatus.OPEN && (
            <CardFooter className="justify-end gap-4">
              <Button onClick={() => setActiveDialog("accept")}>Accept</Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="secondary">Deny</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem className="focus:bg-inherit">
                    <Button
                      onClick={() => setActiveDialog("reject")}
                      variant={"outline"}
                      className="w-full"
                    >
                      Reject only
                    </Button>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setActiveDialog("delete")}
                    className="focus:bg-inherit"
                  >
                    <Button variant={"destructive"} className="w-full">
                      Reject & delete the PR
                    </Button>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>{" "}
            </CardFooter>
          )}
        </Card>

        <div className="relative space-y-1.5 pt-0.5 border-l">
          <h2 className="absolute -top-6 text-lg font-semibold underline-offset-2 underline">
            Changes:
          </h2>
          {prChanges.map((change, index) => (
            <PrChange key={index} change={change} forPage="prs" />
          ))}
        </div>
      </div>

      <RespondToPrDialogContent
        PrAction={activeDialog}
        onClose={() => setActiveDialog(null)}
      />
    </Dialog>
  );
}
