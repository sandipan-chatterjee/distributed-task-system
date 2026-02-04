import { router, publicProcedure, protectedProcedure } from "../lib/trpc/trpc";
import { TaskController } from "../controllers/task.controller";

const taskController = new TaskController();
import {
  createTaskInput,
  getMyTasksInput,
  getTaskInput,
  updateTaskStatusInput,
  reassignTaskInput
} from "../schemas/task.input";
import { z } from "zod";
import { Status, TaskType } from "../lib/prisma";

const apiResponseSchema = z.strictObject({
  success: z.boolean(),
  status: z.number(),
  message: z.string(),
  data: z.any().nullable(),
  timestamp: z.string(),
});

const taskRouter = router({
  create: publicProcedure
    .meta({
      openapi: {
        method: "POST",
        path: "/tasks",
        summary: "Create a new task",
        tags: ["Tasks"],
      },
    })
    .input(createTaskInput)
    .output(apiResponseSchema)
    .mutation(async ({ input }) => {
      return taskController.create({
        input: {
          type: input.type as TaskType,
          details: input.details as object,
          assigned_node_id: input.assigned_node_id,
          ...(input.timeout_minutes !== undefined && { timeout_minutes: input.timeout_minutes }),
        }
      });
    }),

  mine: protectedProcedure
    .meta({
      openapi: {
        method: "GET",
        path: "/tasks/mine",
        summary: "Get tasks assigned to the authenticated node",
        tags: ["Tasks"],
      },
    })
    .input(getMyTasksInput)
    .output(apiResponseSchema)
    .query(async ({ ctx, input }) => {
      return taskController.getMyTasks({
        ctx: { nodeId: ctx.nodeId },
        input: input?.status ? { status: input.status as Status[] } : {}
      });
    }),

  get: protectedProcedure
    .meta({
      openapi: {
        method: "GET",
        path: "/tasks/{id}",
        summary: "Get a specific task",
        tags: ["Tasks"],
      },
    })
    .input(getTaskInput)
    .output(apiResponseSchema)
    .query(async ({ ctx, input }) => {
      return taskController.getTask({
        ctx: { nodeId: ctx.nodeId },
        input: { id: input.id }
      });
    }),

  updateStatus: protectedProcedure
    .meta({
      openapi: {
        method: "PATCH",
        path: "/tasks/{id}/status",
        summary: "Update task status",
        tags: ["Tasks"],
      },
    })
    .input(updateTaskStatusInput)
    .output(apiResponseSchema)
    .mutation(async ({ ctx, input }) => {
      return taskController.updateStatus({
        ctx: { nodeId: ctx.nodeId },
        input: {
          id: input.id,
          status: input.status as Status,
          ...(input.result !== undefined && { result: input.result as object }),
          ...(input.error_message !== undefined && { error_message: input.error_message }),
        },
      });
    }),

  reassign: publicProcedure
    .meta({
      openapi: {
        method: "POST",
        path: "/admin/tasks/reassign",
        summary: "Reassign task to a different node (admin)",
        tags: ["Admin"],
      },
    })
    .input(reassignTaskInput)
    .output(apiResponseSchema)
    .mutation(async ({ input }) => {
      return taskController.reassign({ input });
    }),
});

export default taskRouter;
