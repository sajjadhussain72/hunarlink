CREATE TABLE "managed_conversation" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"customer_id" text NOT NULL,
	"service_request_id" uuid,
	"subject" text DEFAULT 'HunarLink Support' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "managed_message" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"conversation_id" uuid NOT NULL,
	"sender_id" text NOT NULL,
	"sender_role" text DEFAULT 'CUSTOMER' NOT NULL,
	"body" text NOT NULL,
	"message_type" text DEFAULT 'TEXT' NOT NULL,
	"audio_path" text,
	"duration_seconds" integer,
	"deleted_for_customer" boolean DEFAULT false NOT NULL,
	"deleted_for_staff" boolean DEFAULT false NOT NULL,
	"read_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "service_assignment" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"service_request_id" uuid NOT NULL,
	"professional_id" uuid NOT NULL,
	"assigned_by" text NOT NULL,
	"status" text DEFAULT 'ASSIGNED' NOT NULL,
	"assigned_at" timestamp DEFAULT now() NOT NULL,
	"responded_at" timestamp,
	"started_at" timestamp,
	"completed_at" timestamp,
	"scheduled_date" date,
	"scheduled_time" text,
	"notes" text,
	"priority" text DEFAULT 'NORMAL' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "service_request" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"customer_id" text NOT NULL,
	"category_id" uuid NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"urgency" text DEFAULT 'NORMAL' NOT NULL,
	"district_id" uuid,
	"city_town_id" uuid,
	"area_id" uuid,
	"location_id" uuid,
	"address" text NOT NULL,
	"preferred_date" timestamp,
	"preferred_time" text,
	"preferred_professional_id" uuid,
	"status" text DEFAULT 'REQUESTED' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "service_status_history" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"service_request_id" uuid NOT NULL,
	"previous_status" text,
	"new_status" text NOT NULL,
	"changed_by" text NOT NULL,
	"note" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "worker_profile" ADD COLUMN "skills" text;--> statement-breakpoint
ALTER TABLE "worker_profile" ADD COLUMN "next_available_date" timestamp;--> statement-breakpoint
CREATE INDEX "managed_conversation_customer_id_idx" ON "managed_conversation" USING btree ("customer_id");--> statement-breakpoint
CREATE INDEX "managed_message_conversation_id_idx" ON "managed_message" USING btree ("conversation_id");--> statement-breakpoint
CREATE INDEX "managed_message_audio_path_idx" ON "managed_message" USING btree ("audio_path");--> statement-breakpoint
CREATE INDEX "service_assignment_service_request_id_idx" ON "service_assignment" USING btree ("service_request_id");--> statement-breakpoint
CREATE INDEX "service_assignment_professional_id_idx" ON "service_assignment" USING btree ("professional_id");--> statement-breakpoint
CREATE INDEX "service_assignment_status_idx" ON "service_assignment" USING btree ("status");--> statement-breakpoint
CREATE INDEX "service_request_customer_id_idx" ON "service_request" USING btree ("customer_id");--> statement-breakpoint
CREATE INDEX "service_request_status_idx" ON "service_request" USING btree ("status");--> statement-breakpoint
CREATE INDEX "service_request_preferred_professional_id_idx" ON "service_request" USING btree ("preferred_professional_id");