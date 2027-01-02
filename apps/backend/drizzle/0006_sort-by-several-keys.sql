ALTER TABLE "users" ADD COLUMN "sort_keys" text[] DEFAULT '{"priority","deadline"}' NOT NULL;--> statement-breakpoint
UPDATE "users" SET "sort_keys" = '{"deadline","priority"}' WHERE "board_sort" = 'deadline';
