import { Status, TaskType } from "../lib/prisma";
import { TaskRepository, CreateTaskData, UpdateTaskStatusData } from "../repositories/task.repository";
import { NodeRepository } from "../repositories/node.repository";
import { BaseService } from "./base.service";

// Valid status transitions - prevents regression
const VALID_TRANSITIONS: Record<Status, Status[]> = {
  PENDING: ["IN_PROGRESS"],
  IN_PROGRESS: ["COMPLETED", "FAILED"],
  COMPLETED: [], // Terminal state
  FAILED: [],    // Terminal state
};

export class TaskService extends BaseService {
  private _taskRepository: TaskRepository;
  private _nodeRepository: NodeRepository;

  constructor() {
    super();
    this._taskRepository = new TaskRepository();
    this._nodeRepository = new NodeRepository();
  }

  /**
   * Create a new task with mandatory node assignment
   */
  async create(data: {
    type: TaskType;
    details: object;
    assigned_node_id: string;
    timeout_minutes?: number;
  }) {
    // Verify that the assigned node exists and is active
    const node = await this._nodeRepository.findById(data.assigned_node_id);
    if (!node) {
      throw new Error("Assigned node not found");
    }
    if (node.status !== "ACTIVE") {
      throw new Error(`Cannot assign task to ${node.status.toLowerCase()} node`);
    }

    return this._taskRepository.create(data);
  }

  /**
   * Get all tasks assigned to a specific node
   */
  async getTasksForNode(nodeId: string, statusFilter?: Status[]) {
    return this._taskRepository.findByNodeId(nodeId, statusFilter);
  }

  /**
   * Get a single task by ID - verifies ownership
   */
  async getTaskById(taskId: string, requestingNodeId: string) {
    const task = await this._taskRepository.findById(taskId);

    if (!task) {
      throw new Error("Task not found");
    }

    if (task.assigned_node_id !== requestingNodeId) {
      throw new Error("Unauthorized: Task is not assigned to this node");
    }

    return task;
  }

  /**
   * Update task status with ownership verification and transition validation
   */
  async updateTaskStatus(
    taskId: string,
    requestingNodeId: string,
    newStatus: Status,
    result?: object,
    errorMessage?: string
  ) {
    // Get current task
    const task = await this._taskRepository.findById(taskId);

    if (!task) {
      throw new Error("Task not found");
    }

    // Verify ownership
    if (task.assigned_node_id !== requestingNodeId) {
      throw new Error("Unauthorized: Task is not assigned to this node");
    }

    // Validate status transition
    const currentStatus = task.status as Status;
    const allowedTransitions = VALID_TRANSITIONS[currentStatus];
    if (!allowedTransitions?.includes(newStatus)) {
      throw new Error(
        `Invalid status transition: ${task.status} → ${newStatus}. ` +
        `Allowed transitions: ${allowedTransitions?.join(", ") || "none (terminal state)"}`
      );
    }

    // Idempotent check - if already at target status, return current state
    if (task.status === newStatus) {
      return task;
    }

    // Prepare update data
    const updateData: UpdateTaskStatusData = {
      status: newStatus,
    };

    if (result !== undefined) {
      updateData.result = result;
    }

    if (errorMessage !== undefined) {
      updateData.error_message = errorMessage;
    }

    return this._taskRepository.updateStatus(taskId, updateData);
  }

  /**
   * Admin: Reassign task to a different node
   */
  async reassignTask(taskId: string, newNodeId: string) {
    // Verify task exists
    const task = await this._taskRepository.findById(taskId);
    if (!task) {
      throw new Error("Task not found");
    }

    // Only allow reassignment of PENDING or FAILED tasks
    if (task.status === "IN_PROGRESS") {
      throw new Error("Cannot reassign task that is currently in progress");
    }
    if (task.status === "COMPLETED") {
      throw new Error("Cannot reassign completed task");
    }

    // Verify new node exists and is active
    const newNode = await this._nodeRepository.findById(newNodeId);
    if (!newNode) {
      throw new Error("New node not found");
    }
    if (newNode.status !== "ACTIVE") {
      throw new Error(`Cannot assign task to ${newNode.status.toLowerCase()} node`);
    }

    return this._taskRepository.reassign(taskId, newNodeId);
  }

  /**
   * Check for and handle timed out tasks
   */
  async handleTimedOutTasks() {
    const timedOutTasks = await this._taskRepository.findTimedOutTasks();

    const results = await Promise.all(
      timedOutTasks.map(async (task: { id: string }) => {
        try {
          await this._taskRepository.markAsTimedOut(task.id);
          return { taskId: task.id, success: true };
        } catch (error) {
          return {
            taskId: task.id,
            success: false,
            error: error instanceof Error ? error.message : "Unknown error"
          };
        }
      })
    );

    return {
      processed: results.length,
      results,
    };
  }
}


