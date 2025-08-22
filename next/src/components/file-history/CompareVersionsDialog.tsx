import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FileVersionDTO } from "@/data/types";
import { GitCompare } from "lucide-react";
import Loading from "../Loading";
import DiffViewer from "../DiffViewer";

type Props = {
  showDiffModal: boolean;
  setShowDiffModal: React.Dispatch<React.SetStateAction<boolean>>;
  versionA: FileVersionDTO | undefined;
  versionB: FileVersionDTO | undefined;
  versionAContent: string | null;
  versionBContent: string | null;
  isDiffLoading: boolean;
  diffError: Error | null;
};

export default function CompareVersionsDialog({
  setShowDiffModal,
  showDiffModal,
  isDiffLoading,
  diffError,
  versionAContent,
  versionBContent,
  versionA,
  versionB,
}: Props) {
  return (
    <Dialog open={showDiffModal} onOpenChange={setShowDiffModal}>
      <DialogContent className="flex flex-col min-w-[60vw] max-w-[85vw]  h-[91vh] max-h-[95vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GitCompare className="h-5 w-5" />
            Compare Versions
          </DialogTitle>
          <DialogDescription>
            Comparing changes between{" "}
            <span className="font-medium">v{versionA?.hash}</span> and{" "}
            <span className="font-medium">v{versionB?.hash}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 h-full overflow-hidden border rounded-md">
          {isDiffLoading ? (
            <Loading />
          ) : diffError ? (
            <div className="text-destructive p-4">
              Failed to fetch version content
            </div>
          ) : (
            <DiffViewer v1={versionAContent || ""} v2={versionBContent || ""} />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
