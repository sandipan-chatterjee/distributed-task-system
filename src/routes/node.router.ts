import { router, publicProcedure, protectedProcedure } from "../lib/trpc/trpc";
import { NodeController } from "../controllers/node.controller";
import { nodeRegisterInput, nodeLoginInput } from "../schemas/node.input";
import { nodeAuthResponseSchema, heartbeatResponseSchema } from "../schemas/node.output";
import z from "zod";

const nodeController = new NodeController();

const apiResponseSchema = z.object({
  success: z.boolean(),
  status: z.number(),
  message: z.string(),
  data: z.any().nullable(),
  timestamp: z.string(),
});

const nodeRouter = router({
  register: publicProcedure
    .meta({
      openapi: {
        method: "POST",
        path: "/nodes/register",
        summary: "Register a new worker node",
        tags: ["Nodes"],
      },
    })
    .input(nodeRegisterInput)
    .output(apiResponseSchema)
    .mutation(async ({ input }) => {
      return nodeController.register({ input });
    }),

  login: publicProcedure
    .meta({
      openapi: {
        method: "POST",
        path: "/nodes/login",
        summary: "Authenticate a worker node",
        tags: ["Nodes"],
      },
    })
    .input(nodeLoginInput)
    .output(apiResponseSchema)
    .mutation(async ({ input }) => {
      return nodeController.login({ input });
    }),

  heartbeat: protectedProcedure
    .meta({
      openapi: {
        method: "POST",
        path: "/nodes/heartbeat",
        summary: "Update node heartbeat",
        tags: ["Nodes"],
      },
    })
    .input(z.object({}))
    .output(apiResponseSchema)
    .mutation(async ({ ctx }) => {
      return nodeController.heartbeat({ ctx: { nodeId: ctx.nodeId } });
    }),
});

export default nodeRouter;
