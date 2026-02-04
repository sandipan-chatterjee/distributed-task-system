import z from "zod";

export const nodeAuthResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  token: z.string(),
});

export const heartbeatResponseSchema = z.object({
  success: z.boolean(),
  timestamp: z.string(),
});
