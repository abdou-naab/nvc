import {
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../ui/dialog";
import {
  Form,
  FormField,
  FormItem,
  FormControl,
  FormMessage,
} from "../ui/form";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const prFormSchema = z.object({
  title: z.string().min(1, "Title is required").max(100),
  description: z.string().min(1, "Description is required"),
  commitMessage: z.string().min(1, "Commit message is required"),
});

export type PrFormValues = z.infer<typeof prFormSchema>;

interface PullRequestDialogProps {
  onSubmit: (values: PrFormValues) => void;
  onCancel: () => void;
}

export function PullRequestDialog({
  onSubmit,
  onCancel,
}: PullRequestDialogProps) {
  const form = useForm<PrFormValues>({
    resolver: zodResolver(prFormSchema),
    defaultValues: {
      title: "",
      description: "",
      commitMessage: "",
    },
    mode: "onChange",
  });

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Create Pull Request</DialogTitle>
        <DialogDescription>
          Provide information for the pull request
        </DialogDescription>
      </DialogHeader>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input placeholder="PR Title" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Textarea placeholder="PR Description" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="commitMessage"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input placeholder="Commit Message" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <DialogFooter>
            <Button type="submit">Create PR</Button>
            <Button type="button" variant="secondary" onClick={onCancel}>
              Cancel
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  );
}
