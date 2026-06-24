CREATE TABLE "subscription_plan_change" (
	"id" text PRIMARY KEY NOT NULL,
	"provider" varchar(32) DEFAULT 'stripe' NOT NULL,
	"provider_sub_id" text NOT NULL,
	"user_id" text NOT NULL,
	"from_plan_key" varchar(64) NOT NULL,
	"to_plan_key" varchar(64) NOT NULL,
	"status" varchar(32) NOT NULL,
	"credit_grant_mode" varchar(32) NOT NULL,
	"credit_delta" integer DEFAULT 0 NOT NULL,
	"schedule_grants_remaining" integer,
	"schedule_next_grant_at" timestamp,
	"requested_at" timestamp DEFAULT now() NOT NULL,
	"applied_payment_id" text,
	"raw" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "subscription_plan_change" ADD CONSTRAINT "subscription_plan_change_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "subscription_plan_change_sub_status_idx" ON "subscription_plan_change" USING btree ("provider_sub_id","status");--> statement-breakpoint
CREATE INDEX "subscription_plan_change_user_status_idx" ON "subscription_plan_change" USING btree ("user_id","status");