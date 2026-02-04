import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import { JwtService } from "../../services/jwt.service";

const jwtService = new JwtService();

export interface Context {
  nodeId: string;
  nodeName?: string;
  isAuthenticated: boolean;
}

export function createContext({ req }: CreateExpressContextOptions): Context {
  // Extract token from Authorization header
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return {
      nodeId: "",
      isAuthenticated: false,
    };
  }

  const token = authHeader.substring(7); // Remove "Bearer " prefix

  try {
    const payload = jwtService.verifyToken(token);
    return {
      nodeId: payload.nodeId,
      nodeName: payload.nodeName,
      isAuthenticated: true,
    };
  } catch {
    return {
      nodeId: "",
      isAuthenticated: false,
    };
  }
}
