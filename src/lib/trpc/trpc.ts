import { initTRPC, TRPCError } from "@trpc/server";
import { OpenApiMeta } from "trpc-to-openapi";
import { Context } from "./context";

/**
 * Initialization of tRPC backend
 * Should be done only once per backend!
 */
const t = initTRPC.meta<OpenApiMeta>().context<Context>().create();

/**
 * Export reusable router and procedure helpers
 * that can be used throughout the router
 */
export const router = t.router;
export const publicProcedure = t.procedure;

/**
 * Middleware that checks if the node is authenticated
 */
const isAuthenticated = t.middleware(({ ctx, next }) => {
  if (!ctx.isAuthenticated || !ctx.nodeId) {
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message: "Authentication required. Please provide a valid Bearer token.",
    });
  }

  return next({
    ctx: {
      ...ctx,
      nodeId: ctx.nodeId,
      nodeName: ctx.nodeName,
    },
  });
});

/**
 * Protected procedure - requires valid JWT authentication
 */
export const protectedProcedure = t.procedure.use(isAuthenticated);
