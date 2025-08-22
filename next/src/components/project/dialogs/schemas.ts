import PrFormAditions from "@/hooks/PrFormAditions";
import { isValidFileName } from "@/lib/utils";
import * as z from "zod";

const fileListSchema = z.custom<FileList>((val) => {
  if (typeof FileList === "undefined") return true;
  return val instanceof FileList;
});
const { prSchemaFields } = PrFormAditions();
export type DialogType =
  | "updateProject"
  | "updateFile"
  | "createChildDirectory"
  | "createChildFile"
  | "delete"
  | "rename";

export const UpdateProjectPrSchema = z.object({
  file: fileListSchema.superRefine((files, ctx) => {
    if (files instanceof FileList && files.length == 1) {
      const file = files[0];
      if (
        !["application/zip", "application/x-zip-compressed"].includes(file.type)
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Directory updates must be uploaded as ZIP files",
        });
      }
    } else {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "You need to upload a file",
      });
    }
  }),
  ...prSchemaFields,
});

export const RenamePrSchema = (originalName: string) =>
  z.object({
    newName: z
      .string()
      .trim()
      .min(1, "name must be at least 2 characters")
      .max(50, "name must be less than 50 characters")
      .superRefine((name, ctx) => {
        const result = isValidFileName(name);
        if (!result.valid) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: result.message || "Invalid file name",
          });
          return;
        }
        if (name.toLowerCase() === originalName.toLowerCase()) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "New name must be different from the current name",
          });
        }
      }),
    ...prSchemaFields,
  });

export const DeletePrSchema = z.object({
  ...prSchemaFields,
});

export const createFileUploadPrSchema = (
  isDirectory: boolean,
  expectedExt?: string
) => {
  return z.object({
    file: fileListSchema.superRefine((files, ctx) => {
      if (files instanceof FileList && files.length === 1) {
        const file = files[0];
        if (isDirectory) {
          if (
            !["application/zip", "application/x-zip-compressed"].includes(
              file.type
            )
          ) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: "Directory uploads must be ZIP files",
            });
          }
        } else if (expectedExt) {
          const fileExt = file.name.split(".").pop()?.toLowerCase();
          if (fileExt !== expectedExt) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: `File must have .${expectedExt} extension`,
            });
          }
        }
      } else {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "You need to upload a file",
        });
      }
    }),
    ...prSchemaFields,
  });
};

export type DeletePrFormValues = z.infer<typeof DeletePrSchema>;
export type RenamePrFormValues = z.infer<ReturnType<typeof RenamePrSchema>>;
export type UpdateFileFormValues = z.infer<
  ReturnType<typeof createFileUploadPrSchema>
>;
export type UpdateProjectPrSchemaType = z.infer<typeof UpdateProjectPrSchema>;
