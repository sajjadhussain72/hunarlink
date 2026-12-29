import { eq, and } from 'drizzle-orm'
import { db } from '@/lib/db'
import { user, serviceCategory, serviceRequest, emailNotificationLog } from '@/lib/db/schema'

const RESEND_API_KEY = process.env.RESEND_API_KEY?.trim()
const RESEND_FROM_EMAIL = process.env.RESEND_FROM_EMAIL?.trim()

export type EmailEventType = 
  | 'REQUEST_RECEIVED'
  | 'REQUEST_APPROVED'
  | 'PROFESSIONAL_ASSIGNED'
  | 'WORK_IN_PROGRESS'
  | 'WORK_COMPLETED'
  | 'REQUEST_CANCELLED'

interface EmailData {
  customerId: string
  serviceRequestId: string
  customerName: string
  customerEmail: string
  requestTitle: string
  categoryName: string
  location: string
  status: string
}

interface SendEmailResult {
  success: boolean
  error?: string
  resendId?: string
}

function getBaseUrl(): string {
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`
  }
  if (process.env.BETTER_AUTH_URL) {
    return process.env.BETTER_AUTH_URL
  }
  return 'http://localhost:3000'
}

function getEmailTemplate(eventType: EmailEventType, data: EmailData): string {
  const baseUrl = getBaseUrl()
  const requestUrl = `${baseUrl}/dashboard/requests/${data.serviceRequestId}`
  
  const headerColor = '#153443'
  const accentColor = '#f5b841'
  const textColor = '#333333'
  const lightBg = '#f5f8f6'

  const titles: Record<EmailEventType, string> = {
    REQUEST_RECEIVED: 'Service Request Received',
    REQUEST_APPROVED: 'Service Request Approved',
    PROFESSIONAL_ASSIGNED: 'Professional Assigned',
    WORK_IN_PROGRESS: 'Work In Progress',
    WORK_COMPLETED: 'Work Completed',
    REQUEST_CANCELLED: 'Request Cancelled',
  }

  const messages: Record<EmailEventType, string> = {
    REQUEST_RECEIVED: `Thank you for your service request. Our team has received your request for <strong>${data.categoryName}</strong> and will review it shortly.`,
    REQUEST_APPROVED: `Great news! Your service request for <strong>${data.categoryName}</strong> has been approved and we are now assigning a professional.`,
    PROFESSIONAL_ASSIGNED: `A verified professional has been assigned to your <strong>${data.categoryName}</strong> request. They will contact you shortly to confirm the details.`,
    WORK_IN_PROGRESS: `Your professional has started working on your <strong>${data.categoryName}</strong> service. The work is now in progress.`,
    WORK_COMPLETED: `Excellent news! Your <strong>${data.categoryName}</strong> service has been completed. Please review the work and let us know if you have any feedback.`,
    REQUEST_CANCELLED: `Your service request for <strong>${data.categoryName}</strong> has been cancelled. If you did not request this cancellation, please contact our support team.`,
  }

  const statusColors: Record<EmailEventType, string> = {
    REQUEST_RECEIVED: '#2f765b',
    REQUEST_APPROVED: '#2f765b',
    PROFESSIONAL_ASSIGNED: '#c47b13',
    WORK_IN_PROGRESS: '#d98d2b',
    WORK_COMPLETED: '#2f765b',
    REQUEST_CANCELLED: '#c84b4b',
  }

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${titles[eventType]} - HunarLink</title>
</head>
<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: ${lightBg};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: ${lightBg};">
    <tr>
      <td align="center" style="padding: 40px 20px;">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); overflow: hidden;">
          <!-- Header -->
          <tr>
            <td style="background-color: ${headerColor}; padding: 30px 40px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: bold;">
                Hunar<span style="color: ${accentColor};">Link</span>
              </h1>
            </td>
          </tr>
          
          <!-- Status Badge -->
          <tr>
            <td style="padding: 30px 40px 20px;">
              <table role="presentation" cellpadding="0" cellspacing="0" style="width: 100%;">
                <tr>
                  <td style="background-color: ${statusColors[eventType]}; color: #ffffff; padding: 12px 20px; border-radius: 6px; text-align: center; font-weight: bold; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">
                    ${titles[eventType]}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding: 20px 40px;">
              <p style="margin: 0 0 20px; color: ${textColor}; font-size: 16px; line-height: 1.6;">
                Dear ${data.customerName},
              </p>
              <p style="margin: 0 0 20px; color: ${textColor}; font-size: 16px; line-height: 1.6;">
                ${messages[eventType]}
              </p>
              
              <!-- Request Details -->
              <table role="presentation" cellpadding="0" cellspacing="0" style="width: 100%; background-color: ${lightBg}; border-radius: 8px; margin: 25px 0;">
                <tr>
                  <td style="padding: 20px;">
                    <p style="margin: 0 0 10px; color: ${textColor}; font-size: 14px; font-weight: bold;">Request Details</p>
                    <p style="margin: 5px 0; color: ${textColor}; font-size: 14px;">
                      <strong>Service:</strong> ${data.categoryName}
                    </p>
                    <p style="margin: 5px 0; color: ${textColor}; font-size: 14px;">
                      <strong>Title:</strong> ${data.requestTitle}
                    </p>
                    <p style="margin: 5px 0; color: ${textColor}; font-size: 14px;">
                      <strong>Location:</strong> ${data.location}
                    </p>
                    <p style="margin: 5px 0; color: ${textColor}; font-size: 14px;">
                      <strong>Status:</strong> ${data.status}
                    </p>
                  </td>
                </tr>
              </table>

              <p style="margin: 20px 0; color: ${textColor}; font-size: 16px; line-height: 1.6;">
                You can view the full details and track progress of your request by clicking the button below.
              </p>
            </td>
          </tr>

          <!-- CTA Button -->
          <tr>
            <td style="padding: 0 40px 30px;">
              <table role="presentation" cellpadding="0" cellspacing="0" style="width: 100%;">
                <tr>
                  <td align="center">
                    <a href="${requestUrl}" style="display: inline-block; background-color: ${headerColor}; color: #ffffff; padding: 14px 32px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">
                      View Request Details
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: ${headerColor}; padding: 30px 40px; text-align: center;">
              <p style="margin: 0 0 10px; color: #ffffff; font-size: 14px;">
                Professional services, managed by HunarLink
              </p>
              <p style="margin: 0; color: #ffffff80; font-size: 12px;">
                If you have any questions, please contact our support team.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `
}

