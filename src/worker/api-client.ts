/**
 * Worker Node API Client
 * Handles all communication with the main server
 */

export interface NodeCredentials {
  name: string;
  secret: string;
}

export interface AuthResponse {
  success: boolean;
  status: number;
  message: string;
  data: {
    id: string;
    name: string;
    token: string;
  } | null;
}

export interface Task {
  id: string;
  type: string;
  details: Record<string, unknown>;
  status: string;
  assigned_node_id: string;
  locked_at: string | null;
  timeout_at: string | null;
  result: Record<string, unknown> | null;
  error_message: string | null;
  created_at: string;
  updated_at: string;
}

export interface TasksResponse {
  success: boolean;
  status: number;
  message: string;
  data: Task[] | null;
}

export interface TaskResponse {
  success: boolean;
  status: number;
  message: string;
  data: Task | null;
}

export class WorkerApiClient {
  private baseUrl: string;
  private token: string | null = null;
  private nodeId: string | null = null;

  constructor(serverUrl: string) {
    this.baseUrl = serverUrl.endsWith("/") ? serverUrl.slice(0, -1) : serverUrl;
  }

  /**
   * Register a new worker node
   */
  async register(credentials: NodeCredentials): Promise<AuthResponse> {
    const response = await fetch(`${this.baseUrl}/api/v1/nodes/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });

    const data: AuthResponse = await response.json();  
    if (data.success && data.data) {
      this.token = data.data.token;
      this.nodeId = data.data.id;
    }

    return data;
  }

  /**
   * Login with existing credentials
   */
  async login(credentials: NodeCredentials): Promise<AuthResponse> {
    const response = await fetch(`${this.baseUrl}/api/v1/nodes/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });

    const data: AuthResponse = await response.json();
    if (data.success && data.data) {
      this.token = data.data.token;
      this.nodeId = data.data.id;
    }

    return data;
  }

  /**
   * Send heartbeat
   */
  async heartbeat(): Promise<void> {
    if (!this.token) throw new Error("Not authenticated");

    await fetch(`${this.baseUrl}/api/v1/nodes/heartbeat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.token}`,
      },
    });
  }

  /**
   * Fetch tasks assigned to this node
   */
  async getMyTasks(statusFilter?: string[]): Promise<TasksResponse> {
    if (!this.token) throw new Error("Not authenticated");

    const params = new URLSearchParams();
    if (statusFilter) {
      statusFilter.forEach((s) => params.append("status", s));
    }

    const url = `${this.baseUrl}/api/v1/tasks/mine${params.toString() ? "?" + params.toString() : ""}`;
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${this.token}`,
      },
    });

    return response.json();
  }

  /**
   * Update task status
   */
  async updateTaskStatus(
    taskId: string,
    status: "IN_PROGRESS" | "COMPLETED" | "FAILED",
    result?: Record<string, unknown>,
    errorMessage?: string
  ): Promise<TaskResponse> {
    if (!this.token) throw new Error("Not authenticated");

    const body: Record<string, unknown> = { id: taskId, status };
    if (result) body.result = result;
    if (errorMessage) body.error_message = errorMessage;

    const response = await fetch(`${this.baseUrl}/api/v1/tasks/${taskId}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.token}`,
      },
      body: JSON.stringify(body),
    });

    return response.json();
  }

  get authenticated(): boolean {
    return this.token !== null;
  }

  get currentNodeId(): string | null {
    return this.nodeId;
  }
}
