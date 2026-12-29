import { createHash } from "node:crypto";
import { eq, and, gt, isNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { user, customerPasswordReset, account } from "@/lib/db/schema";

const hash = (value: string) =>
  createHash("sha256").update(value).digest("hex");

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { token?: string; password?: string };
    const token = body.token?.trim();
    const password = body.password?.trim();

    if (!token || !password) {
      console.log("[Password Reset] Missing token or password");
      return NextResponse.json(
        { error: "Token and password are required" },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      console.log("[Password Reset] Password too short");
      return NextResponse.json(
        { error: "Password must be at least 8 characters" },
        { status: 400 }
      );
    }

    const tokenHash = hash(token);

    const [resetRecord] = await db
      .select()
      .from(customerPasswordReset)
      .where(
        and(
          eq(customerPasswordReset.tokenHash, tokenHash),
          isNull(customerPasswordReset.usedAt),
          gt(customerPasswordReset.expiresAt, new Date())
        )
      )
      .limit(1);

    if (!resetRecord) {
      console.log("[Password Reset] Invalid or expired token");
      return NextResponse.json(
        { error: "Invalid or expired reset token" },
        { status: 400 }
      );
    }

    console.log("[Password Reset] Valid token found for user:", resetRecord.userId);

    // Mark token as used
    await db
      .update(customerPasswordReset)
      .set({ usedAt: new Date() })
      .where(eq(customerPasswordReset.id, resetRecord.id));

    // Update user password in the account table (better-auth stores password there)
    const passwordHash = hash(password);
    await db
      .update(account)
      .set({ password: passwordHash })
      .where(eq(account.userId, resetRecord.userId));

    console.log("[Password Reset] Password updated successfully for user:", resetRecord.userId);

    return NextResponse.json({ message: "Password updated successfully" });
  } catch (error) {
    console.error("[Password Reset] Error:", error);
    return NextResponse.json(
      { error: "Unable to process password reset" },
      { status: 500 }
    );
  }
}
