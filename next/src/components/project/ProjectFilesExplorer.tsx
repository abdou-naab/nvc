// ProjectFilesExplorer.tsx
"use client";
import { Tree } from "react-arborist";
import { FolderUp, FolderDown, FolderOpen } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import api from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { Input } from "../ui/input";
import { useState } from "react";
import { Project, ReactArboristNode } from "@/data/types";
import { Button } from "../ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";
import { useIsMobile } from "@/hooks/use-mobile";
import Loading from "../Loading";
import { zodResolver } from "@hookform/resolvers/zod";
import { Node } from "./ProjectFilesExxplorerNode";
import { useDialog } from "@/hooks/use-dialog";
import UpdateProjectDialog from "./dialogs/UpdateProjectDialog";
import { useForm } from "react-hook-form";
import {
  UpdateProjectPrSchema,
  UpdateProjectPrSchemaType,
} from "./dialogs/schemas";
import PrFormAditions from "@/hooks/PrFormAditions";
import { useProjectDownload } from "@/hooks/use-project-download";

const fetchDirectoryTree = async (
  projectId: number | string
): Promise<ReactArboristNode | null> => {
  try {
    const { data } = await api.get(
      `/directories/project/${projectId}/arborist-tree`
    );
    // Check if we have valid tree data with proper structure
    if (data && data.id) {
      return { ...data, isRootDir: true };
    }
    return null;
  } catch (error) {
    console.error("Error fetching directory tree:", error);
    return null;
  }
};

interface FileExplorerProps {
  project: Project;
}

const ProjectFilesExplorer: React.FC<FileExplorerProps> = ({ project }) => {
  const isMobile = useIsMobile(880);
  const { prDefaultValues } = PrFormAditions();
  const projectDownload = useProjectDownload();

  const handleProjectDownload = () => {
    projectDownload.mutate({
      projectId: project.id,
      projectName: project.name,
    });
  };

  const form = useForm<UpdateProjectPrSchemaType>({
    resolver: zodResolver(UpdateProjectPrSchema),
    defaultValues: {
      file: undefined,
      ...prDefaultValues("Update the whole project"),
    },
  });

  const updateProjectDialodg = useDialog(form);
  const [fileSearched, setFileSearched] = useState<string>("");

  const { data, isLoading, error } = useQuery({
    queryKey: ["directoryTree", project.id.toString()],
    queryFn: () => fetchDirectoryTree(project.id),
  });

  if (isLoading) return <Loading text="Loading file tree..." />;
  if (error)
    return <div className="text-destructive">Error loading file tree</div>;

  // Handle empty file state
  const isEmptyTree = !data || !data.children || data.children.length === 0;

  return (
    <div className="max-w-full p-4 space-y-8">
      <Card className="flex flex-col gap-4">
        <CardContent className="pt-6 flex flex-col gap-2">
          {/* file explorer's nav */}
          <div className="flex justify-between items-center gap-x-12 gap-y-2 flex-wrap mb-4">
            <Input
              type="search"
              className="min-w-[280px] md:min-w-[380px] flex-1"
              placeholder="Search files..."
              value={fileSearched}
              onChange={(e) => setFileSearched(e.target.value.trim())}
              disabled={isEmptyTree} // Disable search when no files
            />

            <div className="flex items-center gap-1.5">
              {isMobile ? (
                <TooltipProvider delayDuration={190}>
                  <div {...updateProjectDialodg.triggerProps}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button size={"icon"} variant={"outline"}>
                          <FolderUp />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Upload new version</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        size={"icon"}
                        variant={"outline"}
                        onClick={handleProjectDownload}
                        disabled={projectDownload.isPending || isEmptyTree}
                      >
                        <FolderDown />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Download version</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              ) : (
                <>
                  <div {...updateProjectDialodg.triggerProps}>
                    <Button
                      variant={"outline"}
                      className="flex items-center gap-2 px-2 py-1"
                    >
                      <FolderUp />
                      Upload new version
                    </Button>
                  </div>
                  <Button
                    variant={"outline"}
                    className="flex items-center gap-2 px-2 py-1"
                    onClick={handleProjectDownload}
                    disabled={projectDownload.isPending || isEmptyTree}
                  >
                    <FolderDown />
                    {projectDownload.isPending
                      ? "Downloading..."
                      : "Download version"}
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Empty state or file explorer */}
          {isEmptyTree ? (
            <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
              <FolderOpen className="w-16 h-16 mb-4 opacity-50" />
              <h3 className="text-lg font-semibold mb-2">No files yet</h3>
              <p className="text-center text-sm">
                This project doesn't contain any files. Upload a new version to
                get started.
              </p>
              <Button
                variant="default"
                className="mt-4"
                {...updateProjectDialodg.triggerProps}
              >
                <FolderUp className="w-4 h-4 mr-2" />
                Upload First Version
              </Button>
            </div>
          ) : (
            <Tree
              data={[data]}
              width={"100%"}
              height={550}
              openByDefault={false}
              indent={23}
              rowHeight={33}
              disableDrag={true}
              searchTerm={fileSearched}
              searchMatch={(node, term) =>
                node.data.name.toLowerCase().includes(term.toLowerCase())
              }
              children={(props) => {
                return <Node {...props} projectId={project.id} />;
              }}
              disableDrop
              disableEdit
              disableMultiSelection
            />
          )}
        </CardContent>
      </Card>
      <UpdateProjectDialog
        dialogProps={updateProjectDialodg.dialogProps}
        projectId={project.id}
        form={form}
      />
    </div>
  );
};

export default ProjectFilesExplorer;
