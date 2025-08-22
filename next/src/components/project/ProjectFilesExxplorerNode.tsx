"use client";

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
} from "@/components/ui/context-menu";
import { ContextMenuTrigger } from "@radix-ui/react-context-menu";
import { ChevronDown, ChevronRight, File, FolderIcon } from "lucide-react";

import { ReactArboristNode } from "@/data/types";
import PrFormAditions from "@/hooks/PrFormAditions";
import { useDialog } from "@/hooks/use-dialog";
import { useFileDownload } from "@/hooks/use-file-download";
import { useAuthorization } from "@/hooks/useAuthorization";
import { useTabState } from "@/hooks/useTabState";
import { cn, formatSize, separateNameFromExtension } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { memo, useCallback, useEffect, useRef } from "react";
import { NodeRendererProps } from "react-arborist";
import { useForm } from "react-hook-form";
import CreateChildDirectoryDialog from "./dialogs/CreateChildDirectoryDialog";
import CreateChildFileDialog from "./dialogs/CreateChildFileDialog";
import DeletePrDialog from "./dialogs/DeleteDialog";
import FileContentDialog from "./dialogs/FileContentDialog";
import RenamePrDialog from "./dialogs/RenameDialog";
import {
  createFileUploadPrSchema,
  DeletePrFormValues,
  DeletePrSchema,
  RenamePrFormValues,
  RenamePrSchema,
  UpdateFileFormValues,
} from "./dialogs/schemas";
import UpdateFileDialog from "./dialogs/UpdateFilePrDialog";

const iconSize = { className: "h-4 w-4" };

interface ExtendedNodeRendererProps
  extends NodeRendererProps<ReactArboristNode> {
  projectId: string | number;
}

