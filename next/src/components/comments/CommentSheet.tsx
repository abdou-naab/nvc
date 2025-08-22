import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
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
import { AlertMessage } from "../AlertMessage";
import { Plus } from "lucide-react";
import { AxiosError } from "axios";
import { useIsMobile } from "@/hooks/use-mobile";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api";

interface CommentSheetProps extends React.HTMLAttributes<HTMLDivElement> {
  issueId: string;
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

export function CommentSheet({ issueId }: CommentSheetProps) {
  const [open, setOpen] = useState(false);
  const [addCommentError, setAddCommentError] = useState<string | undefined>(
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
      const res = await api.post(`/comments`, payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["issue-page", issueId.toString()],
      });
      form.reset({ text: "" });
      setAddCommentError("");
      setOpen(false);
    },
    onError: (error: AxiosError<any>) => {
      setAddCommentError(error.response?.data.message);
      console.log(error);
    },
  });

  const form = useForm<commentFormType>({
    resolver: zodResolver(commentFormSchema),
    defaultValues: {
      text: "",
    },
  });

  function onSubmit(values: z.infer<typeof commentFormSchema>) {
    commentMutation.mutate(values);
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(open) => {
        setOpen(open);
        setAddCommentError("");
      }}
    >
      <SheetTrigger asChild>
        <Button variant="default">
          <Plus className="mr-2 h-4 w-4" /> Ajouter un commentaire
        </Button>
      </SheetTrigger>
      <SheetContent
        side={isMobile ? "bottom" : "right"}
        className="dark:bg-gray-900"
      >
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4">
            <SheetHeader>
              <SheetTitle>Ajouter un commentaire</SheetTitle>
            </SheetHeader>
            {addCommentError && (
              <AlertMessage variant="destructive" message={addCommentError} />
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
              <Button type="submit">Envoyé</Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
