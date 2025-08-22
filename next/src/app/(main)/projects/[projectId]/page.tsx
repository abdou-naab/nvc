"use client";
import FileHistoryExplorer from "@/components/file-history/FileHistoryExplorer";
import { IssueSheet } from "@/components/issues/IssueSheet";
import { IssuesTable } from "@/components/issues/IssuesTable";
import Loading from "@/components/Loading";
import ProjectTracker from "@/components/logs/ProjectTracker";
import TeamMembers from "@/components/projects/TeamMembers";
import UpdateMembersDialog from "@/components/projects/UpdateMembersDialog";
import PullRequestDataClient from "@/components/pull-requests/PullRequestDataClient";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Project } from "@/data/types";
import { useDialog } from "@/hooks/use-dialog";
import { useHighlight } from "@/hooks/useHighlight";
import { TabValue, useTabState } from "@/hooks/useTabState";
import api from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { AxiosResponse } from "axios";
import { notFound, useParams } from "next/navigation";
import { IssuesColumns } from "../../../../components/issues/IssuesColumn";
import ProjectFilesExplorer from "../../../../components/project/ProjectFilesExplorer";

function SingleProjectPage() {
  const { projectId } = useParams();
  const { currentTab, setTab } = useTabState();
  const highlightId = useHighlight();
  const { dialogProps, triggerProps } = useDialog();

  const {
    data: project,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["project", projectId],
    queryFn: async () => {
      const response = await api.get<any, AxiosResponse<Project, any>>(
        `/projects/${projectId}`
      );
      return response.data;
    },
    enabled: !!projectId,
    staleTime: 1000 * 60 * 10,
    gcTime: 1000 * 60 * 15,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });

  if (isLoading) {
    return <Loading />;
  }
  if (error) {
    <div className="text-destructive">
      x Error retrieving the project: {error.message}
    </div>;
  }
  if (!project) {
    notFound();
  }
  const columns = IssuesColumns(project);

  return (
    <div className="container flex flex-col xl:flex-row h-full w-full gap-4">
      <aside className="w-full h-full xl:w-1/4 self-start xl:sticky flex flex-col gap-16 top-4">
        <article>
          <ScrollArea>
            <h1 className="text-xl font-bold underline underline-offset-4 mb-2">
              {project.name}
            </h1>
            <p className="text-pretty">{project.description}</p>

            <Card className={`border-t-0 border-l-0 mt-7`}>
              <CardContent className="grid gap-6 p-4 w-full">
                <ScrollArea className={"max-h-72"}>
                  <ProjectInfo
                    title="Created by:"
                    value={project.creator.username}
                  />
                  <ProjectInfo
                    title="Created at:"
                    value={new Date(project.createdAt).toLocaleString()}
                  />
                </ScrollArea>
              </CardContent>
            </Card>
            <div className="mt-7 w-full flex justify-center">
              <IssueSheet projectId={String(projectId)} />
            </div>
          </ScrollArea>
        </article>

        <article>
          {(() => {
            return (
              <>
                <TeamMembers
                  projectId={project.id.toString()}
                  members={project.members}
                  creator={project.creator}
                  className="max-h-72"
                  triggerProps={triggerProps}
                />

                <UpdateMembersDialog
                  dialogProps={dialogProps}
                  projectId={project.id.toString()}
                  currentMembers={project.members}
                  creator={project.creator}
                />
              </>
            );
          })()}
        </article>
      </aside>
      <section className="mb-12 xl:mb-1 w-full xl:ml-6 ml-2">
        <Tabs
          value={currentTab}
          onValueChange={(value) => setTab(value as TabValue)}
        >
          <TabsList className="mb-4">
            <TabsTrigger value="files">Files</TabsTrigger>
            <TabsTrigger value="pull-requests">PRs</TabsTrigger>
            <TabsTrigger value="file-history">File history</TabsTrigger>
            <TabsTrigger value="issues">Issues</TabsTrigger>
            <TabsTrigger value="logs">Logs</TabsTrigger>
          </TabsList>

          <TabsContent value="files">
            <ProjectFilesExplorer project={project} />
          </TabsContent>

          <TabsContent value="pull-requests">
            <PullRequestDataClient
              projectId={String(project.id)}
              highlightId={highlightId}
            />
          </TabsContent>

          <TabsContent value="file-history">
            <FileHistoryExplorer projectId={project.id} />
          </TabsContent>

          <TabsContent value="issues">
            <IssuesTable columns={columns} projectId={project.id?.toString()} />
          </TabsContent>

          <TabsContent value="logs">
            <ProjectTracker projectId={project.id} />
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}

export default SingleProjectPage;

function ProjectInfo({ title, value }: { title: string; value: string }) {
  return (
    <div className="flex gap-1.5 items-center flex-wrap mb-2 last:mb-0">
      <span className="font-semibold xl:col-span-1 ">{title}</span>
      <span className="xl:col-span-3">{value}</span>
    </div>
  );
}
