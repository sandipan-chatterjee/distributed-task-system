import { NodeRepository } from "../repositories/node.repository";
import { JwtService } from "./jwt.service";
import { BaseService } from "./base.service";

export interface RegisterNodeInput {
  name: string;
  secret: string;
}

export interface LoginNodeInput {
  name: string;
  secret: string;
}

export class NodeService extends BaseService {
  private _nodeRepository: NodeRepository;
  private _jwtService: JwtService;

  constructor() {
    super();
    this._nodeRepository = new NodeRepository();
    this._jwtService = new JwtService();
  }

  /**
   * Register a new worker node
   */
  async register(input: RegisterNodeInput) {
    // Check if node with this name already exists
    const existing = await this._nodeRepository.findByName(input.name);
    if (existing) {
      throw new Error("Node with this name already exists");
    }

    // Hash the secret
    const secretHash = await this._jwtService.hashSecret(input.secret);

    // Create the node
    const node = await this._nodeRepository.create({
      name: input.name,
      secret_hash: secretHash,
    });

    // Generate token
    const token = this._jwtService.generateToken({
      nodeId: node.id,
      nodeName: node.name,
    });

    return {
      id: node.id,
      name: node.name,
      token,
    };
  }

  /**
   * Authenticate a worker node and return JWT
   */
  async login(input: LoginNodeInput) {
    // Find the node
    const node = await this._nodeRepository.findByName(input.name);
    if (!node) {
      throw new Error("Invalid credentials");
    }

    // Check if node is active
    if (node.status !== "ACTIVE") {
      throw new Error(`Node is ${node.status.toLowerCase()}`);
    }

    // Verify secret
    const isValid = await this._jwtService.compareSecret(input.secret, node.secret_hash);
    if (!isValid) {
      throw new Error("Invalid credentials");
    }

    // Update last heartbeat
    await this._nodeRepository.updateHeartbeat(node.id);

    // Generate token
    const token = this._jwtService.generateToken({
      nodeId: node.id,
      nodeName: node.name,
    });

    return {
      id: node.id,
      name: node.name,
      token,
    };
  }

  /**
   * Update node heartbeat
   */
  async heartbeat(nodeId: string) {
    const node = await this._nodeRepository.findById(nodeId);
    if (!node) {
      throw new Error("Node not found");
    }

    await this._nodeRepository.updateHeartbeat(nodeId);

    return { success: true, timestamp: new Date().toISOString() };
  }

  /**
   * Get node by ID
   */
  async getById(nodeId: string) {
    return this._nodeRepository.findById(nodeId);
  }
}
