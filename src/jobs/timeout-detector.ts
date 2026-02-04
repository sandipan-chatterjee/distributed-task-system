/**
 * Timeout Detection Job
 * Periodically checks for timed out tasks and marks them as failed
 */

import { TaskService } from "../services/task.service";

const taskService = new TaskService();

interface TimeoutResult {
  taskId: string;
  success: boolean;
  error?: string;
}

const CHECK_INTERVAL = parseInt(process.env.TIMEOUT_CHECK_INTERVAL || "60000", 10); // 1 minute default

let isRunning = false;
let intervalId: ReturnType<typeof setInterval> | null = null;

/**
 * Start the timeout detection job
 */
export function startTimeoutDetector(): void {
  if (isRunning) {
    console.log("[TIMEOUT-DETECTOR] Already running");
    return;
  }

  console.log(`[TIMEOUT-DETECTOR] Starting (check interval: ${CHECK_INTERVAL}ms)`);
  isRunning = true;

  // Run immediately once
  checkTimedOutTasks();

  // Then run on interval
  intervalId = setInterval(checkTimedOutTasks, CHECK_INTERVAL);
}

/**
 * Stop the timeout detection job
 */
export function stopTimeoutDetector(): void {
  if (!isRunning || !intervalId) {
    return;
  }

  console.log("[TIMEOUT-DETECTOR] Stopping");
  clearInterval(intervalId);
  intervalId = null;
  isRunning = false;
}

/**
 * Check for and handle timed out tasks
 */
async function checkTimedOutTasks(): Promise<void> {
  try {
    const result = await taskService.handleTimedOutTasks();

    if (result.processed > 0) {
      console.log(`[TIMEOUT-DETECTOR] Processed ${result.processed} timed out task(s)`);
      result.results.forEach((r: TimeoutResult) => {
        if (r.success) {
          console.log(`  ✓ Task ${r.taskId} marked as timed out`);
        } else {
          console.log(`  ✗ Task ${r.taskId} failed: ${r.error}`);
        }
      });
    }
  } catch (error) {
    console.error("[TIMEOUT-DETECTOR] Error checking timed out tasks:", error);
  }
}
