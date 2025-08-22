import * as z from "zod";

function PrFormAditions() {
  const prSchemaFields = {
    prTitle: z.string().min(1, "PR title is required"),
    prDescription: z.string().optional(),
  };

  const prDefaultValues = (prTitle: string) => ({
    prTitle,
    prDescription: ``,
  });

  return {
    prSchemaFields,
    prDefaultValues,
  };
}

export default PrFormAditions;
