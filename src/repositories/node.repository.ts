import { prisma } from "../lib/prisma";
import { BaseRepository } from "./base.repository";

class NodeRepository extends BaseRepository<typeof prisma.workerNode> {
  constructor() {
    super(prisma.workerNode);
  }

  async findById(id: string) {
    return this.model.findUnique({
      where: { id },
    });
  }

  async findByName(name: string) {
    return this.model.findUnique({
      where: { name },
    });
  }

  async create(data: { name: string; secret_hash: string }) {
    return this.model.create({
      data,
    });
  }

  async updateHeartbeat(id: string) {
    return this.model.update({
      where: { id },
      data: { last_heartbeat: new Date() },
    });
  }

  async updateStatus(id: string, status: "ACTIVE" | "INACTIVE" | "SUSPENDED") {
    return this.model.update({
      where: { id },
      data: { status },
    });
  }
}

export { NodeRepository };
