import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { AlertMessage } from "../AlertMessage";
import { AxiosError } from "axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { upCaseFirstLetterOnly } from "@/lib/utils";
import { Issue, IssuePriorityList, IssueStatusList } from "@/data/types";
import { useIsMobile } from "@/hooks/use-mobile";
import api from "@/lib/api";

interface IssueSheetProps extends React.HTMLAttributes<HTMLDivElement> {
  issue: Issue;
  showEditSheet: boolean;
  setShowEditSheet: React.Dispatch<React.SetStateAction<boolean>>;
}
const priorityValues = IssuePriorityList.map((p) => p.toLocaleLowerCase()) as [
  string
];
const statusValues = IssueStatusList.map((p) => p.toLocaleLowerCase()) as [
  string
];

const issueFormSchema = z.object({
  title: z
    .string()
    .min(1, {
      message: "Le titre ne peut pas être vide",
    })
    .max(60, {
      message: "Le titre ne peut pas dépasser 60 caractères",
    }),
  description: z
    .string()
    .min(1, {
      message: "La description ne peut pas être vide",
    })
    .max(400, {
      message: "La description ne peut pas dépasser 400 caractères",
    }),
  priority: z
    .enum(priorityValues)
    .transform((val) => upCaseFirstLetterOnly(val)),
  status: z.enum(statusValues).transform((val) => upCaseFirstLetterOnly(val)),
});
type issueFormType = z.infer<typeof issueFormSchema>;

export function EditIssueSheet({
  issue,
  showEditSheet,
  setShowEditSheet,
}: IssueSheetProps) {
  const [editIssueError, setEditIssueError] = useState<string | undefined>("");
  const isMobile = useIsMobile(768);
  const queryClient = useQueryClient();
  const issueMutation = useMutation({
    mutationFn: async (values: issueFormType) => {
      const res = await api.patch(`/issues/${issue.id}`, values);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["issues", issue.project?.id.toString()],
        type: "all",
      });
      queryClient.invalidateQueries({
        queryKey: ["issue-page", issue.id.toString()],
        refetchType: "all",
      });
      setEditIssueError("");
      setShowEditSheet(false);
    },
    onError: (error: AxiosError<any>) =>
      setEditIssueError(error.response?.data.message),
  });

  const form = useForm<issueFormType>({
    resolver: zodResolver(issueFormSchema),
    defaultValues: {
      title: issue.title,
      description: issue.description,
      priority: issue.priority.toLowerCase(),
      status: issue.status.toLowerCase(),
    },
  });

  function onSubmit(values: z.infer<typeof issueFormSchema>) {
    issueMutation.mutate(values);
  }

  return (
    <Sheet open={showEditSheet} onOpenChange={setShowEditSheet}>
      <SheetContent
        side={isMobile ? "bottom" : "right"}
        className="overflow-y-scroll dark:bg-gray-900"
      >
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4">
            <SheetHeader>
              <SheetTitle>Modifier ticket</SheetTitle>
            </SheetHeader>
            {editIssueError && (
              <AlertMessage variant="destructive" message={editIssueError} />
            )}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem className="grid grid-cols-4 items-center">
                  <FormLabel className="text-sm font-bold">Titre</FormLabel>
                  <FormControl className="col-span-3">
                    <Input placeholder="New issue" {...field} />
                  </FormControl>
                  <FormMessage className="col-span-4" />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem className="grid grid-cols-4 items-center">
                  <FormLabel className="text-sm font-bold">
                    Déscription
                  </FormLabel>
                  <FormControl className="col-span-3">
                    <Textarea
                      rows={6}
                      placeholder="Something about this issue..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="col-span-4" />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="priority"
              render={({ field }) => (
                <FormItem className="grid grid-cols-4 items-center gap-3 rounded-lg">
                  <div className="space-y-0.5">
                    <FormLabel className="text-sm font-bold">
                      Priorité
                    </FormLabel>
                  </div>
                  <FormControl className="col-span-3">
                    <RadioGroup
                      id="priority"
                      name="priority"
                      defaultValue={field.value}
                      onValueChange={field.onChange}
                      className="col-span-3"
                    >
                      {priorityValues.map((p, i) => (
                        <div key={i} className="flex items-center space-x-2">
                          <RadioGroupItem value={p} id={p} />
                          <Label htmlFor={p}>{upCaseFirstLetterOnly(p)}</Label>
                        </div>
                      ))}
                    </RadioGroup>
                  </FormControl>
                  <FormMessage className="col-span-4" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem className="grid grid-cols-4 items-center">
                  <FormLabel className="text-sm font-bold">Statut</FormLabel>
                  <div className="col-span-3">
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {statusValues.map((s, i) => (
                          <SelectItem key={i} value={s}>
                            {upCaseFirstLetterOnly(s.replace(/_/g, " "))}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <FormMessage className="col-span-4" />
                </FormItem>
              )}
            />
            <SheetFooter>
              <Button type="submit">Enregistrer</Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
