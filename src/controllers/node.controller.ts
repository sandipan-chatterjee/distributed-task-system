import { NodeService, RegisterNodeInput, LoginNodeInput } from "../services/node.service";
import { BaseController } from "./base.controller";

export class NodeController extends BaseController {
  private nodeService: NodeService;

  constructor() {
    super();
    this.nodeService = new NodeService();
  }

  /**
   * Register a new worker node
   */
  async register({ input }: { input: RegisterNodeInput }) {
    try {
      const result = await this.nodeService.register(input);
      return {
        success: true,
        status: 201,
        message: "Node registered successfully",
        data: result,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Registration failed";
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
   * Authenticate a worker node
   */
  async login({ input }: { input: LoginNodeInput }) {
    try {
      const result = await this.nodeService.login(input);
      return {
        success: true,
        status: 200,
        message: "Login successful",
        data: result,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Login failed";
      return {
        success: false,
        status: 401,
        message,
        data: null,
        timestamp: new Date().toISOString(),
      };
    }
  }

  /**
   * Update node heartbeat
   */
  async heartbeat({ ctx }: { ctx: { nodeId: string } }) {
    try {
      const result = await this.nodeService.heartbeat(ctx.nodeId);
      return {
        success: true,
        status: 200,
        message: "Heartbeat recorded",
        data: result,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Heartbeat failed";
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
