import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "../ui/button";
import {
  Calendar,
  Copy,
  Download,
  FileText,
  GitCommit,
  GitMerge,
  User,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { cn, formatSize } from "@/lib/utils";
import { Badge } from "../ui/badge";
import { FileVersionDTO, PullRequestDTO } from "@/data/types";
import { DialogProps } from "@radix-ui/react-dialog";
import { Textarea } from "../ui/textarea";
import { useFileContent } from "@/hooks/useFileContent";
import Loading from "../Loading";

interface ViewVersionDialogProps {
  dialogProps: DialogProps;
  version: FileVersionDTO;
  pullRequest: PullRequestDTO | undefined;
}

const ViewVersionDialog: React.FC<ViewVersionDialogProps> = ({
  pullRequest,
  version,
  dialogProps,
}: ViewVersionDialogProps) => {
  const { isLoading, error, fileContent, handleDownload, isTextContent } =
    useFileContent({
      fileId: version.fileId,
      url: `/file-versions/${version.fileId}/content`,
      enabled: dialogProps.open || false,
    });

  return (
    <Dialog {...dialogProps}>
      <DialogContent className="max-h-[90vh] md:max-w-[99vw] md:w-[85vw] w-[96vw] ">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            {version.fileId}
          </DialogTitle>
          <DialogDescription>{pullRequest?.title}</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="details">
          <TabsList className="grid grid-cols-2">
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="content">Content</TabsTrigger>
          </TabsList>
          <TabsContent value="details" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <GitCommit className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Pull Request</span>
                </div>
                <div className="pl-6 space-y-2">
                  <div className="text-sm">
                    <span className="text-muted-foreground">ID:</span>
                    {` ${pullRequest?.id}`}
                  </div>
                  <div className="text-sm">
                    <span className="text-muted-foreground">Message:</span>{" "}
                    <Textarea readOnly className="max-h-24">
                      {pullRequest?.description}
                    </Textarea>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Uploaded by</span>
                </div>
                <div className="pl-6 space-y-2">
                  <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage
                        src={version.creator.email}
                        alt={version.creator.username}
                      />
                      <AvatarFallback>
                        {version.creator.email
                          .split("@")[0]
                          .substring(0, 2)
                          .toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium">
                        {version.creator.username}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {version.creator.email}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Date</span>
                </div>
                <div className="pl-6 text-sm">
                  {new Date(version.createdAt).toLocaleString()}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">File</span>
                </div>
                <div className="pl-6 space-y-2">
                  <div className="text-sm">
                    <span className="text-muted-foreground">Id:</span>
                    {` ${version.id}`}
                  </div>
                  <div className="text-sm">
                    <span className="text-muted-foreground">Version num:</span>
                    {` ${version.versionNumber}`}
                  </div>
                  <div className="text-sm">
                    <span className="text-muted-foreground">Hash:</span>
                    <Textarea readOnly className="max-h-24">
                      {version.hash}
                    </Textarea>
                  </div>
                  <div className="text-sm">
                    <span className="text-muted-foreground">Size:</span>{" "}
                    {formatSize(version.fileSize)}
                  </div>
                  {version.isDelta && (
                    <div className="text-sm">
                      <Badge
                        variant="outline"
                        className={cn("text-muted-foreground text-sm")}
                      >
                        Stored as Delta diff version:
                      </Badge>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-4 border-t">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDownload(`${version.hash}`)}
                disabled={isLoading}
              >
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>

              <Button variant="outline" size="sm">
                <Copy className="h-4 w-4 mr-2" />
                Copy version Id
              </Button>

              <Button variant="outline" size="sm">
                <GitMerge className="h-4 w-4 mr-2" />
                Revert to this version
              </Button>
            </div>
          </TabsContent>

          <TabsContent
            value="content"
            className="min-h-[400px] border rounded-md p-1"
          >
            <div
              className="bg-muted rounded-lg p-6 font-mono text-sm
       overflow-y-auto shadow-inner flex-1 max-h-[70vh]"
            >
              {" "}
              {isLoading && <Loading />}
              {error && <p className="text-destructive">Error loading file</p>}
              {!isLoading && !error && (
                <pre className="whitespace-pre-wrap break-words h-fit">
                  {isTextContent
                    ? fileContent
                    : "Binary file preview not available"}
                </pre>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default ViewVersionDialog;
