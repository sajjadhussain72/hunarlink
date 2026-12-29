CREATE TABLE "completed_project" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" text NOT NULL,
	"title" text NOT NULL,
	"slug" text NOT NULL,
	"service_category" text NOT NULL,
	"location_id" uuid,
	"project_type" text NOT NULL,
	"client_type" text NOT NULL,
	"client_name" text,
	"client_logo" text,
	"client_website" text,
	"display_client_publicly" boolean DEFAULT false NOT NULL,
	"overview" text DEFAULT '' NOT NULL,
	"client_requirement" text DEFAULT '' NOT NULL,
	"work_performed" text DEFAULT '' NOT NULL,
	"challenges" text,
	"solution" text DEFAULT '' NOT NULL,
	"result" text DEFAULT '' NOT NULL,
	"start_date" date,
	"completion_date" date,
	"service_request_id" uuid,
	"completed_by" text,
	"internal_notes" text,
	"featured" boolean DEFAULT false NOT NULL,
	"status" text DEFAULT 'DRAFT' NOT NULL,
	"client_permission_status" text DEFAULT 'NOT_REQUESTED' NOT NULL,
	"seo_title" text,
	"seo_description" text,
	"og_image" text,
	"created_by" text NOT NULL,
	"updated_by" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"published_at" timestamp,
	CONSTRAINT "completed_project_project_id_unique" UNIQUE("project_id"),
	CONSTRAINT "completed_project_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "completed_project_image" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"image_url" text NOT NULL,
	"image_type" text DEFAULT 'GALLERY' NOT NULL,
	"caption" text,
	"alt_text" text NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "completed_project_testimonial" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"testimonial" text NOT NULL,
	"client_name" text,
	"company_name" text,
	"position" text,
	"photo_url" text,
	"permission_status" text DEFAULT 'NOT_REQUESTED' NOT NULL,
	"published" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "email_notification_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"service_request_id" uuid,
	"recipient_id" text NOT NULL,
	"recipient_type" text NOT NULL,
	"event_type" text NOT NULL,
	"status" text NOT NULL,
	"to_email" text NOT NULL,
	"subject" text NOT NULL,
	"error_message" text,
	"resend_id" text,
	"sent_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "email_notification_log_service_request_id_idx" ON "email_notification_log" USING btree ("service_request_id");--> statement-breakpoint
CREATE INDEX "email_notification_log_recipient_id_idx" ON "email_notification_log" USING btree ("recipient_id");--> statement-breakpoint
CREATE INDEX "email_notification_log_event_type_idx" ON "email_notification_log" USING btree ("event_type");--> statement-breakpoint
CREATE INDEX "email_notification_log_recipient_type_idx" ON "email_notification_log" USING btree ("recipient_type");--> statement-breakpoint
ALTER TABLE "service_assignment" DROP COLUMN "started_at";--> statement-breakpoint
ALTER TABLE "service_assignment" DROP COLUMN "completed_at";--> statement-breakpoint
ALTER TABLE "service_assignment" DROP COLUMN "scheduled_date";--> statement-breakpoint
ALTER TABLE "service_assignment" DROP COLUMN "scheduled_time";--> statement-breakpoint
ALTER TABLE "service_assignment" DROP COLUMN "notes";--> statement-breakpoint
ALTER TABLE "service_assignment" DROP COLUMN "priority";