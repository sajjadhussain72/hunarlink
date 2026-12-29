import { eq, and } from 'drizzle-orm'
import { db } from '@/lib/db'
import { emailNotificationLog } from '@/lib/db/schema'

const RESEND_API_KEY = process.env.RESEND_API_KEY?.trim()
const RESEND_FROM_EMAIL = process.env.RESEND_FROM_EMAIL?.trim()

export type RecipientType = 'CUSTOMER' | 'PROFESSIONAL'

export type CustomerEmailEventType = 
  | 'REQUEST_RECEIVED'
  | 'REQUEST_APPROVED'
  | 'PROFESSIONAL_ASSIGNED'
  | 'WORK_IN_PROGRESS'
  | 'WORK_COMPLETED'
  | 'REQUEST_CANCELLED'

export type ProfessionalEmailEventType = 
  | 'REGISTRATION_RECEIVED'
  | 'ACCOUNT_APPROVED'
  | 'ACCOUNT_REJECTED'
  | 'WORK_ASSIGNED'
  | 'WORK_ASSIGNMENT_UPDATED'
  | 'WORK_CANCELLED'
  | 'PROFILE_UPDATE_REQUIRED'
  | 'ACCOUNT_SUSPENDED'
  | 'PROFILE_UPDATE_SUBMITTED'
  | 'PROFILE_UPDATE_APPROVED'
  | 'PROFILE_UPDATE_REJECTED'
  | 'PROFILE_UPDATE_NEEDS_CHANGES'
  | 'PORTFOLIO_SUBMITTED'
  | 'PORTFOLIO_APPROVED'
  | 'PORTFOLIO_REJECTED'

export type EmailEventType = CustomerEmailEventType | ProfessionalEmailEventType

