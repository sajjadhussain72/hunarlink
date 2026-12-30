import { boolean, date, index, integer, pgTable, primaryKey, text, timestamp, unique, uuid } from 'drizzle-orm/pg-core'

export const user = pgTable('user', { 
  id: text('id').primaryKey(), 
  name: text('name').notNull(), 
  email: text('email').notNull().unique(), 
  emailVerified: boolean('emailVerified').notNull().default(false), 
  image: text('image'), 
  createdAt: timestamp('createdAt').notNull().defaultNow(), 
  updatedAt: timestamp('updatedAt').notNull().defaultNow(), 
  phone: text('phone').unique(), 
  role: text('role').notNull().default('CUSTOMER'), 
  status: text('status').notNull().default('ACTIVE'),
}, (table) => ({
  roleIdx: index('user_role_idx').on(table.role),
  statusIdx: index('user_status_idx').on(table.status),
}))

export const session = pgTable('session', { 
  id: text('id').primaryKey(), 
  expiresAt: timestamp('expiresAt').notNull(), 
  token: text('token').notNull().unique(), 
  createdAt: timestamp('createdAt').notNull().defaultNow(), 
  updatedAt: timestamp('updatedAt').notNull().defaultNow(), 
  ipAddress: text('ipAddress'), 
  userAgent: text('userAgent'), 
  userId: text('userId').notNull() 
})

export const account = pgTable('account', { 
  id: text('id').primaryKey(), 
  accountId: text('accountId').notNull(), 
  providerId: text('providerId').notNull(), 
  userId: text('userId').notNull(), 
  accessToken: text('accessToken'), 
  refreshToken: text('refreshToken'), 
  idToken: text('idToken'), 
  accessTokenExpiresAt: timestamp('accessTokenExpiresAt'), 
  refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt'), 
  scope: text('scope'), 
  password: text('password'), 
  createdAt: timestamp('createdAt').notNull().defaultNow(), 
  updatedAt: timestamp('updatedAt').notNull().defaultNow() 
})

export const verification = pgTable('verification', { 
  id: text('id').primaryKey(), 
  identifier: text('identifier').notNull(), 
  value: text('value').notNull(), 
  expiresAt: timestamp('expiresAt').notNull(), 
  createdAt: timestamp('createdAt').notNull().defaultNow(), 
  updatedAt: timestamp('updatedAt').notNull().defaultNow() 
})

export const serviceCategory = pgTable('service_category', { 
  id: uuid('id').defaultRandom().primaryKey(), 
  name: text('name').notNull(), 
  slug: text('slug').notNull().unique(), 
  description: text('description'), 
  icon: text('icon'), 
  active: boolean('active').notNull().default(true), 
  createdAt: timestamp('createdAt').notNull().defaultNow() 
})

export const district = pgTable('district', { 
  id: uuid('id').defaultRandom().primaryKey(), 
  name: text('name').notNull(), 
  slug: text('slug').notNull().unique(), 
  active: boolean('active').notNull().default(true) 
})

export const cityTown = pgTable('city_town', { 
  id: uuid('id').defaultRandom().primaryKey(), 
  districtId: uuid('districtId').notNull(), 
  name: text('name').notNull(), 
  slug: text('slug').notNull(), 
  active: boolean('active').notNull().default(true) 
}, (t) => [unique().on(t.districtId, t.slug)])

export const area = pgTable('area', { 
  id: uuid('id').defaultRandom().primaryKey(), 
  cityTownId: uuid('cityTownId').notNull(), 
  name: text('name').notNull(), 
  slug: text('slug').notNull(), 
  active: boolean('active').notNull().default(true) 
}, (t) => [unique().on(t.cityTownId, t.slug)])

export const workerProfile = pgTable('worker_profile', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('userId').notNull().unique(),
  profession: text('profession').notNull(),
  bio: text('bio'),
  skills: text('skills'),
  experienceYears: integer('experienceYears').notNull().default(0),
  hourlyRate: integer('hourlyRate'),
  minimumCharge: integer('minimumCharge'),
  availabilityStatus: text('availabilityStatus').notNull().default('OFFLINE'),
  verificationStatus: text('verificationStatus').notNull().default('PENDING'),
  verifiedAt: timestamp('verifiedAt'),
  approvedBy: text('approvedBy'),
  approvedAt: timestamp('approvedAt'),
  rejectionReason: text('rejectionReason'),
  nextAvailableDate: timestamp('next_available_date'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow()
})

