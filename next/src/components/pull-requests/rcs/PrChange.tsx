import BadgedText from "@/components/BadgedText";
import CompareVersionsDialog from "@/components/file-history/CompareVersionsDialog";
import { useFileVersionComparison } from "@/components/file-history/hooks/useFileVersionComparison";
import { SimpleTooltip } from "@/components/SimpleTooltip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PrChangesMoreDTO, PrChangeType } from "@/data/types";
import { formatSize } from "@/lib/utils";
import {
  FileX,
  FolderX,
  GitCompare,
  GitPullRequest,
  GitPullRequestCreateArrow,
  LucideIcon,
  PenLine,
  RefreshCcw,
  Shapes,
} from "lucide-react";
import { useState } from "react";

export const PR_CHANGE_ACTION: Record<
  PrChangeType,
  {
    label: string;
    icon: LucideIcon;
  }
> = {
  DIR_UPDATE: { label: "Directory updated", icon: RefreshCcw },
  DIR_DELETE: { label: "Directory deleted", icon: FolderX },
  DIR_RENAME: { label: "Directory renamed", icon: PenLine },
  ADD_FILE: { label: "File added", icon: GitPullRequestCreateArrow },
  ADD_DIR: { label: "Directory added", icon: GitPullRequestCreateArrow },
  FILE_RENAME: { label: "File renamed", icon: PenLine },
  FILE_UPDATE: { label: "File updated", icon: RefreshCcw },
  FILE_DELETE: { label: "File deleted", icon: FileX },
  PROJECT_UPDATE: { label: "Project updated", icon: GitPullRequest },
  PROJECT_CREATE: { label: "Project created", icon: GitPullRequest },
} as const;

export default function PrChange({
  change,
  forPage,
}: {
  change: PrChangesMoreDTO;
  forPage?: "prs" | "logs";
}) {
  const Icon = PR_CHANGE_ACTION[change.changeType].icon;
  let description = "";
  const {
    compareVersions,
    versionAContent,
    versionBContent,
    isLoading: isDiffLoading,
    error: diffError,
  } = useFileVersionComparison(change.file?.id);
  const [showDiffModal, setShowDiffModal] = useState(false);

  const handleCompare = async () => {
    const lastVersion = change.file?.lastVersion.id;
    const update = change.newFileVersion?.id;
    if (!lastVersion || !update) return;
    await compareVersions(lastVersion, update);
    setShowDiffModal(true);
  };

  switch (change.changeType) {
    case "DIR_UPDATE":
      description = `Directory $c[g]${change.directory?.name}[g] was updated`;
      break;
    case "DIR_DELETE":
      description = `Directory $c[r]${change.directory?.name}[r] was deleted`;
      break;
    case "DIR_RENAME":
      description = `Directory $c[r]${change.directory?.name}[r] renamed from to $c[g]${change.newName}[g]`;
      break;
    case "ADD_FILE":
      description = `File $c[g]${change.file?.name}[g] ${
        change.file?.fileSize && `(${formatSize(change.file.fileSize)})`
      } added to $c[b]${change.file?.directory.name}[b] `;
      break;
    case "ADD_DIR":
      description = `New directory $c[g]${change.directory?.name}[g] created in $c[b]${change.directory?.parent.name}[b]`;
      break;
    case "FILE_RENAME":
      description = `File renamed from $c[r]${change.file?.name}[r] to $c[g]${change.newName}[g]`;
      break;
    case "FILE_UPDATE":
      description =
        `File $c[b]${change.file?.name}[b] updated to version $c[g]v${change.newFileVersion?.versionNumber}[g] ` +
        `${change.file?.fileSize && `(${formatSize(change.file.fileSize)})`}`;
      break;
    case "FILE_DELETE":
      description = `File $c[r]${change.file?.name}[r] deleted from $c[b]${change.file?.directory.name}[b]`;
      break;
    case "PROJECT_UPDATE":
      description = `Project $c[g]${change.directory?.project.id}[g] configuration updated`;
      break;
    case "PROJECT_CREATE":
      description = `New project $c[g]${change.directory?.project.id}[g] initialized`;
      break;
    default:
      description = `Change [${change.id}] performed`;
      break;
  }

  return (
    <div className="relative pl-4 border-border group">
      <div className="absolute -left-[5px] top-1">
        <Icon className="w-4 h-4 text-muted-foreground" />
      </div>

      <div className="space-y-2 pb-4">
        <div className="flex items-start justify-between">
          <div className="font-medium text-sm flex gap-2 items-center">
            <Label change={change} />
            {forPage == "prs" ? (
              <>
                <FileHash change={change} />
                <DirPath change={change} />
              </>
            ) : (
              <CreatedAt change={change} />
            )}
          </div>
          <DeltaVersion change={change} />
        </div>

        <div className="space-y-0.5">
          <div className="border rounded-md p-3 bg-muted/20 flex flex-col gap-1.5">
            <div className="flex  items-center gap-2">
              <div className="flex-1 space-y-2">
                <BadgedText text={description} />
              </div>
              {change.changeType == "FILE_UPDATE" && (
                <SimpleTooltip content="Compare versions">
                  <Button onClick={handleCompare} variant={"outline"} size="sm">
                    <GitCompare className="h-4 w-4 mr-2" />
                    Compare
                  </Button>
                </SimpleTooltip>
              )}
            </div>
          </div>
        </div>
      </div>
      <CompareVersionsDialog
        versionA={change.file?.lastVersion}
        versionB={change.newFileVersion}
        diffError={diffError}
        isDiffLoading={isDiffLoading}
        setShowDiffModal={setShowDiffModal}
        showDiffModal={showDiffModal}
        versionAContent={versionAContent}
        versionBContent={versionBContent}
      />
    </div>
  );
}

function CreatedAt({ change }: { change: PrChangesMoreDTO }) {
  return (
    <span className="ml-2 text-xs text-muted-foreground font-normal">
      {new Date(change.createdAt).toLocaleString()}
    </span>
  );
}

function Label({ change }: { change: PrChangesMoreDTO }) {
  return <>{PR_CHANGE_ACTION[change.changeType].label}</>;
}
function FileHash({ change }: { change: PrChangesMoreDTO }) {
  if (change.changeType != "ADD_FILE" && change.changeType != "FILE_UPDATE")
    return null;
  if (!change.newFileVersion) return null;
  return (
    <div className="px-2 text-muted-foreground">
      <span>to:</span>
      <Badge variant="outline" className="px-1 ">
        {change.newFileVersion.hash}
      </Badge>
    </div>
  );
}
function DeltaVersion({ change }: { change: PrChangesMoreDTO }) {
  if (!change.newFileVersion || !change.newFileVersion.isDelta) return null;
  return (
    <Badge variant="outline" className="px-2 py-1">
      <Shapes className="w-3 h-3 mr-1" />
      (Delta version)
    </Badge>
  );
}

function DirPath({ change }: { change: PrChangesMoreDTO }) {
  if (change.changeType == "DIR_RENAME" && change.directory?.parent?.name) {
    return (
      <div className="flex gap-2 items-center text-muted-foreground">
        at
        <Badge variant="outline" className="px-2 text-muted-foreground">
          /{change.directory.parent.name}/{change.newName}
        </Badge>
      </div>
    );
  }
  return null;
}
