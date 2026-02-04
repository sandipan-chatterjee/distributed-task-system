/**
 * Task Executor
 * Handles execution of different task types
 */

import { Task } from "./api-client";

export interface TaskResult {
  success: boolean;
  result?: Record<string, unknown>;
  error?: string;
}

/**
 * Base task executor that routes to specific handlers
 */
export async function executeTask(task: Task): Promise<TaskResult> {
  console.log(`[EXECUTOR] Starting execution of task ${task.id} (${task.type})`);

  try {
    switch (task.type) {
      case "SEND_EMAIL":
        return await executeEmailTask(task);
      case "DATA_PROCESSING":
        return await executeDataProcessingTask(task);
      case "REPORT_GENERATION":
        return await executeReportGenerationTask(task);
      case "FILE_UPLOAD":
        return await executeFileUploadTask(task);
      case "NOTIFICATION":
        return await executeNotificationTask(task);
      default:
        return {
          success: false,
          error: `Unknown task type: ${task.type}`,
        };
    }
  } catch (error) {
    console.error(`[EXECUTOR] Task ${task.id} failed:`, error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

// ============ Task Type Handlers ============

async function executeEmailTask(task: Task): Promise<TaskResult> {
  const { to, subject, body } = task.details as Record<string, string>;
  console.log(`[EMAIL] Sending email to ${to}`);

  // Add error for testing
  // throw new Error("Simulated email sending failure");
  
  // Simulate email sending
  await simulateWork(1000, 3000);
  
  return {
    success: true,
    result: {
      sent_to: to,
      subject,
      sent_at: new Date().toISOString(),
    },
  };
}

async function executeDataProcessingTask(task: Task): Promise<TaskResult> {
  const { data_source, operation } = task.details as Record<string, string>;
  console.log(`[DATA] Processing data from ${data_source}`);
  
  // Simulate data processing
  await simulateWork(2000, 5000);
  
  return {
    success: true,
    result: {
      source: data_source,
      operation,
      records_processed: Math.floor(Math.random() * 10000),
      processed_at: new Date().toISOString(),
    },
  };
}

async function executeReportGenerationTask(task: Task): Promise<TaskResult> {
  const { report_type, period } = task.details as Record<string, string>;
  console.log(`[REPORT] Generating ${report_type} report`);
  
  // Simulate report generation
  await simulateWork(3000, 7000);
  
  return {
    success: true,
    result: {
      report_type,
      period,
      file_path: `/reports/${report_type}_${Date.now()}.pdf`,
      generated_at: new Date().toISOString(),
    },
  };
}

async function executeFileUploadTask(task: Task): Promise<TaskResult> {
  const { file_name, destination } = task.details as Record<string, string>;
  console.log(`[UPLOAD] Uploading ${file_name} to ${destination}`);
  
  // Simulate file upload
  await simulateWork(1500, 4000);
  
  return {
    success: true,
    result: {
      file_name,
      destination,
      url: `https://storage.example.com/${destination}/${file_name}`,
      uploaded_at: new Date().toISOString(),
    },
  };
}

async function executeNotificationTask(task: Task): Promise<TaskResult> {
  const { channel, message } = task.details as Record<string, string>;
  console.log(`[NOTIFY] Sending notification via ${channel}`);
  
  // Simulate notification
  await simulateWork(500, 1500);
  
  return {
    success: true,
    result: {
      channel,
      message_preview: message?.substring(0, 50),
      sent_at: new Date().toISOString(),
    },
  };
}

// ============ Utilities ============

function simulateWork(minMs: number, maxMs: number): Promise<void> {
  const duration = minMs + Math.random() * (maxMs - minMs);
  return new Promise((resolve) => setTimeout(resolve, duration));
}
