import { AppError } from "./AppError";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function isNonEmptyString(value: unknown, minLength: number = 1): value is string {
  return typeof value === "string" && value.trim().length >= minLength;
}

export function isValidEmail(value: unknown): value is string {
  return typeof value === "string" && EMAIL_REGEX.test(value.trim());
}

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_REGEX.test(value);
}


export function onlyDigits(value: string): string {
  return value.replace(/\D/g, "");
}


export function isValidCpf(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const cpf = onlyDigits(value);


  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;

  const calcDigit = (base: string, startWeight: number): number => {
    let sum = 0;
    for (let i = 0; i < base.length; i++) {
      sum += Number(base[i]) * (startWeight - i);
    }
    const rest = (sum * 10) % 11;
    return rest === 10 ? 0 : rest;
  };

  const firstDigit = calcDigit(cpf.substring(0, 9), 10);
  const secondDigit = calcDigit(cpf.substring(0, 10), 11);

  return firstDigit === Number(cpf[9]) && secondDigit === Number(cpf[10]);
}


export function isValidDateOnly(value: unknown): value is string {
  if (typeof value !== "string" || !DATE_ONLY_REGEX.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}


export function parseDateTime(value: unknown): Date | null {
  if (typeof value !== "string" || value.trim().length === 0) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}


export function assertUuid(id: string, fieldName: string = "id"): void {
  if (!isUuid(id)) {
    throw new AppError(`O parametro '${fieldName}' deve ser um UUID valido.`, 400);
  }
}


export function throwIfErrors(errors: string[]): void {
  if (errors.length > 0) {
    throw new AppError("Dados invalidos.", 400, errors);
  }
}


export function queryString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;
}

export type RequestBody = Record<string, unknown>;

export function asBody(body: unknown): RequestBody {
  return typeof body === "object" && body !== null && !Array.isArray(body)
    ? (body as RequestBody)
    : {};
}

export function optionalString(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : null;
}