import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { memo } from "react";

export const PrFormFields = memo(({ form }: { form: UseFormReturn<any> }) => {
  return (
    <>
      <Separator className="my-4" />

      <div className="bg-muted/80 p-1 rounded-md space-y-4">
        <h4 className="font-medium">Pull Request Infos</h4>
        <FormField
          control={form.control}
          name="prTitle"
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
          name="prDescription"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Textarea
                  placeholder="PR Description"
                  className="h-20"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </>
  );
});
