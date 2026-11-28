ALTER TYPE "public"."order_status" ADD VALUE IF NOT EXISTS 'out_for_delivery' BEFORE 'fulfilled';
--> statement-breakpoint
CREATE TYPE "public"."delivery_zone_pricing_mode" AS ENUM('fixed', 'free_above_minimum');
--> statement-breakpoint
CREATE TYPE "public"."domain_status" AS ENUM('none', 'pending_dns', 'verifying', 'active', 'error');
--> statement-breakpoint
ALTER TABLE "stores" ADD COLUMN IF NOT EXISTS "custom_domain" text;
--> statement-breakpoint
ALTER TABLE "stores" ADD COLUMN IF NOT EXISTS "domain_status" "domain_status" DEFAULT 'none' NOT NULL;
--> statement-breakpoint
ALTER TABLE "stores" ADD COLUMN IF NOT EXISTS "domain_verified_at" timestamp;
--> statement-breakpoint
ALTER TABLE "stores" ADD COLUMN IF NOT EXISTS "domain_verification_token" text;
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "stores_custom_domain_idx" ON "stores" USING btree ("custom_domain");
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "delivery_zones" (
	"id" text PRIMARY KEY NOT NULL,
	"store_id" text NOT NULL,
	"name" text NOT NULL,
	"areas_text" text,
	"pricing_mode" "delivery_zone_pricing_mode" DEFAULT 'fixed' NOT NULL,
	"fee" text DEFAULT '0' NOT NULL,
	"free_delivery_minimum" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "delivery_agents" (
	"id" text PRIMARY KEY NOT NULL,
	"store_id" text NOT NULL,
	"name" text NOT NULL,
	"phone" text NOT NULL,
	"whatsapp" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "delivery_zones" ADD CONSTRAINT "delivery_zones_store_id_stores_id_fk" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "delivery_agents" ADD CONSTRAINT "delivery_agents_store_id_stores_id_fk" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "delivery_zones_store_idx" ON "delivery_zones" USING btree ("store_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "delivery_zones_store_active_idx" ON "delivery_zones" USING btree ("store_id","is_active");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "delivery_agents_store_idx" ON "delivery_agents" USING btree ("store_id");
--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "delivery_zone_id" text;
--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "delivery_zone_name" text;
--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "delivery_agent_id" text;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "orders" ADD CONSTRAINT "orders_delivery_zone_id_delivery_zones_id_fk" FOREIGN KEY ("delivery_zone_id") REFERENCES "public"."delivery_zones"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "orders" ADD CONSTRAINT "orders_delivery_agent_id_delivery_agents_id_fk" FOREIGN KEY ("delivery_agent_id") REFERENCES "public"."delivery_agents"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "orders_store_status_idx" ON "orders" USING btree ("store_id","status");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "orders_delivery_agent_idx" ON "orders" USING btree ("delivery_agent_id");
--> statement-breakpoint
ALTER TABLE "withdrawal_requests" ADD COLUMN IF NOT EXISTS "provider_ref" text;
--> statement-breakpoint
ALTER TABLE "withdrawal_requests" ADD COLUMN IF NOT EXISTS "provider_status" text;
--> statement-breakpoint
ALTER TABLE "withdrawal_requests" ADD COLUMN IF NOT EXISTS "idempotency_key" text;
--> statement-breakpoint
ALTER TABLE "withdrawal_requests" ADD COLUMN IF NOT EXISTS "failure_reason" text;
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "withdrawal_requests_idempotency_idx" ON "withdrawal_requests" USING btree ("idempotency_key");
