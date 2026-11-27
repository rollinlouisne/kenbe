import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { UserRole } from "@prisma/client";
import {
  assertApprovedPartner,
  assertAuthenticatedUser,
  assertUserRole,
  isLocalDevFixtureEnabled,
} from "@/lib/authorization";

/**
 * Retrieves the currently authenticated DB User along with their Partner profile.
 * Syncs a missing Clerk user as SENDER (never auto-promoting to ADMIN).
 */
export async function getAuthenticatedUser() {
  const session = await auth();
  const userId = session?.userId;

  if (!userId) {
    return null;
  }

  let user = null;
  try {
    user = await db.user.findUnique({
      where: { clerkId: userId },
      include: { partner: true },
    });
  } catch (dbError) {
    // If the database is unreachable, propagate a recognizable error
    const msg = (dbError as Error).message || '';
    if (msg.includes('Can\'t reach database server') || msg.includes('ECONNREFUSED')) {
      throw new Error('DATABASE_UNAVAILABLE');
    }
    // Re‑throw other DB errors
    throw dbError;
  }


  if (!user) {
    try {
      const { currentUser } = await import("@clerk/nextjs/server");
      const clerkUser = await currentUser();

      if (clerkUser) {
        const primaryEmail = clerkUser.emailAddresses[0]?.emailAddress;
        if (primaryEmail) {
          const existingUser = await db.user.findUnique({
            where: { email: primaryEmail },
            include: { partner: true },
          });

          if (existingUser) {
            user = await db.user.update({
              where: { id: existingUser.id },
              data: { clerkId: userId },
              include: { partner: true },
            });
          } else {
            user = await db.user.create({
              data: {
                clerkId: userId,
                email: primaryEmail,
                firstName: clerkUser.firstName || null,
                lastName: clerkUser.lastName || null,
                avatarUrl: clerkUser.imageUrl || null,
                role: UserRole.SENDER,
              },
              include: { partner: true },
            });
          }
        }
      }
    } catch (error) {
      console.error("[Auth Guard] Dynamic user sync failed:", error);
    }
  }

  return user;
}

/**
 * Enforces that a user must be authenticated and active.
 */
export async function requireAuth() {
  const user = await getAuthenticatedUser();
  assertAuthenticatedUser(user);
  return user;
}

/**
 * Enforces that a user must belong to one of the allowed roles.
 */
export async function requireRole(allowedRoles: UserRole[]) {
  const user = await getAuthenticatedUser();
  assertUserRole(user, allowedRoles);
  return user;
}

/**
 * Enforces that a user must have the ADMIN role.
 * Local dev fallback is strictly gated by isLocalDevFixtureEnabled().
 */
export async function requireAdmin() {
  try {
    return await requireRole([UserRole.ADMIN]);
  } catch (error) {
    if (isLocalDevFixtureEnabled()) {
      console.warn("[Auth Guard] Local dev fixture: using dev Admin user");
      let devAdmin = await db.user.findFirst({
        where: { role: UserRole.ADMIN },
        include: { partner: true },
      });
      if (!devAdmin) {
        devAdmin = await db.user.create({
          data: {
            clerkId: "clerk_dev_admin",
            email: "admin@kenbe.com",
            firstName: "Dev",
            lastName: "Admin",
            role: UserRole.ADMIN,
          },
          include: { partner: true },
        });
      }
      return devAdmin;
    }
    throw error;
  }
}

/**
 * Enforces that a user must have the PARTNER role and possesses a partner profile.
 */
export async function requirePartner() {
  const user = await requireRole([UserRole.PARTNER]);
  if (!user.partner) {
    throw new Error("PARTNER_PROFILE_NOT_FOUND");
  }
  return user;
}

/**
 * Enforces that a user is an approved (VERIFIED) PARTNER.
 */
export async function requireApprovedPartner() {
  const user = await getAuthenticatedUser();
  assertApprovedPartner(user);
  return user;
}

/**
 * Enforces that a user has the RECEIVER role.
 */
export async function requireReceiver() {
  return requireRole([UserRole.RECEIVER]);
}

/**
 * Enforces that a user has the SENDER role.
 */
export async function requireSender() {
  return requireRole([UserRole.SENDER]);
}
