"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import api from "@/lib/api";
import { AxiosError } from "axios";
import { useState, useEffect } from "react";
import { Project } from "@/data/types";
import { AlertMessage } from "@/components/AlertMessage";

const renameProjectSchema = z.object({
  name: z
    .string()
    .min(1, "Le nom du projet est requis")
    .min(3, "Le nom du projet doit contenir au moins 3 caractères")
    .max(50, "Le nom du projet ne peut pas dépasser 50 caractères")
    .regex(
      /^[a-zA-Z0-9\s\-_]+$/,
      "Le nom du projet ne peut contenir que des lettres, chiffres, espaces, tirets et underscores"
    ),
});

type RenameProjectFormValues = z.infer<typeof renameProjectSchema>;

export function RenameProjectDialog({
  project,
  showRenameDialog,
  setShowRenameDialog,
}: {
  project: Project;
  showRenameDialog: boolean;
  setShowRenameDialog: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | undefined>("");

  const form = useForm<RenameProjectFormValues>({
    resolver: zodResolver(renameProjectSchema),
    defaultValues: {
      name: project.name,
    },
  });

  useEffect(() => {
    if (showRenameDialog) {
      form.reset({ name: project.name });
      setError("");
    }
  }, [showRenameDialog, project.name, form]);

  const mutation = useMutation({
    mutationFn: (data: RenameProjectFormValues) =>
      api.patch(`/projects/${project.id}/rename`, { name: data.name }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      setShowRenameDialog(false);
      form.reset();
    },
    onError: (error: AxiosError<any>) => {
      setError(error.response?.data?.message || "Une erreur est survenue");
    },
  });

  const onSubmit = (data: RenameProjectFormValues) => {
    if (data.name.trim() === project.name) {
      setShowRenameDialog(false);
      return;
    }

    setError("");
    mutation.mutate(data);
  };

  return (
    <Dialog open={showRenameDialog} onOpenChange={setShowRenameDialog}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Renommer le projet</DialogTitle>
          <DialogDescription>
            Modifiez le nom de votre projet. Cliquez sur sauvegarder pour
            confirmer les modifications.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom du projet</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Entrez le nom du projet"
                      {...field}
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === "Escape") {
                          setShowRenameDialog(false);
                        }
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {error && <AlertMessage variant="destructive" message={error} />}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowRenameDialog(false)}
                disabled={mutation.isPending}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                disabled={mutation.isPending || !form.formState.isValid}
              >
                {mutation.isPending ? "Sauvegarde..." : "Sauvegarder"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
