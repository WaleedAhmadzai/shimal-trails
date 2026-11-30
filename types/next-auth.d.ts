import type { DefaultSession } from "next-auth";
import type { Role } from "@/types";

// Tell TypeScript that our session carries the user's id and role.
declare module "next-auth" {
  interface Session {
    user: { id: string; role: Role } & DefaultSession["user"];
  }
  interface User {
    role?: Role;
  }
}
