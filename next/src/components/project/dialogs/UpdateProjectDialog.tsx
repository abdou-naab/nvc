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

import { Input } from "@/components/ui/input";
import { formatSize } from "@/lib/utils";
import { DialogProps } from "@radix-ui/react-dialog";
import { PrFormFields } from "../PrFormFields";
import { Button } from "@/components/ui/button";
import { useForm, UseFormReturn } from "react-hook-form";
import { useCallback } from "react";
import { UpdateProjectPrSchemaType } from "./schemas";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useTabState } from "@/hooks/useTabState";
import api from "@/lib/api";
import { PrRequest, PullRequestDTO } from "@/data/types";
import { AxiosResponse } from "axios";
import Loading from "@/components/Loading";
import { toast } from "sonner";

type Props = {
  dialogProps: DialogProps;
  projectId: number | string;
  form: UseFormReturn<UpdateProjectPrSchemaType>;
};
type UpdateProjectRequestType = UpdateProjectPrSchemaType & PrRequest;

function UpdateProjectDialog({ dialogProps, projectId, form }: Props) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const creatorMatricule = user?.matricule || "";
  const { redirectToTab } = useTabState();
  const UpdateProject = useMutation({
    mutationFn: async ({
      file,
      prTitle,
      prDescription,
    }: UpdateProjectPrSchemaType) => {
      const formData = new FormData();
      formData.append("file", file[0]);
      formData.append("creatorMatricule", creatorMatricule);
      formData.append("projectId", String(projectId));
      formData.append("prTitle", prTitle);
      formData.append("prDescription", prDescription || "");

      const url = `/projects/update-project/${projectId}`;
      const headers = { "Content-Type": "multipart/form-data" };
      const response = await api.put<
        UpdateProjectRequestType,
        AxiosResponse<PullRequestDTO>
      >(url, formData, { headers });
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["prs", projectId.toString()],
      });
      redirectToTab("pull-requests", projectId, {
        featured: data.id.toString(),
      });
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message;
      form.setError(
        "root",
        { type: "500", message: errorMessage },
        { shouldFocus: true }
      );
      toast.error(error.message);
    },
  });

  const handleSubmit = useCallback(
    async (values: UpdateProjectPrSchemaType) => {
      UpdateProject.mutate({
        file: values.file,
        prTitle: values.prTitle,
        prDescription: values.prDescription,
      });
    },
    [UpdateProject]
  );
  return (
    <Dialog {...dialogProps}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Update Project</DialogTitle>
          <DialogDescription>
            Update this project with a new version
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-6"
          >
            <FormField
              control={form.control}
              name="file"
              render={() => (
                <FormItem className="relative">
                  <FormLabel>Directory (ZIP)</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type="file"
                        placeholder="Upload your file"
                        accept={".zip"}
                        className="mt-2"
                        {...form.register("file")}
                      />
                      {(() => {
                        const files = form.watch("file");
                        if (files?.[0])
                          return (
                            <span className="text-sm text-muted-foreground mt-2">
                              {formatSize(files[0].size)}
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
              <Button type="submit" disabled={UpdateProject.isPending}>
                {UpdateProject.isPending ? (
                  <Loading text="Commiting" size={2} color="muted" />
                ) : (
                  <>Commit</>
                )}
              </Button>
              <Button type="button" variant="secondary">
                Cancel
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default UpdateProjectDialog;
