import { Request } from "express";

export interface ErrorResponseBody {
  status: "error";
  statusCode: number;
  message: string;
  details?: string[];
  path: string;
  timestamp: string;
}

export function buildErrorBody(
  statusCode: number,
  message: string,
  req: Request,
  details?: string[]
): ErrorResponseBody {
  return {
    status: "error",
    statusCode,
    message,
    ...(details && details.length > 0 ? { details } : {}),
    path: req.originalUrl,
    timestamp: new Date().toISOString(),
  };
}