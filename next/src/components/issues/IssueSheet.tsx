import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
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
import { useState } from "react";
import { Flag } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  Issue,
  IssueDTO,
  IssuePriority,
  IssuePriorityList,
} from "@/data/types";
import { cn, upCaseFirstLetterOnly } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { AlertMessage } from "../AlertMessage";
import api from "@/lib/api";
import { useTabState } from "@/hooks/useTabState";
import { AxiosError } from "axios";

interface IssueSheetProps extends React.HTMLAttributes<HTMLDivElement> {
  projectId?: string;
  variant?:
    | "link"
    | "default"
    | "destructive"
    | "outline"
    | "secondary"
    | "ghost"
    | "outline-desctructive"
    | null
    | undefined;
}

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
    .enum(IssuePriorityList, {
      message: "Veuillez choisir un niveau de priorité.",
    })
    .transform((val) => upCaseFirstLetterOnly(val)),
});

export function IssueSheet({
  projectId,
  variant = "outline",
}: IssueSheetProps) {
  const [open, setOpen] = useState(false);
  const { redirectToTab } = useTabState();
  const isMobile = useIsMobile(768);
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const issueMutation = useMutation({
    mutationFn: async (data: IssueDTO) => {
      const result = await api.post("/issues", data);
      return result.data;
    },
    onSuccess: (issue: Issue) => {
      const featured = issue.id.toString();

      if (projectId) {
        queryClient.invalidateQueries({
          queryKey: ["issues", projectId],
          type: "all",
        });
        redirectToTab("issues", projectId, { featured });
      } else {
        queryClient.invalidateQueries({ queryKey: ["issues"] });
        redirectToTab("issues", undefined, { featured });
      }
      setOpen(false);
    },
    onError: (error: AxiosError<{ code: string; message: string }>) => {
      const errorMessage = error.response?.data?.message;
      form.setError(
        "root",
        { type: "500", message: errorMessage },
        { shouldFocus: true }
      );
    },
  });

  const defaultValues = {
    title: "",
    description: "",
    priority: IssuePriority.Facultatif.toString(),
  };
  const form = useForm<z.infer<typeof issueFormSchema>>({
    resolver: zodResolver(issueFormSchema),
    defaultValues,
  });

  function onSheetOpenChange(open: boolean) {
    if (!open) form.reset(defaultValues);
    setOpen(open);
  }

  function onSubmit(values: z.infer<typeof issueFormSchema>) {
    issueMutation.mutate({
      ...values,
      projectId: projectId,
      reporterMatricule: user?.matricule,
    });
  }

  return (
    <Sheet open={open} onOpenChange={onSheetOpenChange}>
      <SheetTrigger asChild>
        <Button variant={variant} className="mx-1 w-full border-sky-400/35">
          <Flag className="mr-2 h-4 w-4" />
          Report an issue
        </Button>
      </SheetTrigger>
      <SheetContent
        side={isMobile ? "bottom" : "right"}
        className={cn("overflow-y-scroll dark:bg-gray-900 lg:w-2/6")}
      >
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4">
            <SheetHeader>
              <SheetTitle>Signaler un ticket</SheetTitle>
              <SheetDescription>
                Quelque chose ne fonctionne pas avec le projet? Ou des idées
                pour l'améliorer?
              </SheetDescription>
            </SheetHeader>
            {form.formState.errors.root?.message && (
              <AlertMessage
                variant="destructive"
                message={form.formState.errors.root.message}
              />
            )}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem className="grid grid-cols-4 items-center">
                  <FormLabel className="text-sm font-bold">Nom</FormLabel>
                  <FormControl className="col-span-3">
                    <Input placeholder="nouveau ticket" {...field} />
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
                      rows={4}
                      placeholder="Quelque chose à propos de ce ticket..."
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
                      {IssuePriorityList.map((p, i) => (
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
            <SheetFooter>
              <Button type="submit">Signaler</Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
