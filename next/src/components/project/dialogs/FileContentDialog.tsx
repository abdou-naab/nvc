"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useFileContent } from "@/hooks/useFileContent";
import { DialogProps } from "@radix-ui/react-dialog";
import { Download } from "lucide-react";
import Loading from "../../Loading";

interface FileDialogProps {
  fileId: number;
  fileName: string;
  dialogProps: DialogProps;
  url: string;
}
const FileContentDialog: React.FC<FileDialogProps> = ({
  fileId,
  fileName,
  dialogProps,
  url,
}) => {
  const { isLoading, error, fileContent, handleDownload, isTextContent } =
    useFileContent({
      fileId,
      url,
      enabled: dialogProps.open || false,
    });

  return (
    <Dialog {...dialogProps}>
      <DialogContent className="min-w-[60vw] max-w-[85vw] max-h-[95vh] ">
        <Button
          className="absolute top-4 right-16"
          variant="outline"
          size="icon"
          onClick={() => handleDownload(fileName)}
          disabled={isLoading}
        >
          <Download className=" right-16 w-5 h-5" />
        </Button>

        <DialogHeader className="text-left max-h-max">
          <DialogTitle>{fileName}</DialogTitle>
          <DialogDescription>Viewing file content</DialogDescription>
        </DialogHeader>
        <div
          className="bg-muted rounded-lg p-6 font-mono text-sm
       overflow-y-auto shadow-inner flex-1 max-h-[70vh]"
        >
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
      </DialogContent>
    </Dialog>
  );
};

export default FileContentDialog;
