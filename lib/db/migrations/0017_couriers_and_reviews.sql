DO $$ BEGIN
 CREATE TYPE "public"."delivery_partner_type" AS ENUM('in_house_driver', 'external_carrier');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 CREATE TYPE "public"."review_status" AS ENUM('published', 'hidden', 'flagged');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
ALTER TABLE "delivery_agents" ADD COLUMN IF NOT EXISTS "partner_type" "delivery_partner_type" DEFAULT 'in_house_driver' NOT NULL;
--> statement-breakpoint
ALTER TABLE "delivery_agents" ADD COLUMN IF NOT EXISTS "carrier_code" text;
--> statement-breakpoint
ALTER TABLE "delivery_agents" ADD COLUMN IF NOT EXISTS "carrier_other_name" text;
--> statement-breakpoint
ALTER TABLE "delivery_agents" ADD COLUMN IF NOT EXISTS "notes" text;
--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "carrier_tracking_number" text;
--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "carrier_tracking_url" text;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "product_reviews" (
	"id" text PRIMARY KEY NOT NULL,
	"store_id" text NOT NULL,
	"product_id" text NOT NULL,
	"order_id" text NOT NULL,
	"rating" integer NOT NULL,
	"title" text,
	"body" text NOT NULL,
	"author_name" text NOT NULL,
	"author_email" text,
	"status" "review_status" DEFAULT 'published' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "product_reviews" ADD CONSTRAINT "product_reviews_store_id_stores_id_fk" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "product_reviews" ADD CONSTRAINT "product_reviews_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "product_reviews" ADD CONSTRAINT "product_reviews_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "product_reviews_order_product_idx" ON "product_reviews" USING btree ("order_id","product_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "product_reviews_store_idx" ON "product_reviews" USING btree ("store_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "product_reviews_product_status_idx" ON "product_reviews" USING btree ("product_id","status");