export const workerService = pgTable('worker_service', { 
  id: uuid('id').defaultRandom().primaryKey(), 
  workerId: uuid('workerId').notNull(), 
  serviceCategoryId: uuid('serviceCategoryId').notNull(), 
  description: text('description'), 
  startingPrice: integer('startingPrice') 
}, (t) => [unique().on(t.workerId, t.serviceCategoryId)])

export const workerServiceArea = pgTable('worker_service_area', { 
  workerId: uuid('workerId').notNull(), 
  areaId: uuid('areaId').notNull() 
}, (t) => [primaryKey({ columns: [t.workerId, t.areaId] })])

export const notification = pgTable('notification', { 
  id: uuid('id').defaultRandom().primaryKey(), 
  userId: text('userId').notNull(), 
  type: text('type').notNull(), 
  title: text('title').notNull(), 
  message: text('message').notNull(), 
  read: boolean('read').notNull().default(false), 
  createdAt: timestamp('createdAt').notNull().defaultNow() 
})

export const jobRequest = pgTable('job_request', {
  id: uuid('id').defaultRandom().primaryKey(),
  customerId: text('customerId').notNull(),
  categoryId: uuid('categoryId'),
  title: text('title').notNull(),
  description: text('description').notNull(),
  requiredSkills: text('requiredSkills'),
  location: text('location').notNull(),
  districtId: uuid('districtId'),
  cityTownId: uuid('cityTownId'),
  areaId: uuid('areaId'),
  budgetType: text('budgetType'),
  budgetMin: integer('budgetMin'),
  budgetMax: integer('budgetMax'),
  pricingType: text('pricingType'),
  professionalsRequired: integer('professionalsRequired').default(1),
  experienceRequired: text('experienceRequired'),
  preferredStartDate: date('preferredStartDate'),
  expectedCompletionDate: date('expectedCompletionDate'),
  additionalInstructions: text('additionalInstructions'),
  images: text('images'),
  status: text('status').notNull().default('OPEN'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow()
})

export const quote = pgTable('quote', { 
  id: uuid('id').defaultRandom().primaryKey(), 
  jobRequestId: uuid('jobRequestId').notNull(), 
  workerId: text('workerId').notNull(), 
  price: integer('price').notNull(), 
  estimatedDuration: text('estimatedDuration'), 
  message: text('message'), 
  status: text('status').notNull().default('PENDING'), 
  createdAt: timestamp('createdAt').notNull().defaultNow(), 
  updatedAt: timestamp('updatedAt').notNull().defaultNow() 
}, (t) => [unique().on(t.jobRequestId, t.workerId)])

export const booking = pgTable('booking', { 
  id: uuid('id').defaultRandom().primaryKey(), 
  customerId: text('customerId').notNull(), 
  workerId: text('workerId').notNull(), 
  jobRequestId: uuid('jobRequestId').notNull(), 
  quoteId: uuid('quoteId').notNull().unique(), 
  serviceDate: date('serviceDate'), 
  status: text('status').notNull().default('PENDING'), 
  agreedPrice: integer('agreedPrice').notNull(), 
  address: text('address').notNull(), 
  notes: text('notes'), 
  createdAt: timestamp('createdAt').notNull().defaultNow(), 
  updatedAt: timestamp('updatedAt').notNull().defaultNow() 
})

export const favoriteWorker = pgTable('favorite_worker', { 
  id: uuid('id').defaultRandom().primaryKey(), 
  customerId: text('customerId').notNull(), 
  workerId: text('workerId').notNull(), 
  createdAt: timestamp('createdAt').notNull().defaultNow() 
}, (t) => [unique().on(t.customerId, t.workerId)])

export const review = pgTable('review', { 
  id: uuid('id').defaultRandom().primaryKey(), 
  bookingId: uuid('bookingId').notNull().unique(), 
  customerId: text('customerId').notNull(), 
  workerId: text('workerId').notNull(), 
  rating: integer('rating').notNull(), 
  qualityRating: integer('qualityRating'), 
  professionalismRating: integer('professionalismRating'), 
  punctualityRating: integer('punctualityRating'), 
  communicationRating: integer('communicationRating'), 
  comment: text('comment'), 
  createdAt: timestamp('createdAt').notNull().defaultNow() 
})

export const conversation = pgTable('conversation', { 
  id: uuid('id').defaultRandom().primaryKey(), 
  customerId: text('customerId').notNull(), 
  workerId: text('workerId').notNull(), 
  bookingId: uuid('bookingId'), 
  jobRequestId: uuid('jobRequestId'), 
  createdAt: timestamp('createdAt').notNull().defaultNow() 
})

export const message = pgTable('message', { 
  id: uuid('id').defaultRandom().primaryKey(), 
  conversationId: uuid('conversationId').notNull(), 
  senderId: text('senderId').notNull(), 
  message: text('message').notNull(), 
  attachmentUrl: text('attachmentUrl'), 
  readAt: timestamp('readAt'), 
  createdAt: timestamp('createdAt').notNull().defaultNow() 
})

export const adminPasswordReset = pgTable('admin_password_reset', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull(),
  tokenHash: text('token_hash').notNull().unique(),
  expiresAt: timestamp('expires_at').notNull(),
  usedAt: timestamp('used_at'),
  createdAt: timestamp('created_at').notNull().defaultNow()
})

