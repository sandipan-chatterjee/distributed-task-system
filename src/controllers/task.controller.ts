import { TaskService } from "../services/task.service";
import { BaseController } from "./base.controller";
import { TaskType, Status } from "../lib/prisma";

interface AuthContext {
  nodeId: string;
  nodeName?: string;
}

export class TaskController extends BaseController {
  private taskService: TaskService;

  constructor() {
    super();
    this.taskService = new TaskService();
  }

  /**
   * Create a new task
   */
  async create({ input }: {
    input: {
      type: TaskType;
      details: object;
      assigned_node_id: string;
      timeout_minutes?: number;
    };
  }) {
    try {
      const task = await this.taskService.create(input);
      return {
        success: true,
        status: 201,
        message: "Task created successfully",
        data: task,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Task creation failed";
      return {
        success: false,
        status: 400,
        message,
        data: null,
        timestamp: new Date().toISOString(),
      };
    }
  }

  /**
   * Get tasks assigned to the authenticated node
   */
  async getMyTasks({ ctx, input }: {
    ctx: AuthContext;
    input?: { status?: Status[] };
  }) {
    try {
      const tasks = await this.taskService.getTasksForNode(ctx.nodeId, input?.status);
      return {
        success: true,
        status: 200,
        message: "Tasks retrieved successfully",
        data: tasks,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch tasks";
      return {
        success: false,
        status: 400,
        message,
        data: null,
        timestamp: new Date().toISOString(),
      };
    }
  }

  /**
   * Get a single task by ID (ownership verified)
   */
  async getTask({ ctx, input }: {
    ctx: AuthContext;
    input: { id: string };
  }) {
    try {
      const task = await this.taskService.getTaskById(input.id, ctx.nodeId);
      return {
        success: true,
        status: 200,
        message: "Task retrieved successfully",
        data: task,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch task";
      const status = message.includes("Unauthorized") ? 403 :
        message.includes("not found") ? 404 : 400;
      return {
        success: false,
        status,
        message,
        data: null,
        timestamp: new Date().toISOString(),
      };
    }
  }

  /**
   * Update task status (ownership verified)
   */
  async updateStatus({ ctx, input }: {
    ctx: AuthContext;
    input: {
      id: string;
      status: Status;
      result?: object;
      error_message?: string;
    };
  }) {
    try {
      const task = await this.taskService.updateTaskStatus(
        input.id,
        ctx.nodeId,
        input.status,
        input.result,
        input.error_message
      );
      return {
        success: true,
        status: 200,
        message: "Task status updated successfully",
        data: task,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to update task";
      const status = message.includes("Unauthorized") ? 403 :
        message.includes("not found") ? 404 :
          message.includes("Invalid status") ? 422 : 400;
      return {
        success: false,
        status,
        message,
        data: null,
        timestamp: new Date().toISOString(),
      };
    }
  }

  /**
   * Admin: Reassign task to different node
   */
  async reassign({ input }: {
    input: { task_id: string; new_node_id: string };
  }) {
    try {
      const task = await this.taskService.reassignTask(input.task_id, input.new_node_id);
      return {
        success: true,
        status: 200,
        message: "Task reassigned successfully",
        data: task,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to reassign task";
      return {
        success: false,
        status: 400,
        message,
        data: null,
        timestamp: new Date().toISOString(),
      };
    }
  }
}
