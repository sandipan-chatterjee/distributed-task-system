import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import { config } from "../config";

const connectionString = config.db.url;

// Create PostgreSQL connection pool
const pool = new pg.Pool({ connectionString });

// Create Prisma adapter
const adapter = new PrismaPg(pool);

// Create and export singleton Prisma client
export const prisma = new PrismaClient({ adapter });

// Re-export types from Prisma
export { PrismaClient } from "../generated/prisma/client";
export { Status, TaskType, NodeStatus } from "../generated/prisma/enums";