export const Node: React.FC<ExtendedNodeRendererProps> = memo(
  ({ node, style, projectId }) => {
    const item = node.data;
    const fileName = item.name;
    const fileId = Math.abs(parseInt(String(node.data.id)));
    const { name: nameWithoutExt, ext: extension } =
      separateNameFromExtension(fileName);
    const isDir = item.isDirectory;
    const initialOpenRef = useRef(false);
    const { isNormalUser } = useAuthorization();
    const downloadMutation = useFileDownload(`/files/${fileId}/content`);
    const { prDefaultValues } = PrFormAditions();

    const deletePrForm = useForm<DeletePrFormValues>({
      resolver: zodResolver(DeletePrSchema),
      defaultValues: prDefaultValues(`Deleting '${item.name}'`),
    });
    const renamePrForm = useForm<RenamePrFormValues>({
      resolver: zodResolver(RenamePrSchema(nameWithoutExt)),
      defaultValues: {
        newName: nameWithoutExt,
        ...prDefaultValues(`Renaming '${fileName}'`),
      },
    });
    const updatePrForm = useForm<UpdateFileFormValues>({
      resolver: zodResolver(
        createFileUploadPrSchema(isDir, isDir ? undefined : extension)
      ),
      defaultValues: {
        file: undefined,
        ...prDefaultValues(
          isDir
            ? `Updating directory '${fileName}'`
            : `Updating file '${fileName}'`
        ),
      },
    });
    const addFilePrForm = useForm<UpdateFileFormValues>({
      resolver: zodResolver(createFileUploadPrSchema(false, undefined)),
      defaultValues: {
        file: undefined,
        ...prDefaultValues(`adding new file under ${fileName}`),
      },
    });
    const addDirPrForm = useForm<UpdateFileFormValues>({
      resolver: zodResolver(createFileUploadPrSchema(true, undefined)),
      defaultValues: {
        file: undefined,
        ...prDefaultValues(`adding a subdirectory under ${fileName}`),
      },
    });

    const deleteDialog = useDialog(deletePrForm);
    const renameDialog = useDialog(renamePrForm);
    const updateDialog = useDialog(updatePrForm);
    const addFileDialog = useDialog(addFilePrForm);
    const addDirDialog = useDialog(addDirPrForm);
    const contentDialog = useDialog();
    const showContentTrigger = isDir ? {} : contentDialog.doubleClickProps;

    const { redirectToTab } = useTabState();

    useEffect(() => {
      if (node.data.isRootDir && !node.isOpen && !initialOpenRef.current) {
        initialOpenRef.current = true;
        node.open();
      }
    }, [node]);

    const handleDownload = useCallback(() => {
      if (item.isDirectory) return;
      downloadMutation.mutate({
        fileName: item.name,
      });
    }, [item.isDirectory, item.id, item.name, downloadMutation]);

    const handleNodeToggle = useCallback(() => {
      if (node.isInternal) node.toggle();
    }, [node]);

    const handleViewFileHistory = useCallback(() => {
      const id = Math.abs(parseInt(String(node.data.id)));
      sessionStorage.setItem(
        "file_choosed_for_file_history_combo_box",
        id.toString()
      );
      redirectToTab("file-history", projectId);
    }, []);

    return (
      <div style={style}>
        <ContextMenu>
          <ContextMenuTrigger
            disabled={isNormalUser}
            {...showContentTrigger}
            onClick={handleNodeToggle}
            className={cn(
              "flex items-center justify-between gap-2 rounded-sm p-1 cursor-pointer hover:bg-secondary"
            )}
          >
            <FileExplorerNode
              isDir={isDir}
              node={node}
              item={item}
              iconSize={iconSize}
            />
          </ContextMenuTrigger>
          <ContextMenuContent className="min-w-60">
            <ContextMenuLabel>{item.name}</ContextMenuLabel>
            <ContextMenuSeparator />
            <ContextMenuItem inset {...renameDialog.triggerProps}>
              Rename
            </ContextMenuItem>
            {!node.data.isRootDir && (
              <ContextMenuItem inset {...updateDialog.triggerProps}>
                Update {isDir ? "directory" : "file"}
              </ContextMenuItem>
            )}

            <ContextMenuItem inset {...deleteDialog.triggerProps}>
              Delete {isDir ? "directory" : "file"}
            </ContextMenuItem>
            {!isDir && (
              <>
                <ContextMenuSeparator />
                <ContextMenuItem inset onClick={handleViewFileHistory}>
                  View History
                </ContextMenuItem>
                <ContextMenuItem
                  inset
                  onClick={handleDownload}
                  disabled={downloadMutation.isPending}
                >
                  {downloadMutation.isPending ? "Downloading..." : "Download"}
                </ContextMenuItem>
                <ContextMenuSeparator />
              </>
            )}
            {isDir && (
              <>
                <ContextMenuSeparator />
                <ContextMenuItem inset {...addFileDialog.triggerProps}>
                  {" "}
                  Add file
                </ContextMenuItem>
                <ContextMenuItem inset {...addDirDialog.triggerProps}>
                  Add folder
                </ContextMenuItem>
              </>
            )}
          </ContextMenuContent>
        </ContextMenu>

        <RenamePrDialog
          key={`rename-${item.id}`}
          node={node}
          dialogProps={renameDialog.dialogProps}
          projectId={projectId}
          form={renamePrForm}
        />
        <DeletePrDialog
          key={`delete-${item.id}`}
          dialogProps={deleteDialog.dialogProps}
          node={node}
          projectId={projectId}
          form={deletePrForm}
        />
        <FileContentDialog
          key={`content-${item.id}`}
          dialogProps={contentDialog.dialogProps}
          fileId={fileId}
          fileName={node.data.name}
          url={`/files/${fileId}/content`}
        />
        <UpdateFileDialog
          key={`update-file-${item.id}`}
          dialogProps={updateDialog.dialogProps}
          node={node}
          projectId={projectId}
          form={updatePrForm}
        />
        <CreateChildFileDialog
          key={`create-file-${item.id}`}
          dialogProps={addFileDialog.dialogProps}
          projectId={projectId}
          parentNode={node}
          parentId={item.id}
          parentName={item.name}
          form={addFilePrForm}
        />
        <CreateChildDirectoryDialog
          key={`create-dir-${item.id}`}
          dialogProps={addDirDialog.dialogProps}
          parentId={item.id}
          parentName={item.name}
          projectId={projectId}
          form={addDirPrForm}
        />
      </div>
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.node.data.id === nextProps.node.data.id &&
      prevProps.projectId === nextProps.projectId &&
      prevProps.node.data.name === nextProps.node.data.name &&
      prevProps.node === nextProps.node
    );
  }
);

const FileExplorerNode = ({
  isDir,
  node,
  item,
  iconSize,
}: {
  isDir: boolean;
  node: { isOpen: boolean };
  item: {
    name: string;
    lockedBy?: any;
    fileSize?: number | null;
  };
  iconSize: { className: string };
}) => {
  return (
    <>
      <div className="flex items-center gap-2">
        {isDir ? (
          <>
            {node.isOpen ? (
              <ChevronDown {...iconSize} />
            ) : (
              <ChevronRight {...iconSize} />
            )}
            <FolderIcon {...iconSize} fill="#fde68a" />
          </>
        ) : (
          <File {...iconSize} />
        )}
        <span>{item.name}</span>
      </div>
      <div className="flex gap-2 mr-4 text-muted-foreground text-sm">
        {!isDir && <span>{formatSize(item.fileSize)}</span>}
      </div>
    </>
  );
};
