import React, { useCallback, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UseFormReturn } from "react-hook-form";
import { PrFormFields } from "../../PrFormFields";
import { formatSize } from "@/lib/utils";
import { DialogProps } from "@radix-ui/react-dialog";
import { UpdateFileFormValues } from "../schemas";

export interface FileUploadDialogProps {
  title: string;
  description?: string;
  isDirectory: boolean;
  onSubmit: (data: FileList, prTitle: string, prDescription: string) => void;
  onClose?: () => void;
  dialogProps: DialogProps;
  form: UseFormReturn<UpdateFileFormValues>;
  isPending: boolean;
}

const FileUploadPrDialog: React.FC<FileUploadDialogProps> = ({
  title,
  description,
  isDirectory,
  onSubmit,
  onClose,
  dialogProps,
  form,
  isPending,
}) => {
  const handleFormSubmit = useCallback(
    (values: UpdateFileFormValues) => {
      onSubmit(values.file, values.prTitle, values.prDescription || "");
    },
    [onSubmit]
  );

  return (
    <Dialog {...dialogProps}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {isDirectory
              ? "Upload a ZIP file containing the directory contents"
              : description}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
            onSubmit={form.handleSubmit(handleFormSubmit)}
            className="space-y-6"
          >
            <FormField
              control={form.control}
              name="file"
              render={() => (
                <FormItem className="relative">
                  <FormLabel>
                    {isDirectory ? "Directory (ZIP)" : "File"}
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type="file"
                        placeholder="Upload your file"
                        accept={isDirectory ? ".zip" : undefined}
                        className="mt-2"
                        onKeyDown={(e) => {
                          if (e.key === "Escape" && onClose) {
                            onClose();
                          }
                        }}
                        {...form.register("file")}
                      />
                      {(() => {
                        const fileField = form.watch("file")?.[0];
                        if (fileField)
                          return (
                            <span className="text-sm text-muted-foreground mt-2">
                              {formatSize(fileField.size)}
                            </span>
                          );
                      })()}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <PrFormFields form={form} />

            <DialogFooter>
              <Button disabled={isPending} type="submit">
                {isPending ? "Commiting..." : "Commit"}
              </Button>
              <Button type="button" variant="secondary" onClick={onClose}>
                Cancel
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default FileUploadPrDialog;