export const customerPasswordReset = pgTable('customer_password_reset', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull(),
  tokenHash: text('token_hash').notNull().unique(),
  expiresAt: timestamp('expires_at').notNull(),
  usedAt: timestamp('used_at'),
  createdAt: timestamp('created_at').notNull().defaultNow()
})

export const report = pgTable('report', { 
  id: uuid('id').defaultRandom().primaryKey(), 
  reporterId: text('reporterId').notNull(), 
  reportedUserId: text('reportedUserId'), 
  workerId: text('workerId'), 
  bookingId: uuid('bookingId'), 
  reason: text('reason').notNull(), 
  description: text('description'), 
  status: text('status').notNull().default('OPEN'), 
  createdAt: timestamp('createdAt').notNull().defaultNow(), 
  updatedAt: timestamp('updatedAt').notNull().defaultNow() 
})

export const profileUpdateRequest = pgTable('profile_update_request', {
  id: uuid('id').defaultRandom().primaryKey(),
  workerProfileId: uuid('worker_profile_id').notNull(),
  userId: text('user_id').notNull(),
  status: text('status').notNull().default('DRAFT'),
  rejectionReason: text('rejection_reason'),
  reviewedBy: text('reviewed_by'),
  reviewedAt: timestamp('reviewed_at'),
  approvedAt: timestamp('approved_at'),
  previousData: text('previous_data'),
  newData: text('new_data'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow()
}, (table) => ({
  workerProfileIdIdx: index('profile_update_request_worker_profile_id_idx').on(table.workerProfileId),
  userIdIdx: index('profile_update_request_user_id_idx').on(table.userId),
  statusIdx: index('profile_update_request_status_idx').on(table.status)
}))

export const professionalPortfolio = pgTable('professional_portfolio', {
  id: uuid('id').defaultRandom().primaryKey(),
  workerProfileId: uuid('worker_profile_id').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  serviceCategory: text('service_category').notNull(),
  completionDate: date('completion_date'),
  clientName: text('client_name'),
  status: text('status').notNull().default('PENDING'),
  rejectionReason: text('rejection_reason'),
  reviewedBy: text('reviewed_by'),
  reviewedAt: timestamp('reviewed_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow()
}, (table) => ({
  workerProfileIdIdx: index('professional_portfolio_worker_profile_id_idx').on(table.workerProfileId),
  statusIdx: index('professional_portfolio_status_idx').on(table.status)
}))

export const professionalPortfolioImage = pgTable('professional_portfolio_image', {
  id: uuid('id').defaultRandom().primaryKey(),
  portfolioId: uuid('portfolio_id').notNull(),
  imageUrl: text('image_url').notNull(),
  caption: text('caption'),
  displayOrder: integer('display_order').notNull().default(0),
  createdAt: timestamp('created_at').notNull().defaultNow()
}, (table) => ({
  portfolioIdIdx: index('professional_portfolio_image_portfolio_id_idx').on(table.portfolioId)
}))

export const professionalCertification = pgTable('professional_certification', {
  id: uuid('id').defaultRandom().primaryKey(),
  workerProfileId: uuid('worker_profile_id').notNull(),
  title: text('title').notNull(),
  issuer: text('issuer').notNull(),
  issueDate: date('issue_date'),
  expiryDate: date('expiry_date'),
  certificateNumber: text('certificate_number'),
  documentUrl: text('document_url'),
  status: text('status').notNull().default('PENDING'),
  rejectionReason: text('rejection_reason'),
  reviewedBy: text('reviewed_by'),
  reviewedAt: timestamp('reviewed_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow()
}, (table) => ({
  workerProfileIdIdx: index('professional_certification_worker_profile_id_idx').on(table.workerProfileId),
  statusIdx: index('professional_certification_status_idx').on(table.status)
}))

// Service request and assignment tables (from managed-schema)
export const serviceRequest = pgTable('service_request', {
  id: uuid('id').defaultRandom().primaryKey(),
  customerId: text('customer_id').notNull(),
  categoryId: uuid('category_id').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  urgency: text('urgency').notNull().default('NORMAL'),
  districtId: uuid('district_id'),
  cityTownId: uuid('city_town_id'),
  areaId: uuid('area_id'),
  locationId: uuid('location_id'),
  address: text('address').notNull(),
  preferredDate: timestamp('preferred_date'),
  preferredTime: text('preferred_time'),
  preferredProfessionalId: uuid('preferred_professional_id'),
  status: text('status').notNull().default('REQUESTED'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow()
}, (table) => ({
  customerIdIdx: index('service_request_customer_id_idx').on(table.customerId),
  statusIdx: index('service_request_status_idx').on(table.status),
  preferredProfessionalIdIdx: index('service_request_preferred_professional_id_idx').on(table.preferredProfessionalId)
}))

export const serviceAssignment = pgTable('service_assignment', {
  id: uuid('id').defaultRandom().primaryKey(),
  serviceRequestId: uuid('service_request_id').notNull(),
  professionalId: uuid('professional_id').notNull(),
  assignedBy: text('assigned_by').notNull(),
  status: text('status').notNull().default('ASSIGNED'),
  assignedAt: timestamp('assigned_at').notNull().defaultNow(),
  respondedAt: timestamp('responded_at'),
  // Note: startedAt, completedAt, scheduledDate, scheduledTime, notes, priority
  // are defined in migration 0001_curious_slipstream.sql but not yet applied to database
  // These columns should be added via migration when ready
}, (table) => ({
  serviceRequestIdIdx: index('service_assignment_service_request_id_idx').on(table.serviceRequestId),
  professionalIdIdx: index('service_assignment_professional_id_idx').on(table.professionalId),
  statusIdx: index('service_assignment_status_idx').on(table.status)
}))

export const serviceStatusHistory = pgTable('service_status_history', {
  id: uuid('id').defaultRandom().primaryKey(),
  serviceRequestId: uuid('service_request_id').notNull(),
  previousStatus: text('previous_status'),
  newStatus: text('new_status').notNull(),
  changedBy: text('changed_by').notNull(),
  note: text('note'),
  createdAt: timestamp('created_at').notNull().defaultNow()
})

export const managedConversation = pgTable('managed_conversation', {
  id: uuid('id').defaultRandom().primaryKey(),
  customerId: text('customer_id').notNull(),
  serviceRequestId: uuid('service_request_id'),
  subject: text('subject').notNull().default('HunarLink Support'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow()
}, (table) => ({
  customerIdIdx: index('managed_conversation_customer_id_idx').on(table.customerId)
}))

export const managedMessage = pgTable('managed_message', {
  id: uuid('id').defaultRandom().primaryKey(),
  conversationId: uuid('conversation_id').notNull(),
  senderId: text('sender_id').notNull(),
  senderRole: text('sender_role').notNull().default('CUSTOMER'),
  body: text('body').notNull(),
  messageType: text('message_type').notNull().default('TEXT'),
  audioPath: text('audio_path'),
  durationSeconds: integer('duration_seconds'),
  deletedForCustomer: boolean('deleted_for_customer').notNull().default(false),
  deletedForStaff: boolean('deleted_for_staff').notNull().default(false),
  readAt: timestamp('read_at'),
  createdAt: timestamp('created_at').notNull().defaultNow()
}, (table) => ({
  conversationIdIdx: index('managed_message_conversation_id_idx').on(table.conversationId),
  audioPathIdx: index('managed_message_audio_path_idx').on(table.audioPath)
}))

// Enums for service and assignment statuses
export const serviceStatuses = [
  'REQUESTED',
  'UNDER_REVIEW',
  'ASSIGNING',
  'ASSIGNED',
  'CONFIRMED',
  'PROFESSIONAL_ON_THE_WAY',
  'SERVICE_STARTED',
  'SERVICE_COMPLETED',
  'CUSTOMER_CONFIRMED',
  'CLOSED',
  'CANCELLED',
  'RESCHEDULED',
  'DISPUTED',
  'REQUIRES_FOLLOW_UP',
] as const
export type ServiceStatus = (typeof serviceStatuses)[number]

export const assignmentStatuses = [
  'ASSIGNED',
  'ACCEPTED',
  'REJECTED',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED',
] as const
export type AssignmentStatus = (typeof assignmentStatuses)[number]

export const assignmentPriorities = [
  'LOW',
  'NORMAL',
  'HIGH',
  'URGENT',
] as const
export type AssignmentPriority = (typeof assignmentPriorities)[number]

// Completed project tables
export const completedProject = pgTable('completed_project', {
  id: uuid('id').defaultRandom().primaryKey(),
  projectId: text('project_id').notNull().unique(),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  serviceCategory: text('service_category').notNull(),
  locationId: uuid('location_id'),
  projectType: text('project_type').notNull(),
  clientType: text('client_type').notNull(),
  clientName: text('client_name'),
  clientLogo: text('client_logo'),
  clientWebsite: text('client_website'),
  displayClientPublicly: boolean('display_client_publicly').notNull().default(false),
  overview: text('overview').notNull().default(''),
  clientRequirement: text('client_requirement').notNull().default(''),
  workPerformed: text('work_performed').notNull().default(''),
  challenges: text('challenges'),
  solution: text('solution').notNull().default(''),
  result: text('result').notNull().default(''),
  startDate: date('start_date'),
  completionDate: date('completion_date'),
  serviceRequestId: uuid('service_request_id'),
  completedBy: text('completed_by'),
  internalNotes: text('internal_notes'),
  featured: boolean('featured').notNull().default(false),
  status: text('status').notNull().default('DRAFT'),
  clientPermissionStatus: text('client_permission_status').notNull().default('NOT_REQUESTED'),
  seoTitle: text('seo_title'),
  seoDescription: text('seo_description'),
  ogImage: text('og_image'),
  createdBy: text('created_by').notNull(),
  updatedBy: text('updated_by').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
  publishedAt: timestamp('published_at')
})

export const completedProjectImage = pgTable('completed_project_image', {
  id: uuid('id').defaultRandom().primaryKey(),
  projectId: uuid('project_id').notNull(),
  imageUrl: text('image_url').notNull(),
  imageType: text('image_type').notNull().default('GALLERY'),
  caption: text('caption'),
  altText: text('alt_text').notNull(),
  displayOrder: integer('display_order').notNull().default(0),
  createdAt: timestamp('created_at').notNull().defaultNow()
})

export const completedProjectTestimonial = pgTable('completed_project_testimonial', {
  id: uuid('id').defaultRandom().primaryKey(),
  projectId: uuid('project_id').notNull(),
  testimonial: text('testimonial').notNull(),
  clientName: text('client_name'),
  companyName: text('company_name'),
  position: text('position'),
  photoUrl: text('photo_url'),
  permissionStatus: text('permission_status').notNull().default('NOT_REQUESTED'),
  published: boolean('published').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow()
})

// Email notification log
export const emailNotificationLog = pgTable('email_notification_log', {
  id: uuid('id').defaultRandom().primaryKey(),
  serviceRequestId: uuid('service_request_id'),
  recipientId: text('recipient_id').notNull(),
  recipientType: text('recipient_type').notNull(),
  eventType: text('event_type').notNull(),
  status: text('status').notNull(),
  toEmail: text('to_email').notNull(),
  subject: text('subject').notNull(),
  errorMessage: text('error_message'),
  resendId: text('resend_id'),
  sentAt: timestamp('sent_at'),
  createdAt: timestamp('created_at').notNull().defaultNow()
}, (table) => ({
  serviceRequestIdIdx: index('email_notification_log_service_request_id_idx').on(table.serviceRequestId),
  recipientIdIdx: index('email_notification_log_recipient_id_idx').on(table.recipientId),
  eventTypeIdx: index('email_notification_log_event_type_idx').on(table.eventType),
  recipientTypeIdx: index('email_notification_log_recipient_type_idx').on(table.recipientType)
}))
