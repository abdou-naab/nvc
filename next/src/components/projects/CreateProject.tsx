"use client";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { ChangeEvent, useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import AddMembersFormField from "../users/AddMembersFormField";
import useProjectForm, { NewProjectFormValues } from "./hooks/use-project-form";
import { useSuggestions } from "./hooks/use-seggestions";

export default function CreateProject() {
  const { user: currentUser } = useAuth();
  const membersSuggestionsKey = "membersSuggestionsOnCreateProject";
  const router = useRouter();
  const queryClient = useQueryClient();
  const form = useProjectForm();
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLUListElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const {
    chosen,
    setChosen,
    focusedSuggestion,
    setFocusedSuggestion,
    searchQueryReq,
    setSearchQueryReq,
    clearSuggestions,
  } = useSuggestions({ queryKey: membersSuggestionsKey });

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const uploadedFile = e.target.files?.[0];
    if (uploadedFile) {
      setFile(uploadedFile);
    }
  };

  const createProjectMutation = useMutation({
    mutationFn: async (data: NewProjectFormValues) => {
      const formData = new FormData();
      formData.append("name", data.name);
      formData.append("description", data.description || "");
      formData.append("creatorMatricule", currentUser?.matricule || "");
      formData.append(
        "membersMatricule",
        JSON.stringify(chosen.map((user) => user.matricule))
      );

      if (data.file) {
        formData.append("file", data.file);
      }

      const response = await api.post("/projects", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          "projects",
          {
            page: 0,
            size: 10,
            search: "",
          },
        ],
      });
      toast.success("Project created successfully!");
      router.push("/projects");
      router.refresh();
    },
    onError: (error) => {
      toast.error("Failed to create project. Please try again.");
      console.error("Project creation error:", error);
    },
  });

  const onSubmit = useCallback(
    async (values: NewProjectFormValues) => {
      createProjectMutation.mutate({ ...values, file: file || undefined });
    },
    [createProjectMutation, file]
  );

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Project Name</FormLabel>
              <FormControl>
                <Input placeholder="Enter project name" {...field} />
              </FormControl>
              <FormDescription>
                This will be your project&apos;s display name.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea
                  rows={4}
                  placeholder="Enter project description"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Briefly describe your project (optional).
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <AddMembersFormField
          form={form}
          currentUserMatricule={currentUser?.matricule}
          inputRef={inputRef}
          containerRef={containerRef}
          suggestionsRef={suggestionsRef}
          chosen={chosen}
          setChosen={setChosen}
          focusedSuggestion={focusedSuggestion}
          setFocusedSuggestion={setFocusedSuggestion}
          searchQueryReq={searchQueryReq}
          setSearchQueryReq={setSearchQueryReq}
          clearSuggestions={clearSuggestions}
          membersSuggestionsKey={membersSuggestionsKey}
        />

        <FormField
          control={form.control}
          name="file"
          render={() => (
            <FormItem>
              <FormLabel>Upload Project Files</FormLabel>
              <FormControl>
                <Input type="file" accept=".zip" onChange={handleFileChange} />
              </FormControl>
              <FormDescription>
                Upload your project as a ZIP file.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="creatorMatricule"
          defaultValue={currentUser?.matricule}
          render={() => (
            <FormItem className="hidden">
              <FormControl>
                <Input hidden={true} />
              </FormControl>
            </FormItem>
          )}
        />

        <Button type="submit" disabled={createProjectMutation.isPending}>
          {createProjectMutation.isPending ? "Creating..." : "Create Project"}
        </Button>
      </form>
    </Form>
  );
}
