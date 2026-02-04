import { z } from "zod";

export const taskTypeEnum = z.enum([
  "SEND_EMAIL",
  "DATA_PROCESSING",
  "REPORT_GENERATION",
  "FILE_UPLOAD",
  "NOTIFICATION",
]);

export const statusEnum = z.enum([
  "PENDING",
  "IN_PROGRESS",
  "COMPLETED",
  "FAILED",
]);

export const createTaskInput = z.strictObject({
  type: taskTypeEnum,
  details: z.record(z.string(), z.unknown()),
  assigned_node_id: z.string().uuid(),
  timeout_minutes: z.number().int().positive().optional(),
});

export const getMyTasksInput = z.strictObject({
  status: z.array(statusEnum).optional(),
}).optional();

export const getTaskInput = z.strictObject({
  id: z.string().uuid(),
});

export const updateTaskStatusInput = z.strictObject({
  id: z.string().uuid(),
  status: statusEnum,
  result: z.record(z.string(), z.unknown()).optional(),
  error_message: z.string().optional(),
});

export const reassignTaskInput = z.strictObject({
  task_id: z.string().uuid(),
  new_node_id: z.string().uuid(),
});

export type CreateTaskInputType = z.infer<typeof createTaskInput>;
export type GetMyTasksInputType = z.infer<typeof getMyTasksInput>;
export type GetTaskInputType = z.infer<typeof getTaskInput>;
export type UpdateTaskStatusInputType = z.infer<typeof updateTaskStatusInput>;
export type ReassignTaskInputType = z.infer<typeof reassignTaskInput>;
