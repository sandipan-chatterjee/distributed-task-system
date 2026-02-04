import z from "zod";

export const nodeRegisterInput = z.object({
  name: z.string().min(1).max(100),
  secret: z.string().min(8).max(256),
});

export const nodeLoginInput = z.object({
  name: z.string(),
  secret: z.string(),
});

export type NodeRegisterInputType = z.infer<typeof nodeRegisterInput>;
export type NodeLoginInputType = z.infer<typeof nodeLoginInput>;
