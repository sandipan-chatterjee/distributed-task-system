/**
 * Worker Node Entry Point
 * 
 * Environment Variables:
 *   SERVER_URL - URL of the main server (default: http://localhost:8000)
 *   NODE_NAME - Unique name for this worker node
 *   NODE_SECRET - Secret for authentication
 *   POLL_INTERVAL - Interval between task polls in ms (default: 5000)
 *   HEARTBEAT_INTERVAL - Interval between heartbeats in ms (default: 30000)
 */

import { WorkerApiClient, Task } from "./api-client";
import { executeTask } from "./task-executor";

// Configuration from environment
const SERVER_URL = process.env.SERVER_URL || "http://localhost:8000";
const NODE_NAME = process.env.NODE_NAME || `worker-1`;
const NODE_SECRET = process.env.NODE_SECRET || "defaultsecret123";
const POLL_INTERVAL = parseInt(process.env.POLL_INTERVAL || "5000", 10);
const HEARTBEAT_INTERVAL = parseInt(process.env.HEARTBEAT_INTERVAL || "30000", 10);

// State
let isProcessing = false;
let shouldShutdown = false;

async function main() {
  console.log(`Name: ${NODE_NAME.padEnd(50)}`);
  console.log(`Server: ${SERVER_URL.padEnd(48)}`);
  console.log(`Poll Interval: ${(POLL_INTERVAL + "ms").padEnd(41)}`);

  const client = new WorkerApiClient(SERVER_URL);

  // Try to login first, if that fails, register
  console.log("[WORKER] Authenticating...");
  let authResult = await client.login({ name: NODE_NAME, secret: NODE_SECRET });

  if (!authResult.success) {
    console.log("[WORKER] Login failed, attempting registration...");
    authResult = await client.register({ name: NODE_NAME, secret: NODE_SECRET });
  }

  if (!authResult.success || !authResult.data) {
    console.error("[WORKER] Authentication failed:", authResult.message);
    process.exit(1);
  }

  console.log(`[WORKER] Authenticated successfully as ${authResult.data.name} (${authResult.data.id})`);

  // Handle shutdown signals
  process.on("SIGINT", () => {
    console.log("\n[WORKER] Received SIGINT, shutting down gracefully...");
    shouldShutdown = true;
  });
  process.on("SIGTERM", () => {
    console.log("\n[WORKER] Received SIGTERM, shutting down gracefully...");
    shouldShutdown = true;
  });

  // Start heartbeat loop
  const heartbeatLoop = setInterval(async () => {
    if (shouldShutdown) {
      clearInterval(heartbeatLoop);
      return;
    }
    try {
      await client.heartbeat();
      console.log("[HEARTBEAT]");
    } catch (error) {
      console.error("[HEARTBEAT] Failed:", error);
    }
  }, HEARTBEAT_INTERVAL);

  // Main polling loop
  console.log("[WORKER] Starting task polling loop...");
  while (!shouldShutdown) {
    try {
      await pollAndProcessTasks(client);
    } catch (error) {
      console.error("[WORKER] Error in poll loop:", error);
    }

    // Wait before next poll
    await sleep(POLL_INTERVAL);
  }

  clearInterval(heartbeatLoop);
  console.log("[WORKER] Shutdown complete.");
}

async function pollAndProcessTasks(client: WorkerApiClient) {
  if (isProcessing) {
    console.log("[POLL] Skipping - already processing a task");
    return;
  }

  // Fetch pending tasks
  const response = await client.getMyTasks(["PENDING"]);

  if (!response.success || !response.data) {
    console.log("[POLL] Failed to fetch tasks:", response.message);
    return;
  }

  const tasks = response.data;
  if (tasks.length === 0) {
    console.log("[POLL] No pending tasks");
    return;
  }

  console.log(`[POLL] Found ${tasks.length} pending task(s)`);

  // Process first pending task
  const task = tasks[0] as Task;
  await processTask(client, task);
}

async function processTask(client: WorkerApiClient, task: Task) {
  isProcessing = true;
  console.log(`\n[TASK] Processing task ${task.id}`);
  console.log(`[TASK] Type: ${task.type}`);
  console.log(`[TASK] Details:`, JSON.stringify(task.details, null, 2));

  try {
    // Mark as IN_PROGRESS
    console.log("[TASK] Marking as IN_PROGRESS...");
    const progressResult = await client.updateTaskStatus(task.id, "IN_PROGRESS");
    if (!progressResult.success) {
      console.error("[TASK] Failed to mark as IN_PROGRESS:", progressResult.message);
      isProcessing = false;
      return;
    }

    // Execute the task
    console.log("[TASK] Executing...");
    const result = await executeTask(task);

    // Report result
    if (result.success) {
      console.log("[TASK] Execution successful, marking as COMPLETED");
      await client.updateTaskStatus(task.id, "COMPLETED", result.result);
    } else {
      console.log("[TASK] Execution failed, marking as FAILED");
      await client.updateTaskStatus(task.id, "FAILED", undefined, result.error);
    }

    console.log(`[TASK] Task ${task.id} processing complete\n`);
  } catch (error) {
    console.error("[TASK] Error processing task:", error);
    try {
      await client.updateTaskStatus(
        task.id,
        "FAILED",
        undefined,
        error instanceof Error ? error.message : "Unknown error"
      );
    } catch {
      console.error("[TASK] Failed to report task failure");
    }
  } finally {
    isProcessing = false;
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Run worker
main().catch((error) => {
  console.error("[WORKER] Fatal error:", error);
  process.exit(1);
});