async function hasEmailBeenSent(
  serviceRequestId: string,
  eventType: EmailEventType
): Promise<boolean> {
  const [log] = await db
    .select()
    .from(emailNotificationLog)
    .where(
      and(
        eq(emailNotificationLog.serviceRequestId, serviceRequestId),
        eq(emailNotificationLog.eventType, eventType),
        eq(emailNotificationLog.status, 'SENT')
      )
    )
    .limit(1)
  
  return !!log
}

async function logEmailAttempt(
  serviceRequestId: string,
  customerId: string,
  eventType: EmailEventType,
  toEmail: string,
  subject: string,
  status: 'PENDING' | 'SENT' | 'FAILED',
  errorMessage?: string,
  resendId?: string
): Promise<void> {
  await db.insert(emailNotificationLog).values({
    serviceRequestId,
    recipientId: customerId,
    recipientType: 'CUSTOMER',
    eventType,
    status,
    toEmail,
    subject,
    errorMessage,
    resendId,
    sentAt: status === 'SENT' ? new Date() : null,
  })
}

async function sendEmailViaResend(
  toEmail: string,
  subject: string,
  html: string
): Promise<SendEmailResult> {
  if (!RESEND_API_KEY || !RESEND_FROM_EMAIL) {
    return {
      success: false,
      error: 'Email service not configured. Missing RESEND_API_KEY or RESEND_FROM_EMAIL.',
    }
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: RESEND_FROM_EMAIL,
        to: [toEmail],
        subject,
        html,
      }),
      signal: AbortSignal.timeout(10000),
    })

    if (!response.ok) {
      const errorText = await response.text().catch(() => 'Unknown error')
      return {
        success: false,
        error: `Resend API error: ${response.status} - ${errorText}`,
      }
    }

    const data = await response.json()
    return {
      success: true,
      resendId: data.id,
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export async function sendCustomerEmailNotification(
  eventType: EmailEventType,
  serviceRequestId: string
): Promise<void> {
  // Check if email has already been sent for this event
  const alreadySent = await hasEmailBeenSent(serviceRequestId, eventType)
  if (alreadySent) {
    return
  }

  // Fetch service request details with customer and category info
  const [request] = await db
    .select({
      request: serviceRequest,
      customer: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
      category: {
        name: serviceCategory.name,
      },
    })
    .from(serviceRequest)
    .innerJoin(user, eq(user.id, serviceRequest.customerId))
    .innerJoin(serviceCategory, eq(serviceCategory.id, serviceRequest.categoryId))
    .where(eq(serviceRequest.id, serviceRequestId))
    .limit(1)

  if (!request) {
    console.error(`Service request ${serviceRequestId} not found for email notification`)
    return
  }

  const emailData: EmailData = {
    customerId: request.customer.id,
    serviceRequestId,
    customerName: request.customer.name,
    customerEmail: request.customer.email,
    requestTitle: request.request.title,
    categoryName: request.category.name,
    location: request.request.address,
    status: request.request.status,
  }

  const subject = `HunarLink - ${eventType.replace(/_/g, ' ')}: ${request.request.title}`
  const html = getEmailTemplate(eventType, emailData)

  // Log pending attempt
  await logEmailAttempt(
    serviceRequestId,
    emailData.customerId,
    eventType,
    emailData.customerEmail,
    subject,
    'PENDING'
  )

  // Send email
  const result = await sendEmailViaResend(emailData.customerEmail, subject, html)

  // Update log with result
  if (result.success) {
    await logEmailAttempt(
      serviceRequestId,
      emailData.customerId,
      eventType,
      emailData.customerEmail,
      subject,
      'SENT',
      undefined,
      result.resendId
    )
  } else {
    await logEmailAttempt(
      serviceRequestId,
      emailData.customerId,
      eventType,
      emailData.customerEmail,
      subject,
      'FAILED',
      result.error
    )
    console.error(`Failed to send email notification: ${result.error}`)
  }
}

export function isEmailConfigured(): boolean {
  return !!(RESEND_API_KEY && RESEND_FROM_EMAIL)
}
