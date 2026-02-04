import { z } from "zod";

const nodeInfoSchema = z.strictObject({
  id: z.string(),
  name: z.string(),
  status: z.string().optional(),
});

export const taskSchema = z.strictObject({
  id: z.string(),
  type: z.string(),
  details: z.record(z.string(), z.unknown()),
  status: z.string(),
  assigned_node_id: z.string(),
  assigned_node: nodeInfoSchema.optional(),
  locked_at: z.string().nullable().optional(),
  timeout_at: z.string().nullable().optional(),
  result: z.record(z.string(), z.unknown()).nullable().optional(),
  error_message: z.string().nullable().optional(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const taskListSchema = z.array(taskSchema);
