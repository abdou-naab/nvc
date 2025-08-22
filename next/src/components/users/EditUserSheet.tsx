"use client";

import {
  Sheet,
  SheetContent,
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
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { AxiosError } from "axios";
import { AlertMessage } from "../AlertMessage";
import { z } from "zod";
import { LightUser, UserRolesList } from "@/data/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEffect, useState } from "react";
import { upCaseFirstLetterOnly } from "@/lib/utils";

const usersRoles = UserRolesList;

const editUserSchema = z.object({
  username: z.string().min(2, "Username must be at least 2 characters"),
  role: z.enum(usersRoles).transform((val) => val.toUpperCase()),
});

export function EditUserSheet({
  user,
  showEditSheet,
  setShowEditSheet,
}: {
  user: LightUser;
  showEditSheet: boolean;
  setShowEditSheet: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | undefined>("");
  useEffect(() => {
    if (showEditSheet == false)
      form.reset({
        role: user.role,
        username: user.username,
      });
  }, [showEditSheet]);
  const form = useForm({
    resolver: zodResolver(editUserSchema),
    defaultValues: {
      username: user.username,
      role: upCaseFirstLetterOnly(user.role.replace(/_/g, " ")),
    },
  });

  const mutation = useMutation({
    mutationFn: (values: z.infer<typeof editUserSchema>) =>
      api.patch(`/users/${user.matricule}`, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all_users"] });
      setShowEditSheet(false);
      setError("");
    },
    onError: (error: AxiosError<any>) => setError(error.response?.data.message),
  });

  const onSubmit = (values: z.infer<typeof editUserSchema>) => {
    if (
      values.username.trim().toLowerCase() == user?.username &&
      values.role == user.role
    ) {
      return form.setError("root", {
        message: "Aucune modification n'a été apportée.",
      });
    }

    mutation.mutate(values);
  };
  return (
    <Sheet open={showEditSheet} onOpenChange={setShowEditSheet}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Modifier l'utilisateur</SheetTitle>
        </SheetHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 mt-4"
          >
            {error && <AlertMessage variant="destructive" message={error} />}
            {form.formState.errors.root && (
              <AlertMessage
                variant="destructive"
                message={form.formState.errors.root.message!}
              />
            )}
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom d'utilisateur</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rôle</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue defaultValue={field.value}>
                          {upCaseFirstLetterOnly(
                            field.value?.replace(/_/g, " ") || "Select role"
                          )}
                        </SelectValue>{" "}
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {UserRolesList.map((s, i) => (
                        <SelectItem key={i} value={s}>
                          {upCaseFirstLetterOnly(s.replace(/_/g, " "))}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" className="w-full">
              Enregistrer
            </Button>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
