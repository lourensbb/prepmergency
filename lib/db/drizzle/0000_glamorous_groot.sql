CREATE TABLE "users" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"school" text,
	"subject_area" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_active_at" timestamp with time zone DEFAULT now() NOT NULL,
	"free_usage_count" integer DEFAULT 0 NOT NULL,
	"bonus_credits" integer DEFAULT 0 NOT NULL,
	"referral_code" text NOT NULL,
	"referred_by" text,
	"otp_hash" text,
	"otp_expires_at" timestamp with time zone,
	"marketing_consent" integer DEFAULT 1 NOT NULL,
	"email_verified" integer DEFAULT 0 NOT NULL,
	"unsubscribe_token" text,
	CONSTRAINT "users_email_unique" UNIQUE("email"),
	CONSTRAINT "users_referral_code_unique" UNIQUE("referral_code")
);
--> statement-breakpoint
CREATE TABLE "lessons" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "lessons_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"title" text NOT NULL,
	"category" text NOT NULL,
	"source" text DEFAULT 'ai' NOT NULL,
	"author_user_id" text,
	"generated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"full_lesson_json" json NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"time_available" text,
	"class_size" text,
	"instructions" text
);
