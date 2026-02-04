import jwt from "jsonwebtoken";
import type { JwtPayload, SignOptions, VerifyOptions } from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { config } from "../config/index";

export interface TokenPayload {
  nodeId: string;
  nodeName: string;
}

export class JwtService {
  /**
   * Generate a JWT token for a worker node
   */
  generateToken(payload: TokenPayload): string {
    const options: SignOptions = {
      expiresIn: 86400, // 24 hours in seconds
      algorithm: config.jwt.algorithm,
    };
    return jwt.sign(payload, config.jwt.secret, options);
  }

  /**
   * Verify and decode a JWT token
   */
  verifyToken(token: string): TokenPayload {
    try {
      const options: VerifyOptions = {
        algorithms: [config.jwt.algorithm],
      };
      const decoded = jwt.verify(token, config.jwt.secret, options) as JwtPayload & TokenPayload;

      return {
        nodeId: decoded.nodeId,
        nodeName: decoded.nodeName,
      };
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new Error("Token has expired");
      }
      if (error instanceof jwt.JsonWebTokenError) {
        throw new Error("Invalid token");
      }
      throw error;
    }
  }

  /**
   * Hash a secret/password
   */
  async hashSecret(secret: string): Promise<string> {
    return bcrypt.hash(secret, config.bcrypt.saltRounds);
  }

  /**
   * Compare a secret with its hash
   */
  async compareSecret(secret: string, hash: string): Promise<boolean> {
    return bcrypt.compare(secret, hash);
  }
}

