import { env } from "../config/env";
import { AppError } from "./AppError";

export interface PaginationParams {
  page: number;
  limit: number;
  skip: number;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: PaginationMeta;
}

function parsePositiveInt(raw: unknown, name: string, fallback: number): number {
  if (raw === undefined || raw === "") return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1) {
    throw new AppError(`O parametro '${name}' deve ser um numero inteiro maior que zero.`, 400);
  }
  return value;
}

export function parsePagination(query: Record<string, unknown>): PaginationParams {
  const page = parsePositiveInt(query.page, "page", 1);
  const requestedLimit = parsePositiveInt(query.limit, "limit", env.pagination.defaultLimit);

  const limit = Math.min(requestedLimit, env.pagination.maxLimit);

  return { page, limit, skip: (page - 1) * limit };
}

export function buildPaginatedResult<T>(
  data: T[],
  total: number,
  params: PaginationParams
): PaginatedResult<T> {
  return {
    data,
    meta: {
      total,
      page: params.page,
      limit: params.limit,
      totalPages: Math.ceil(total / params.limit),
    },
  };
}