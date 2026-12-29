import type { User } from "better-auth/types"

declare module "better-auth/types" {
  interface User {
    role?: "CUSTOMER" | "PROFESSIONAL" | "ADMIN" | "STAFF" | "SUPER_ADMIN"
    phone?: string
    status?: string
  }
}
