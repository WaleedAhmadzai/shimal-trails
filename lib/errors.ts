/**
 * An error that is safe to show to the user, with the HTTP status it maps to.
 * Services throw these; Route Handlers turn them into JSON responses and
 * Server Actions turn them into form messages. Anything else is a bug and
 * is reported as a generic 500 without leaking details.
 */
export class AppError extends Error {
  constructor(
    public readonly status: 400 | 401 | 403 | 404 | 409 | 413 | 415,
    message: string,
    /** Per-field messages for form validation errors. */
    public readonly fields?: Record<string, string>,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const badRequest = (message: string, fields?: Record<string, string>) => new AppError(400, message, fields);
export const unauthorized = (message = "You need to sign in first.") => new AppError(401, message);
export const forbidden = (message = "You do not have permission to do this.") => new AppError(403, message);
export const notFound = (what = "Record") => new AppError(404, `${what} not found.`);
export const conflict = (message: string, fields?: Record<string, string>) => new AppError(409, message, fields);

/** MongoDB ObjectIds are 24 hex characters; anything else can never match a record. */
export function isObjectId(value: unknown): value is string {
  return typeof value === "string" && /^[a-f\d]{24}$/i.test(value);
}

export function assertObjectId(value: unknown, what = "Record"): asserts value is string {
  if (!isObjectId(value)) throw notFound(what);
}
