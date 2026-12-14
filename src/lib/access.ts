import type { PayloadRequest, Where } from 'payload'
import { ValidationError } from 'payload'

type AuthUser = {
  id: string | number
  mustChangePassword?: boolean | null
} | null

/**
 * Returns true only when an authenticated admin user has completed
 * mandatory initial password change (Section 8.1).
 */
export function isAdmin({ req }: { req: PayloadRequest }): boolean {
  const user = req.user as AuthUser | undefined
  return Boolean(user && !user.mustChangePassword)
}

/**
 * Returns true if any authenticated user session exists (even before password change).
 */
export function isAuthenticatedUser({ req }: { req: PayloadRequest }): boolean {
  return Boolean(req.user)
}

/**
 * Access filter for collections that should allow read of published docs to the public
 * while enforcing mustChangePassword check for admin sessions.
 */
export function publishedOrAdminRead(publishedWhere: Where) {
  return ({ req }: { req: PayloadRequest }): boolean | Where => {
    const user = req.user as AuthUser | undefined
    if (user) {
      if (user.mustChangePassword) return false
      return true
    }
    return publishedWhere
  }
}

/**
 * Throws a Payload ValidationError (HTTP 400) pointing to the offending field path.
 */
export function throwValidationError(
  collection: string,
  path: string,
  message: string,
  req?: PayloadRequest
): never {
  throw new ValidationError({
    collection,
    req,
    errors: [{ message, path }],
  })
}
