CREATE TABLE "fueling_items" (
	"id" serial PRIMARY KEY,
	"name" text NOT NULL,
	"category" text NOT NULL,
	"carbs_g" real NOT NULL,
	"sodium_mg" real,
	"calories" integer,
	"serving" text NOT NULL,
	"notes" text
);
--> statement-breakpoint
CREATE TABLE "fueling_plan" (
	"id" serial PRIMARY KEY,
	"race_hour" integer NOT NULL,
	"clock_time" text NOT NULL,
	"fueling_item_id" integer,
	"quantity" real NOT NULL,
	"water_ml" integer NOT NULL,
	"notes" text
);
--> statement-breakpoint
CREATE TABLE "hr_zones" (
	"id" integer PRIMARY KEY,
	"zone" integer NOT NULL,
	"name" text NOT NULL,
	"lower_bpm" integer NOT NULL,
	"upper_bpm" integer NOT NULL,
	"description" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "metrics" (
	"id" serial PRIMARY KEY,
	"date" text NOT NULL,
	"resting_hr" integer,
	"hrv_ms" integer,
	"sleep_hours" real,
	"weight_kg" real,
	"fasting_hours" real,
	"notes" text
);
--> statement-breakpoint
CREATE TABLE "plan_weeks" (
	"id" integer PRIMARY KEY,
	"week_number" integer NOT NULL,
	"start_date" text NOT NULL,
	"phase" text NOT NULL,
	"focus" text NOT NULL,
	"target_hours" real NOT NULL,
	"target_km" real NOT NULL,
	"notes" text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "profile" (
	"id" integer PRIMARY KEY,
	"name" text NOT NULL,
	"race_date" text NOT NULL,
	"vo2max" real NOT NULL,
	"max_hr" integer NOT NULL,
	"resting_hr" integer NOT NULL,
	"maf_hr" integer NOT NULL,
	"body_weight_kg" real NOT NULL,
	"timezone" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "workouts" (
	"id" serial PRIMARY KEY,
	"date" text NOT NULL,
	"type" text NOT NULL,
	"duration_min" integer NOT NULL,
	"distance_km" real,
	"avg_hr" integer,
	"max_hr" integer,
	"rpe" integer,
	"notes" text,
	"completed" integer DEFAULT 1 NOT NULL
);
