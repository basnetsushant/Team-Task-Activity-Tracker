import { z } from "zod";

export const taskFormSchema = z.object({
  title: z
    .string()
    .min(2, "Title must be at least 2 characters")
    .max(100, "Title must be at most 100 characters"),
  description: z.string().max(500, "Description is too long").optional(),
  status: z.enum(["TODO", "IN_PROGRESS", "DONE"]),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]),
  due_date: z.string().optional(),
  assignee_id: z
    .string()
    .email("Please enter a valid email or leave empty")
    .optional()
    .or(z.literal("")),
});

export type TaskFormValues = z.infer<typeof taskFormSchema>;
