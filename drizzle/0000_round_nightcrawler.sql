CREATE TABLE "cities" (
	"id" serial PRIMARY KEY NOT NULL,
	"country_code" text NOT NULL,
	"name" text NOT NULL,
	"center_lat" double precision NOT NULL,
	"center_lng" double precision NOT NULL,
	"radius_km" double precision DEFAULT 35 NOT NULL,
	"timezone" text DEFAULT 'UTC' NOT NULL,
	"surge_multiplier" double precision DEFAULT 1 NOT NULL,
	"geofence_polygon" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "commission_rules" (
	"id" serial PRIMARY KEY NOT NULL,
	"label" text NOT NULL,
	"country_code" text,
	"city_id" integer,
	"vehicle_category_slug" text,
	"service_type" text DEFAULT 'ride' NOT NULL,
	"commission_pct" double precision DEFAULT 20 NOT NULL,
	"booking_fee_usd" double precision DEFAULT 0.85 NOT NULL,
	"service_fee_pct" double precision DEFAULT 5 NOT NULL,
	"min_fare_usd" double precision DEFAULT 3.5 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "countries" (
	"id" serial PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"region" text NOT NULL,
	"currency_code" text NOT NULL,
	"currency_symbol" text NOT NULL,
	"exchange_rate_to_usd" double precision DEFAULT 1 NOT NULL,
	"default_language" text DEFAULT 'en' NOT NULL,
	"map_provider" text DEFAULT 'google' NOT NULL,
	"cash_allowed" boolean DEFAULT true NOT NULL,
	"commercial_insurance_required" boolean DEFAULT false NOT NULL,
	"payment_gateways" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"compliance_notes" text DEFAULT '' NOT NULL,
	"emergency_number" text DEFAULT '911' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "countries_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "driver_documents" (
	"id" serial PRIMARY KEY NOT NULL,
	"driver_id" integer,
	"driver_uid" text NOT NULL,
	"doc_type" text NOT NULL,
	"doc_title" text NOT NULL,
	"file_name" text NOT NULL,
	"mime_type" text NOT NULL,
	"file_size_bytes" integer NOT NULL,
	"data_url" text NOT NULL,
	"expiry_date" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'submitted' NOT NULL,
	"notes" text DEFAULT '' NOT NULL,
	"uploaded_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "drivers" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer,
	"uid" text NOT NULL,
	"full_name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text DEFAULT '' NOT NULL,
	"country_code" text DEFAULT 'KI' NOT NULL,
	"city_id" integer DEFAULT 1 NOT NULL,
	"vehicle_category_slug" text DEFAULT 'economy' NOT NULL,
	"vehicle_make" text NOT NULL,
	"vehicle_model" text NOT NULL,
	"vehicle_year" integer DEFAULT 2023 NOT NULL,
	"plate_number" text NOT NULL,
	"license_number" text NOT NULL,
	"insurance_policy" text DEFAULT '' NOT NULL,
	"verification_status" text DEFAULT 'pending' NOT NULL,
	"background_check_status" text DEFAULT 'pending' NOT NULL,
	"is_online" boolean DEFAULT false NOT NULL,
	"current_lat" double precision DEFAULT 1.3291 NOT NULL,
	"current_lng" double precision DEFAULT 172.979 NOT NULL,
	"heading" double precision DEFAULT 0 NOT NULL,
	"rating" double precision DEFAULT 4.92 NOT NULL,
	"total_trips" integer DEFAULT 0 NOT NULL,
	"available_balance_usd" double precision DEFAULT 0 NOT NULL,
	"avatar_url" text DEFAULT '' NOT NULL,
	"safety_rules_accepted_at" timestamp,
	"safety_checklist_done" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "drivers_uid_unique" UNIQUE("uid")
);
--> statement-breakpoint
CREATE TABLE "financial_ledger" (
	"id" serial PRIMARY KEY NOT NULL,
	"ride_id" integer,
	"entry_type" text NOT NULL,
	"country_code" text DEFAULT 'US' NOT NULL,
	"currency_code" text DEFAULT 'USD' NOT NULL,
	"amount_usd" double precision NOT NULL,
	"description" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "operating_expenses" (
	"id" serial PRIMARY KEY NOT NULL,
	"category" text NOT NULL,
	"country_code" text DEFAULT 'GLOBAL' NOT NULL,
	"amount_usd" double precision NOT NULL,
	"description" text NOT NULL,
	"recorded_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "passenger_documents" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_uid" text NOT NULL,
	"doc_type" text NOT NULL,
	"doc_title" text NOT NULL,
	"file_name" text NOT NULL,
	"mime_type" text NOT NULL,
	"file_size_bytes" integer NOT NULL,
	"data_url" text NOT NULL,
	"document_number" text DEFAULT '' NOT NULL,
	"emergency_contact_name" text DEFAULT '' NOT NULL,
	"emergency_contact_phone" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'verified' NOT NULL,
	"uploaded_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "passenger_payment_methods" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_uid" text NOT NULL,
	"provider_type" text NOT NULL,
	"label" text NOT NULL,
	"card_brand" text DEFAULT 'ANZ Pacific' NOT NULL,
	"last4" text NOT NULL,
	"expiry" text DEFAULT '' NOT NULL,
	"holder_name" text NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "payout_requests" (
	"id" serial PRIMARY KEY NOT NULL,
	"driver_uid" text NOT NULL,
	"driver_name" text NOT NULL,
	"country_code" text NOT NULL,
	"currency_code" text NOT NULL,
	"amount_usd" double precision NOT NULL,
	"payout_method" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"requested_at" timestamp DEFAULT now() NOT NULL,
	"processed_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "promo_campaigns" (
	"id" serial PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"title" text NOT NULL,
	"country_code" text,
	"discount_pct" double precision NOT NULL,
	"max_discount_usd" double precision DEFAULT 15 NOT NULL,
	"usage_limit" integer DEFAULT 500 NOT NULL,
	"used_count" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"expires_at" timestamp,
	CONSTRAINT "promo_campaigns_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "reward_transactions" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_uid" text NOT NULL,
	"ride_id" integer,
	"type" text NOT NULL,
	"points_delta" integer NOT NULL,
	"discount_usd" double precision DEFAULT 0 NOT NULL,
	"description" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ride_messages" (
	"id" serial PRIMARY KEY NOT NULL,
	"ride_id" integer NOT NULL,
	"sender_uid" text NOT NULL,
	"sender_name" text NOT NULL,
	"sender_role" text NOT NULL,
	"body" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rides" (
	"id" serial PRIMARY KEY NOT NULL,
	"ride_code" text NOT NULL,
	"passenger_uid" text NOT NULL,
	"passenger_name" text DEFAULT 'Passenger' NOT NULL,
	"driver_uid" text,
	"driver_name" text,
	"country_code" text DEFAULT 'KI' NOT NULL,
	"city_id" integer DEFAULT 1 NOT NULL,
	"service_type" text DEFAULT 'ride' NOT NULL,
	"vehicle_category_slug" text DEFAULT 'economy' NOT NULL,
	"status" text DEFAULT 'requested' NOT NULL,
	"pickup_address" text NOT NULL,
	"pickup_lat" double precision NOT NULL,
	"pickup_lng" double precision NOT NULL,
	"dropoff_address" text NOT NULL,
	"dropoff_lat" double precision NOT NULL,
	"dropoff_lng" double precision NOT NULL,
	"distance_km" double precision NOT NULL,
	"duration_min" integer NOT NULL,
	"scheduled_for" timestamp,
	"currency_code" text DEFAULT 'USD' NOT NULL,
	"exchange_rate" double precision DEFAULT 1 NOT NULL,
	"gross_fare_usd" double precision NOT NULL,
	"booking_fee_usd" double precision DEFAULT 0.85 NOT NULL,
	"service_fee_usd" double precision DEFAULT 0 NOT NULL,
	"tip_usd" double precision DEFAULT 0 NOT NULL,
	"promo_code" text DEFAULT '' NOT NULL,
	"promo_discount_usd" double precision DEFAULT 0 NOT NULL,
	"points_redeemed" integer DEFAULT 0 NOT NULL,
	"reward_discount_usd" double precision DEFAULT 0 NOT NULL,
	"points_earned" integer DEFAULT 0 NOT NULL,
	"payment_processing_fee_usd" double precision DEFAULT 0 NOT NULL,
	"commission_pct" double precision DEFAULT 20 NOT NULL,
	"commission_amount_usd" double precision DEFAULT 0 NOT NULL,
	"driver_earnings_usd" double precision DEFAULT 0 NOT NULL,
	"net_company_profit_usd" double precision DEFAULT 0 NOT NULL,
	"payment_method" text DEFAULT 'card' NOT NULL,
	"payment_status" text DEFAULT 'authorized' NOT NULL,
	"share_token" text DEFAULT '' NOT NULL,
	"pickup_pin" text DEFAULT '' NOT NULL,
	"pin_verified_at" timestamp,
	"passenger_rating" integer,
	"driver_rating" integer,
	"review_text" text DEFAULT '' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"completed_at" timestamp,
	CONSTRAINT "rides_ride_code_unique" UNIQUE("ride_code")
);
--> statement-breakpoint
CREATE TABLE "safety_incidents" (
	"id" serial PRIMARY KEY NOT NULL,
	"ride_id" integer,
	"reporter_uid" text NOT NULL,
	"reporter_name" text DEFAULT 'User' NOT NULL,
	"reporter_role" text NOT NULL,
	"country_code" text DEFAULT 'FJ' NOT NULL,
	"severity" text DEFAULT 'medium' NOT NULL,
	"category" text NOT NULL,
	"description" text NOT NULL,
	"lat" double precision,
	"lng" double precision,
	"status" text DEFAULT 'open' NOT NULL,
	"resolution_notes" text DEFAULT '' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_credentials" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_uid" text NOT NULL,
	"auth_method" text NOT NULL,
	"email_normalized" text DEFAULT '' NOT NULL,
	"phone_normalized" text DEFAULT '' NOT NULL,
	"password_hash" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "user_credentials_user_uid_unique" UNIQUE("user_uid")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"uid" text NOT NULL,
	"email" text NOT NULL,
	"full_name" text DEFAULT 'Traveler' NOT NULL,
	"phone" text DEFAULT '' NOT NULL,
	"role" text DEFAULT 'passenger' NOT NULL,
	"country_code" text DEFAULT 'KI' NOT NULL,
	"preferred_language" text DEFAULT 'en' NOT NULL,
	"preferred_currency" text DEFAULT 'AUD' NOT NULL,
	"referral_code" text DEFAULT '' NOT NULL,
	"referred_by" text DEFAULT '' NOT NULL,
	"rating" double precision DEFAULT 4.95 NOT NULL,
	"reward_points" integer DEFAULT 250 NOT NULL,
	"avatar_url" text DEFAULT '' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_uid_unique" UNIQUE("uid")
);
--> statement-breakpoint
CREATE TABLE "vehicle_categories" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"capacity" integer DEFAULT 4 NOT NULL,
	"base_fare_usd" double precision NOT NULL,
	"per_km_usd" double precision NOT NULL,
	"per_min_usd" double precision NOT NULL,
	"booking_fee_usd" double precision DEFAULT 0.85 NOT NULL,
	"service_fee_pct" double precision DEFAULT 5 NOT NULL,
	"commission_pct" double precision DEFAULT 20 NOT NULL,
	"image_url" text DEFAULT '' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "vehicle_categories_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "driver_documents" ADD CONSTRAINT "driver_documents_driver_id_drivers_id_fk" FOREIGN KEY ("driver_id") REFERENCES "public"."drivers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "drivers" ADD CONSTRAINT "drivers_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ride_messages" ADD CONSTRAINT "ride_messages_ride_id_rides_id_fk" FOREIGN KEY ("ride_id") REFERENCES "public"."rides"("id") ON DELETE no action ON UPDATE no action;