import { prisma, Status, TaskType } from "../lib/prisma";
import { BaseRepository } from "./base.repository";

export interface CreateTaskData {
  type: TaskType;
  details: object;
  assigned_node_id: string;
  timeout_minutes?: number;
}

export interface UpdateTaskStatusData {
  status: Status;
  result?: object;
  error_message?: string;
}

class TaskRepository extends BaseRepository<typeof prisma.task> {
  constructor() {
    super(prisma.task);
  }

  async create(data: CreateTaskData) {
    const timeout_at = data.timeout_minutes
      ? new Date(Date.now() + data.timeout_minutes * 60 * 1000)
      : null;

    return this.model.create({
      data: {
        type: data.type,
        details: data.details,
        assigned_node_id: data.assigned_node_id,
        timeout_at,
        status: "PENDING",
      },
      include: {
        assigned_node: {
          select: {
            id: true,
            name: true,
            status: true,
          },
        },
      },
    });
  }

  async findById(id: string) {
    return this.model.findUnique({
      where: { id },
      include: {
        assigned_node: {
          select: {
            id: true,
            name: true,
            status: true,
          },
        },
      },
    });
  }

  async findByNodeId(nodeId: string, statusFilter?: Status[]) {
    return this.model.findMany({
      where: {
        assigned_node_id: nodeId,
        ...(statusFilter && { status: { in: statusFilter } }),
      },
      include: {
        assigned_node: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { created_at: "desc" },
    });
  }

  async updateStatus(id: string, data: UpdateTaskStatusData) {
    const updateData: Record<string, unknown> = {
      status: data.status,
    };

    if (data.status === "IN_PROGRESS") {
      updateData.locked_at = new Date();
    }

    if (data.result !== undefined) {
      updateData.result = data.result;
    }

    if (data.error_message !== undefined) {
      updateData.error_message = data.error_message;
    }

    return this.model.update({
      where: { id },
      data: updateData,
      include: {
        assigned_node: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  async reassign(taskId: string, newNodeId: string) {
    return this.model.update({
      where: { id: taskId },
      data: {
        assigned_node_id: newNodeId,
        status: "PENDING",
        locked_at: null,
        error_message: null,
      },
      include: {
        assigned_node: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  async findTimedOutTasks() {
    return this.model.findMany({
      where: {
        status: "IN_PROGRESS",
        timeout_at: {
          lt: new Date(),
        },
      },
    });
  }

  async markAsTimedOut(taskId: string) {
    return this.model.update({
      where: { id: taskId },
      data: {
        status: "FAILED",
        error_message: "Task timed out",
      },
    });
  }
}

export { TaskRepository };