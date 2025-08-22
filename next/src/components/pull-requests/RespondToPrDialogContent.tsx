"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { toast } from "sonner";
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "../ui/form";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { useParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

const respondSchema = z.object({
  //   comment: z.string().min(1, "Comment is required"),
});

type RespondFormValues = z.infer<typeof respondSchema>;

type PrAction = "accept" | "reject" | "delete" | null;

interface RespondToPrDialogContentProps {
  PrAction: PrAction;
  onClose: () => void;
}

const ACTIONS_CONFIG = {
  accept: {
    title: "Accept Pull Request",
    description: "Are you sure you want to accept this pull request?",
    buttonText: "Accept",
    buttonVariant: "default" as const,
  },
  reject: {
    title: "Reject Pull Request",
    description: "Are you sure you want to reject this pull request?",
    buttonText: "Reject",
    buttonVariant: "destructive" as const,
  },
  delete: {
    title: "Delete Pull Request",
    description: "This action cannot be undone. Are you sure?",
    buttonText: "Delete",
    buttonVariant: "destructive" as const,
  },
};

export default function RespondToPrDialogContent({
  PrAction,
  onClose,
}: RespondToPrDialogContentProps) {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const projectId = params?.projectId;
  const prId = params?.prId as string;
  const { user } = useAuth();
  const form = useForm<RespondFormValues>({
    resolver: zodResolver(respondSchema),
    defaultValues: {
      //   comment: "",
    },
    mode: "onChange",
  });

  const respondMutation = useMutation({
    mutationFn: async ({}: RespondFormValues) => {
      const endpoint = {
        accept: `/prs/${prId}/accept`,
        reject: `/prs/${prId}/reject`,
        delete: `/prs/${prId}/delete`,
      }[PrAction!];
      const response = await api.post(endpoint, null, {
        params: {
          creatorMatricule: user?.matricule,
        },
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["prs", projectId?.toString()],
      });
      queryClient.invalidateQueries({
        queryKey: ["pr", prId, projectId],
      });
      queryClient.invalidateQueries({
        queryKey: ["directoryTree", projectId?.toString()],
        type: "all",
      });
      toast.success(`Pull request ${PrAction}ed successfully`);
      router.replace(`/projects/${projectId}`);
      onClose();
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || `Failed to ${PrAction} pull request`
      );
    },
  });

  const onSubmit = (values: RespondFormValues) => {
    respondMutation.mutate(values);
  };

  if (!PrAction) return null;

  const config = ACTIONS_CONFIG[PrAction];

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{config.title}</DialogTitle>
        <DialogDescription>{config.description}</DialogDescription>
      </DialogHeader>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <DialogFooter className="gap-2">
            <Button
              type="submit"
              variant={config.buttonVariant}
              disabled={respondMutation.isPending}
            >
              {respondMutation.isPending
                ? `${config.buttonText}ing...`
                : config.buttonText}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={respondMutation.isPending}
            >
              Cancel
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  );
}
