import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import * as z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Comment } from "@/data/types";
import { AlertMessage } from "../AlertMessage";
import { AxiosError } from "axios";
import { useIsMobile } from "@/hooks/use-mobile";
import api from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

interface EditCommentSheetProps extends React.HTMLAttributes<HTMLDivElement> {
  issueId: string;
  comment: Comment;
  showEditSheet: boolean;
  setShowEditSheet: React.Dispatch<React.SetStateAction<boolean>>;
}

const commentFormSchema = z.object({
  text: z
    .string()
    .min(1, {
      message: "Le commentaire ne peut pas être vide",
    })
    .max(500, {
      message: "Le commentaire ne peut pas dépasser 500 caractères",
    }),
});
type commentFormType = z.infer<typeof commentFormSchema>;

export function EditCommentSheet({
  issueId,
  comment,
  showEditSheet,
  setShowEditSheet,
}: EditCommentSheetProps) {
  const [editCommentError, setEditCommentError] = useState<string | undefined>(
    ""
  );
  const { user } = useAuth();
  const isMobile = useIsMobile(768);
  const queryClient = useQueryClient();
  const commentMutation = useMutation({
    mutationFn: async (values: commentFormType) => {
      const payload = {
        text: values.text,
        issueId: issueId,
        commentatorId: user?.matricule,
      };
      const res = await api.patch(`/comments/${comment.id}`, payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["issue-page", issueId],
      });
      setShowEditSheet(false);
      setEditCommentError("");
    },
    onError: (error: AxiosError<any>) =>
      setEditCommentError(error.response?.data.message),
  });

  const form = useForm<commentFormType>({
    resolver: zodResolver(commentFormSchema),
    defaultValues: {
      text: comment.text,
    },
  });

  function onSubmit(values: commentFormType) {
    commentMutation.mutate(values);
  }

  return (
    <Sheet
      open={showEditSheet}
      onOpenChange={(open) => {
        setShowEditSheet(open);
        setEditCommentError("");
      }}
    >
      <SheetContent
        side={isMobile ? "bottom" : "right"}
        className="dark:bg-gray-900"
      >
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4">
            <SheetHeader>
              <SheetTitle>Edit comment</SheetTitle>
            </SheetHeader>
            {editCommentError && (
              <AlertMessage variant="destructive" message={editCommentError} />
            )}
            <FormField
              control={form.control}
              name="text"
              render={({ field }) => (
                <FormItem className=" items-center">
                  <FormLabel className="sr-only text-sm font-bold">
                    Text
                  </FormLabel>
                  <FormControl className="">
                    <Textarea
                      rows={6}
                      placeholder="Something about this issue..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <SheetFooter>
              <Button type="submit">Save changes</Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
