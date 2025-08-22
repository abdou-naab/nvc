import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

const matriculeLength = Number(process.env.NEXT_PUBLIC_MATRICULE_LENGTH);

export const newProjectFormSchema = z.object({
  name: z
    .string()
    .min(2, "Project name must be at least 2 characters")
    .max(50, "Project name must be less than 50 characters"),
  description: z.string().max(1000).optional(),
  creatorMatricule: z.string().length(matriculeLength),
  member: z.string().max(15).optional(),
  file: z
    .any()
    .refine((file) => file instanceof File, {
      message: "Must be a file",
    })
    .optional(),
});

export type NewProjectFormValues = z.infer<typeof newProjectFormSchema>;

const useProjectForm = () => {
  const form = useForm<NewProjectFormValues>({
    resolver: zodResolver(newProjectFormSchema),
    defaultValues: {
      name: "",
      description: "",
      member: "",
    },
    mode: "onChange",
  });

  return form;
};

export default useProjectForm;
