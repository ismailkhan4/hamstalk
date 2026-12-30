/**
 * The address our auth emails link to (see features/auth/actions.ts). The handler's own folder,
 * `(auth)`, is a route group, so on its own it only answers at /confirm.
 */
export { GET } from "@/app/(auth)/confirm/route"
