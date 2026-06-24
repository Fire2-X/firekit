CREATE TABLE "ai_generation" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"tool_key" varchar(64) NOT NULL,
	"input" jsonb NOT NULL,
	"output" jsonb,
	"provider" varchar(64) NOT NULL,
	"model" varchar(128) NOT NULL,
	"credits_cost" integer NOT NULL,
	"status" varchar(32) NOT NULL,
	"error_message" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "ai_generation" ADD CONSTRAINT "ai_generation_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ai_generation_user_tool_created_idx" ON "ai_generation" USING btree ("user_id","tool_key","created_at");