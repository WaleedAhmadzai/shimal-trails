import "server-only";
import { notFound, redirect } from "next/navigation";
import { AppError } from "@/lib/errors";

/**
 * For pages: run a service call and turn its "not found" into the 404 page
 * and its "forbidden" into the 403 page. This is what makes changing an id
 * in the URL show a 404 instead of someone else's record.
 */
export async function orNotFound<T>(promise: Promise<T>): Promise<T> {
  try {
    return await promise;
  } catch (error) {
    if (error instanceof AppError) {
      if (error.status === 404) notFound();
      if (error.status === 403) redirect("/forbidden");
      if (error.status === 401) redirect("/login");
    }
    throw error;
  }
}
