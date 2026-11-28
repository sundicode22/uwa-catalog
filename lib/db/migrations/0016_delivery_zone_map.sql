ALTER TABLE "delivery_zones" ADD COLUMN IF NOT EXISTS "map_lat" text;
--> statement-breakpoint
ALTER TABLE "delivery_zones" ADD COLUMN IF NOT EXISTS "map_lng" text;
--> statement-breakpoint
ALTER TABLE "delivery_zones" ADD COLUMN IF NOT EXISTS "map_radius_km" text DEFAULT '3';
