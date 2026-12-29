import { createHash, randomBytes } from "node:crypto";
import { eq, and, ilike, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { user, customerPasswordReset } from "@/lib/db/schema";

const hash = (value: string) =>
  createHash("sha256").update(value).digest("hex");
const baseUrl = () =>
  process.env.BETTER_AUTH_URL
    ? process.env.BETTER_AUTH_URL
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : (process.env.V0_RUNTIME_URL ?? "http://localhost:3000");

export async function POST(request: Request) {
  const generic = {
    message:
      "If an account exists with this email, a password reset link has been sent.",
  };
  try {
    const body = (await request.json()) as { email?: string };
    const email = body.email?.trim().toLowerCase();
    if (!email || !email.includes("@")) {
      console.log("[Password Reset] Invalid email format:", email);
      return NextResponse.json(generic);
    }
    
    const [account] = await db
      .select({ id: user.id, name: user.name })
      .from(user)
      .where(
        and(
          ilike(user.email, email),
          sql`upper(${user.role}) = 'CUSTOMER'`,
        ),
      )
      .limit(1);
    
    if (!account) {
      console.log("[Password Reset] No customer account found for email:", email);
      return NextResponse.json(generic);
    }
    
    console.log("[Password Reset] Customer account found:", account.id);
    
    const rawToken = randomBytes(32).toString("base64url");
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
    
    await db
      .delete(customerPasswordReset)
      .where(eq(customerPasswordReset.userId, account.id));
    await db
      .insert(customerPasswordReset)
      .values({ userId: account.id, tokenHash: hash(rawToken), expiresAt });
    
    const resetUrl = `${baseUrl()}/customer/reset-password?token=${encodeURIComponent(rawToken)}`;
    console.log("[Password Reset] Reset URL generated for account:", account.id);
    
    const apiKey = process.env.RESEND_API_KEY?.trim();
    const sender = process.env.RESEND_FROM_EMAIL?.trim();
    
    if (!apiKey || !sender) {
      console.error("[Password Reset] Missing environment variables:", {
        hasApiKey: !!apiKey,
        hasSender: !!sender,
      });
      return NextResponse.json(
        {
          error:
            "Password recovery email is not configured. Set RESEND_API_KEY and RESEND_FROM_EMAIL in the server environment.",
        },
        { status: 503 },
      );
    }
    
    console.log("[Password Reset] Sending email via Resend to:", email);
    
    const response = await fetch(
      process.env.RESEND_API_URL ?? "https://api.resend.com/emails",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: sender,
          to: [email],
          subject: "Reset Your HunarLink Password",
          html: `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reset Your HunarLink Password</title>
</head>
<body style="margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;background-color:#F5F9FC;">
  <div style="max-width:600px;margin:40px auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 6px rgba(0,0,0,0.05);">
    <!-- Header -->
    <div style="background:linear-gradient(135deg,#172B4D 0%,#455575 100%);padding:40px 40px 30px;text-align:center;">
      <div style="display:inline-flex;align-items:center;justify-content:center;width:56px;height:56px;background:#55B7DC;border-radius:12px;margin-bottom:16px;">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" fill="white"/>
        </svg>
      </div>
      <h1 style="color:#ffffff;margin:0;font-size:28px;font-weight:700;">HunarLink</h1>
    </div>
    
    <!-- Content -->
    <div style="padding:40px 40px 30px;">
      <h2 style="color:#172B4D;margin:0 0 16px;font-size:24px;font-weight:600;">Reset Your Password</h2>
      <p style="color:#64748B;margin:0 0 24px;line-height:1.6;font-size:16px;">
        Hi ${account.name || "there"},
      </p>
      <p style="color:#64748B;margin:0 0 24px;line-height:1.6;font-size:16px;">
        We received a request to reset the password for your HunarLink account. Click the button below to set a new password.
      </p>
      
      <!-- CTA Button -->
      <div style="text-align:center;margin:32px 0;">
        <a href="${resetUrl}" style="display:inline-block;background:#55B7DC;color:#ffffff;padding:16px 32px;border-radius:8px;text-decoration:none;font-weight:600;font-size:16px;">
          Reset Password
        </a>
      </div>
      
      <p style="color:#64748B;margin:0 0 12px;line-height:1.6;font-size:14px;">
        Or copy and paste this link into your browser:
      </p>
      <p style="color:#55B7DC;margin:0 0 24px;line-height:1.6;font-size:13px;word-break:break-all;">
        ${resetUrl}
      </p>
      
      <div style="background:#F5F9FC;border-left:4px solid:#55B7DC;padding:16px;margin:24px 0;border-radius:0 8px 8px 0;">
        <p style="color:#172B4D;margin:0;font-size:14px;line-height:1.5;">
          <strong>Important:</strong> This link expires in 15 minutes and can only be used once.
        </p>
      </div>
      
      <p style="color:#64748B;margin:0 0 8px;line-height:1.6;font-size:14px;">
        If you did not request this password reset, you can safely ignore this email. Your account remains secure.
      </p>
    </div>
    
    <!-- Footer -->
    <div style="background:#F5F9FC;padding:20px 40px;text-align:center;border-top:1px solid #DCE6EF;">
      <p style="color:#64748B;margin:0 0 8px;font-size:13px;">
        © 2024 HunarLink. All rights reserved.
      </p>
      <p style="color:#64748B;margin:0;font-size:12px;">
        Connecting skilled professionals with customers across Gilgit-Baltistan.
      </p>
    </div>
  </div>
</body>
</html>`,
        }),
        signal: AbortSignal.timeout(10000),
      },
    );
    
    const responseData = await response.json();
    
    if (!response.ok) {
      console.error("[Password Reset] Resend API error:", {
        status: response.status,
        response: responseData,
      });
      return NextResponse.json(
        {
          error:
            "The reset email could not be delivered. Please try again later.",
        },
        { status: 502 },
      );
    }
    
    console.log("[Password Reset] Email sent successfully via Resend:", responseData);
    return NextResponse.json(generic);
  } catch (error) {
    console.error("[Password Reset] Unexpected error:", error);
    return NextResponse.json(
      { error: "Unable to process password recovery right now." },
      { status: 500 },
    );
  }
}
