import "server-only";
import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";
import { AppError, badRequest } from "@/lib/errors";
import { fieldErrors } from "@/lib/validation/schemas";

// Helpers that give every Route Handler the same behaviour: one JSON error
// shape ({ "error": "...", "fields"?: {...} }), correct status codes, and no
// stack traces or database details in responses.

export function errorResponse(error: unknown) {
  if (error instanceof AppError) {
    return NextResponse.json(
      { error: error.message, ...(error.fields ? { fields: error.fields } : {}) },
      { status: error.status },
    );
  }
  if (error instanceof ZodError) {
    return NextResponse.json({ error: "Some fields are invalid.", fields: fieldErrors(error) }, { status: 400 });
  }
  // Unknown error: log it on the server, tell the client nothing specific.
  console.error("[api] unexpected error:", error);
  return NextResponse.json({ error: "Something went wrong on our side. Please try again." }, { status: 500 });
}

/** Wrap a Route Handler so thrown errors become JSON responses. */
export function route<Args extends unknown[]>(handler: (...args: Args) => Promise<Response>) {
  return async (...args: Args): Promise<Response> => {
    try {
      return await handler(...args);
    } catch (error) {
      return errorResponse(error);
    }
  };
}

/** Read and validate a JSON body. Malformed JSON is a 400, not a 500. */
export async function readJson<T>(request: Request, schema: ZodType<T>): Promise<T> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw badRequest("The request body must be valid JSON.");
  }
  return schema.parse(body);
}

export const ok = <T>(data: T) => NextResponse.json(data, { status: 200 });
export const created = <T>(data: T) => NextResponse.json(data, { status: 201 });