interface EmailData {
  recipientId: string
  recipientType: RecipientType
  recipientName: string
  recipientEmail: string
  serviceRequestId?: string
  requestTitle?: string
  categoryName?: string
  location?: string
  status?: string
  rejectionReason?: string
  profession?: string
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

function getCustomerEmailTemplate(eventType: CustomerEmailEventType, data: EmailData): string {
  const baseUrl = getBaseUrl()
  const requestUrl = `${baseUrl}/dashboard/requests/${data.serviceRequestId}`
  
  const headerColor = '#153443'
  const accentColor = '#f5b841'
  const textColor = '#333333'
  const lightBg = '#f5f8f6'

  const titles: Record<CustomerEmailEventType, string> = {
    REQUEST_RECEIVED: 'Service Request Received',
    REQUEST_APPROVED: 'Service Request Approved',
    PROFESSIONAL_ASSIGNED: 'Professional Assigned',
    WORK_IN_PROGRESS: 'Work In Progress',
    WORK_COMPLETED: 'Work Completed',
    REQUEST_CANCELLED: 'Request Cancelled',
  }

  const messages: Record<CustomerEmailEventType, string> = {
    REQUEST_RECEIVED: `Thank you for your service request. Our team has received your request for <strong>${data.categoryName}</strong> and will review it shortly.`,
    REQUEST_APPROVED: `Great news! Your service request for <strong>${data.categoryName}</strong> has been approved and we are now assigning a professional.`,
    PROFESSIONAL_ASSIGNED: `A verified professional has been assigned to your <strong>${data.categoryName}</strong> request. They will contact you shortly to confirm the details.`,
    WORK_IN_PROGRESS: `Your professional has started working on your <strong>${data.categoryName}</strong> service. The work is now in progress.`,
    WORK_COMPLETED: `Excellent news! Your <strong>${data.categoryName}</strong> service has been completed. Please review the work and let us know if you have any feedback.`,
    REQUEST_CANCELLED: `Your service request for <strong>${data.categoryName}</strong> has been cancelled. If you did not request this cancellation, please contact our support team.`,
  }

  const statusColors: Record<CustomerEmailEventType, string> = {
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
          <tr>
            <td style="background-color: ${headerColor}; padding: 30px 40px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: bold;">
                Hunar<span style="color: ${accentColor};">Link</span>
              </h1>
            </td>
          </tr>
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
          <tr>
            <td style="padding: 20px 40px;">
              <p style="margin: 0 0 20px; color: ${textColor}; font-size: 16px; line-height: 1.6;">
                Dear ${data.recipientName},
              </p>
              <p style="margin: 0 0 20px; color: ${textColor}; font-size: 16px; line-height: 1.6;">
                ${messages[eventType]}
              </p>
              ${data.serviceRequestId ? `
              <table role="presentation" cellpadding="0" cellspacing="0" style="width: 100%; background-color: ${lightBg}; border-radius: 8px; margin: 25px 0;">
                <tr>
                  <td style="padding: 20px;">
                    <p style="margin: 0 0 10px; color: ${textColor}; font-size: 14px; font-weight: bold;">Request Details</p>
                    <p style="margin: 5px 0; color: ${textColor}; font-size: 14px;">
                      <strong>Service:</strong> ${data.categoryName || 'N/A'}
                    </p>
                    <p style="margin: 5px 0; color: ${textColor}; font-size: 14px;">
                      <strong>Title:</strong> ${data.requestTitle || 'N/A'}
                    </p>
                    <p style="margin: 5px 0; color: ${textColor}; font-size: 14px;">
                      <strong>Location:</strong> ${data.location || 'N/A'}
                    </p>
                    <p style="margin: 5px 0; color: ${textColor}; font-size: 14px;">
                      <strong>Status:</strong> ${data.status || 'N/A'}
                    </p>
                  </td>
                </tr>
              </table>
              <p style="margin: 20px 0; color: ${textColor}; font-size: 16px; line-height: 1.6;">
                You can view the full details and track progress of your request by clicking the button below.
              </p>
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
              ` : ''}
            </td>
          </tr>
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

function getProfessionalEmailTemplate(eventType: ProfessionalEmailEventType, data: EmailData): string {
  const baseUrl = getBaseUrl()
  const dashboardUrl = `${baseUrl}/professional/dashboard`
  
  const headerColor = '#153443'
  const accentColor = '#f5b841'
  const textColor = '#333333'
  const lightBg = '#f5f8f6'

  const titles: Record<ProfessionalEmailEventType, string> = {
    REGISTRATION_RECEIVED: 'Registration Received',
    ACCOUNT_APPROVED: 'Account Approved',
    ACCOUNT_REJECTED: 'Account Rejected',
    WORK_ASSIGNED: 'New Work Assignment',
    WORK_ASSIGNMENT_UPDATED: 'Assignment Updated',
    WORK_CANCELLED: 'Assignment Cancelled',
    PROFILE_UPDATE_REQUIRED: 'Profile Update Required',
    ACCOUNT_SUSPENDED: 'Account Suspended',
    PROFILE_UPDATE_SUBMITTED: 'Profile Update Submitted',
    PROFILE_UPDATE_APPROVED: 'Profile Update Approved',
    PROFILE_UPDATE_REJECTED: 'Profile Update Rejected',
    PROFILE_UPDATE_NEEDS_CHANGES: 'Profile Update Needs Changes',
    PORTFOLIO_SUBMITTED: 'Portfolio Project Submitted',
    PORTFOLIO_APPROVED: 'Portfolio Project Approved',
    PORTFOLIO_REJECTED: 'Portfolio Project Rejected',
  }

  const messages: Record<ProfessionalEmailEventType, string> = {
    REGISTRATION_RECEIVED: `Thank you for registering as a HunarLink professional. Your application for <strong>${data.profession || 'your selected profession'}</strong> has been received and is under review.`,
    ACCOUNT_APPROVED: `Congratulations! Your professional account has been approved. You can now receive service assignments and start working with customers.`,
    ACCOUNT_REJECTED: `We regret to inform you that your professional application was not approved. ${data.rejectionReason ? `<strong>Reason:</strong> ${data.rejectionReason}` : 'Please contact our support team for more information.'}`,
    WORK_ASSIGNED: `You have been assigned a new service request for <strong>${data.categoryName}</strong>. Please review the details and accept the assignment.`,
    WORK_ASSIGNMENT_UPDATED: `Your service assignment has been updated. Please check your dashboard for the latest details.`,
    WORK_CANCELLED: `Your service assignment has been cancelled by the customer or admin. Please check your dashboard for more information.`,
    PROFILE_UPDATE_REQUIRED: `Our team has requested updates to your professional profile. Please log in to your dashboard to make the necessary corrections.`,
    ACCOUNT_SUSPENDED: `Your professional account has been suspended. ${data.rejectionReason ? `<strong>Reason:</strong> ${data.rejectionReason}` : 'Please contact our support team for more information.'}`,
    PROFILE_UPDATE_SUBMITTED: `Your profile update has been submitted for review. Our team will review your changes and notify you once a decision has been made.`,
    PROFILE_UPDATE_APPROVED: `Great news! Your profile update has been approved and is now live on your public profile.`,
    PROFILE_UPDATE_REJECTED: `Your profile update was not approved. ${data.rejectionReason ? `<strong>Reason:</strong> ${data.rejectionReason}` : 'Please review your changes and resubmit.'}`,
    PROFILE_UPDATE_NEEDS_CHANGES: `Our team has requested additional information or changes to your profile update. ${data.rejectionReason ? `<strong>Request:</strong> ${data.rejectionReason}` : 'Please log in to your dashboard to review the details.'}`,
    PORTFOLIO_SUBMITTED: `Your portfolio project has been submitted for review. Our team will verify the project and notify you once a decision has been made.`,
    PORTFOLIO_APPROVED: `Great news! Your portfolio project has been approved and is now visible on your public profile.`,
    PORTFOLIO_REJECTED: `Your portfolio project was not approved. ${data.rejectionReason ? `<strong>Reason:</strong> ${data.rejectionReason}` : 'Please review the project details and resubmit.'}`,
  }

  const statusColors: Record<ProfessionalEmailEventType, string> = {
    REGISTRATION_RECEIVED: '#2f765b',
    ACCOUNT_APPROVED: '#2f765b',
    ACCOUNT_REJECTED: '#c84b4b',
    WORK_ASSIGNED: '#c47b13',
    WORK_ASSIGNMENT_UPDATED: '#d98d2b',
    WORK_CANCELLED: '#c84b4b',
    PROFILE_UPDATE_REQUIRED: '#c47b13',
    ACCOUNT_SUSPENDED: '#c84b4b',
    PROFILE_UPDATE_SUBMITTED: '#c47b13',
    PROFILE_UPDATE_APPROVED: '#2f765b',
    PROFILE_UPDATE_REJECTED: '#c84b4b',
    PROFILE_UPDATE_NEEDS_CHANGES: '#c47b13',
    PORTFOLIO_SUBMITTED: '#c47b13',
    PORTFOLIO_APPROVED: '#2f765b',
    PORTFOLIO_REJECTED: '#c84b4b',
  }

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${titles[eventType]} - HunarLink Professional</title>
</head>
<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: ${lightBg};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: ${lightBg};">
    <tr>
      <td align="center" style="padding: 40px 20px;">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); overflow: hidden;">
          <tr>
            <td style="background-color: ${headerColor}; padding: 30px 40px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: bold;">
                Hunar<span style="color: ${accentColor};">Link</span> Professional
              </h1>
            </td>
          </tr>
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
          <tr>
            <td style="padding: 20px 40px;">
              <p style="margin: 0 0 20px; color: ${textColor}; font-size: 16px; line-height: 1.6;">
                Dear ${data.recipientName},
              </p>
              <p style="margin: 0 0 20px; color: ${textColor}; font-size: 16px; line-height: 1.6;">
                ${messages[eventType]}
              </p>
              ${data.serviceRequestId ? `
              <table role="presentation" cellpadding="0" cellspacing="0" style="width: 100%; background-color: ${lightBg}; border-radius: 8px; margin: 25px 0;">
                <tr>
                  <td style="padding: 20px;">
                    <p style="margin: 0 0 10px; color: ${textColor}; font-size: 14px; font-weight: bold;">Assignment Details</p>
                    <p style="margin: 5px 0; color: ${textColor}; font-size: 14px;">
                      <strong>Service:</strong> ${data.categoryName || 'N/A'}
                    </p>
                    <p style="margin: 5px 0; color: ${textColor}; font-size: 14px;">
                      <strong>Title:</strong> ${data.requestTitle || 'N/A'}
                    </p>
                    <p style="margin: 5px 0; color: ${textColor}; font-size: 14px;">
                      <strong>Location:</strong> ${data.location || 'N/A'}
                    </p>
                    <p style="margin: 5px 0; color: ${textColor}; font-size: 14px;">
                      <strong>Status:</strong> ${data.status || 'N/A'}
                    </p>
                  </td>
                </tr>
              </table>
              ` : ''}
              <p style="margin: 20px 0; color: ${textColor}; font-size: 16px; line-height: 1.6;">
                Please log in to your professional dashboard to manage your assignments and profile.
              </p>
              <tr>
                <td style="padding: 0 40px 30px;">
                  <table role="presentation" cellpadding="0" cellspacing="0" style="width: 100%;">
                    <tr>
                      <td align="center">
                        <a href="${dashboardUrl}" style="display: inline-block; background-color: ${headerColor}; color: #ffffff; padding: 14px 32px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">
                          Go to Dashboard
                        </a>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </td>
          </tr>
          <tr>
            <td style="background-color: ${headerColor}; padding: 30px 40px; text-align: center;">
              <p style="margin: 0 0 10px; color: #ffffff; font-size: 14px;">
                HunarLink Professional Network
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
  recipientId: string,
  recipientType: RecipientType,
  eventType: EmailEventType,
  serviceRequestId?: string
): Promise<boolean> {
  const conditions = [
    eq(emailNotificationLog.recipientId, recipientId),
    eq(emailNotificationLog.recipientType, recipientType),
    eq(emailNotificationLog.eventType, eventType),
    eq(emailNotificationLog.status, 'SENT')
  ]

  if (serviceRequestId) {
    conditions.push(eq(emailNotificationLog.serviceRequestId, serviceRequestId))
  }

  const [log] = await db
    .select()
    .from(emailNotificationLog)
    .where(and(...conditions))
    .limit(1)
  
  return !!log
}

async function logEmailAttempt(
  recipientId: string,
  recipientType: RecipientType,
  eventType: EmailEventType,
  toEmail: string,
  subject: string,
  status: 'PENDING' | 'SENT' | 'FAILED',
  serviceRequestId?: string,
  errorMessage?: string,
  resendId?: string
): Promise<void> {
  await db.insert(emailNotificationLog).values({
    serviceRequestId,
    recipientId,
    recipientType,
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

export async function sendEmailNotification(
  eventType: EmailEventType,
  data: EmailData
): Promise<void> {
  // Check if email has already been sent for this event
  const alreadySent = await hasEmailBeenSent(
    data.recipientId,
    data.recipientType,
    eventType,
    data.serviceRequestId
  )
  if (alreadySent) {
    return
  }

  // Generate email template based on recipient type
  let html: string
  if (data.recipientType === 'CUSTOMER') {
    html = getCustomerEmailTemplate(eventType as CustomerEmailEventType, data)
  } else {
    html = getProfessionalEmailTemplate(eventType as ProfessionalEmailEventType, data)
  }

  const subject = `HunarLink - ${eventType.replace(/_/g, ' ')}${data.requestTitle ? `: ${data.requestTitle}` : ''}`

  // Log pending attempt
  await logEmailAttempt(
    data.recipientId,
    data.recipientType,
    eventType,
    data.recipientEmail,
    subject,
    'PENDING',
    data.serviceRequestId
  )

  // Send email
  const result = await sendEmailViaResend(data.recipientEmail, subject, html)

  // Update log with result
  if (result.success) {
    await logEmailAttempt(
      data.recipientId,
      data.recipientType,
      eventType,
      data.recipientEmail,
      subject,
      'SENT',
      data.serviceRequestId,
      undefined,
      result.resendId
    )
  } else {
    await logEmailAttempt(
      data.recipientId,
      data.recipientType,
      eventType,
      data.recipientEmail,
      subject,
      'FAILED',
      data.serviceRequestId,
      result.error
    )
    console.error(`Failed to send email notification: ${result.error}`)
  }
}

export function isEmailConfigured(): boolean {
  return !!(RESEND_API_KEY && RESEND_FROM_EMAIL)
}
