import { router } from "../lib/trpc/trpc";
import taskRouter from "./task.router";
import nodeRouter from "./node.router";

const appRouter = router({
  tasks: taskRouter,
  nodes: nodeRouter,
});

export type AppRouter = typeof appRouter;
export default appRouter;
