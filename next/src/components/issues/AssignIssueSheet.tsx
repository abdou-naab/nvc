import { Button } from "@/components/ui/button";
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
  SheetDescription,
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
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { AxiosError } from "axios";
import { isMappable } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { AlertMessage } from "../AlertMessage";
import { Issue, LightUser } from "@/data/types";
import api from "@/lib/api";

interface IssueSheetProps extends React.HTMLAttributes<HTMLDivElement> {
  projectId?: string;
  members?: LightUser[];
  issue: Issue;
  showAssignSheet: boolean;
  setShowAssignSheet: React.Dispatch<React.SetStateAction<boolean>>;
}

const assignIssueFormSchema = z.object({
  assigneeId: z.string().optional().nullable(),
});
type assignIssueFormType = z.infer<typeof assignIssueFormSchema>;

export function AssignIssueSheet({
  projectId,
  members,
  issue,
  showAssignSheet,
  setShowAssignSheet,
}: IssueSheetProps) {
  const [assignIssueError, setAssignIssueError] = useState<string | undefined>(
    ""
  );
  const isMobile = useIsMobile(768);
  const queryClient = useQueryClient();

  const { data: devs } = useQuery({
    queryKey: ["get-devs-for-assign-sheet"],
    queryFn: async () => {
      const res = await api.get("/users/devs");
      return res.data as LightUser[];
    },
    enabled: !members,
  });

  const issueMutation = useMutation({
    mutationFn: async ({ assigneeId }: assignIssueFormType) => {
      const response = await api.patch(
        `/issues/${issue.id}/assign/${assigneeId}`
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["issue-page", issue.id.toString()],
        refetchType: "all",
      });
      queryClient.invalidateQueries({
        queryKey: ["issues", projectId?.toString()],
        refetchType: "all",
      });
      setAssignIssueError("");
      setShowAssignSheet(false);
    },
    onError: (error: AxiosError<any>) =>
      setAssignIssueError(error.response?.data.message),
  });

  const form = useForm<assignIssueFormType>({
    resolver: zodResolver(assignIssueFormSchema),
    defaultValues: {
      assigneeId: issue.assignee?.matricule,
    },
  });

  function onSubmit(values: z.infer<typeof assignIssueFormSchema>) {
    if (values.assigneeId) {
      issueMutation.mutate(values);
    } else {
      setAssignIssueError("Veuillez séléctionner un membre");
    }
  }

  const users = members ? members : devs!;

  return (
    <Sheet open={showAssignSheet} onOpenChange={setShowAssignSheet}>
      <SheetTrigger asChild></SheetTrigger>
      <SheetContent
        side={isMobile ? "bottom" : "right"}
        className="dark:bg-gray-900"
      >
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4">
            <SheetHeader>
              <SheetTitle>Attribuer le ticket</SheetTitle>
              <SheetDescription>
                Seuls les membres du projet peuvent attribuer des problèmes ou
                en être assignés
              </SheetDescription>
            </SheetHeader>
            {assignIssueError && (
              <AlertMessage variant="destructive" message={assignIssueError} />
            )}
            <FormField
              control={form.control}
              name="assigneeId"
              render={({ field }) => (
                <FormItem className="grid grid-cols-4 items-center">
                  <FormLabel className="text-sm font-bold">
                    Attributaire
                  </FormLabel>
                  <div className="col-span-3">
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value ? field.value : undefined}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select user" />
                        </SelectTrigger>
                      </FormControl>
                      {isMappable(users) && (
                        <SelectContent>
                          {users.map((member) => (
                            <SelectItem
                              key={member.matricule}
                              value={member.matricule.toString()}
                            >
                              {member.username}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      )}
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
