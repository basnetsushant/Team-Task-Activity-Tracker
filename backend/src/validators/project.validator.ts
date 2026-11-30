import { z } from "zod";

export const projectSchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().max(500).optional(),
});

export type ProjectInput = z.infer<typeof projectSchema>;
