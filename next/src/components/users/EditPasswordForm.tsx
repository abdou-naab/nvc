"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { AlertMessage } from "../AlertMessage";
import { LightUser } from "@/data/types";
import { useState } from "react";
import { Checkbox } from "../ui/checkbox";
import { Label } from "../ui/label";
import { AxiosError } from "axios";

const passwordSchema = z
  .object({
    username: z.string().min(2, "Username must be at least 2 characters"),
    isChangePassword: z.boolean().default(false),
    currentPassword: z.string().optional(),
    newPassword: z.string().optional(),
    newPasswordCheck: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.isChangePassword === true) {
      if (!data.currentPassword) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Le mot de passe actuel est requis",
          path: ["currentPassword"],
        });
      } else if (data.currentPassword.length < 6) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Le mot de passe doit contenir au moins six caractères.",
          path: ["currentPassword"],
        });
      }

      if (!data.newPassword) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Le nouveau mot de passe est requis",
          path: ["newPassword"],
        });
      } else if (data.newPassword.length < 6) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Le mot de passe doit contenir au moins six caractères.",
          path: ["newPassword"],
        });
      }

      if (!data.newPasswordCheck) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "La confirmation du mot de passe est requise",
          path: ["newPasswordCheck"],
        });
      } else if (data.newPasswordCheck.length < 6) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Le mot de passe doit contenir au moins six caractères.",
          path: ["newPasswordCheck"],
        });
      }

      if (data.newPassword !== data.newPasswordCheck) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Les mots de passe doivent correspondre.",
          path: ["newPasswordCheck"],
        });
      }
    }
  });

export function EditPasswordForm({ user }: { user?: LightUser }) {
  const form = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      username: user?.username || "",
      currentPassword: "",
      isChangePassword: false,
      newPassword: "",
      newPasswordCheck: "",
    },
  });
  const queryClient = useQueryClient();
  const [isPasswordChange, setIsPasswordChange] = useState<
    boolean | "indeterminate"
  >(false);
  const mutation = useMutation({
    mutationFn: (values: z.infer<typeof passwordSchema>) =>
      api.patch(`/users/${user?.matricule}`, values),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["all_users"],
      });
      queryClient.invalidateQueries({
        queryKey: ["user", user?.matricule],
      });
    },
    onError: (error: AxiosError<any>) => {
      const msg = error.response?.data.message as string;
      form.setError("root", { message: msg });
      if (msg.includes("current")) {
        form.setError("currentPassword", { message: "" });
      }
    },
  });
  const onSubmit = (values: z.infer<typeof passwordSchema>) => {
    if (
      values.username.trim().toLowerCase() == user?.username &&
      !values.isChangePassword
    ) {
      return form.setError("root", {
        message: "Aucune modification n'a été apportée.",
      });
    }
    mutation.mutate(values);
  };
  return (
    <div className="border-t pt-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <h2 className="text-xl font-bold">Change password</h2>

          {form.formState.errors.root && (
            <AlertMessage
              variant="destructive"
              message={form.formState.errors.root.message!}
            />
          )}

          {mutation.isSuccess && (
            <AlertMessage
              variant="default"
              message="Mot de passe mis à jour avec succès"
            />
          )}
          <FormField
            control={form.control}
            name="username"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Username</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="isChangePassword"
            render={({ field }) => (
              <FormItem className="flex items-center  space-x-2 space-y-0 ">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={(checked) => {
                      field.onChange(checked);
                      setIsPasswordChange(checked);
                    }}
                  />
                </FormControl>
                <Label>Change password</Label>
              </FormItem>
            )}
          />

          {isPasswordChange && (
            <>
              <FormField
                control={form.control}
                name="currentPassword"
                render={({ field }) => (
                  <FormItem className="grid">
                    <FormLabel>Current password</FormLabel>
                    <FormControl>
                      <Input type="password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="newPassword"
                render={({ field }) => (
                  <FormItem className="grid">
                    <FormLabel>New password</FormLabel>
                    <FormControl>
                      <Input type="password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="newPasswordCheck"
                render={({ field }) => (
                  <FormItem className="grid">
                    <FormLabel>Confirm password</FormLabel>
                    <FormControl>
                      <Input type="password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </>
          )}
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? "Updating..." : "Update Infos"}
          </Button>
        </form>
      </Form>
    </div>
  );
}
