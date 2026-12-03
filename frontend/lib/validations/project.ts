import { z } from "zod";

export const projectFormSchema = z.object({
  name: z
    .string()
    .min(2, "Title must be at least 2 characters")
    .max(100, "Title must be at most 100 characters"),
  description: z.string().max(500, "Description is too long").optional(),
});

export type ProjectFormValues = z.infer<typeof projectFormSchema>;
