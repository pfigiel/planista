ALTER TABLE "users" ADD COLUMN "filter_project_id" integer;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "filter_label_id" integer;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "filter_assignee" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "show_subtasks" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_filter_project_id_projects_id_fk" FOREIGN KEY ("filter_project_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_filter_label_id_labels_id_fk" FOREIGN KEY ("filter_label_id") REFERENCES "public"."labels"("id") ON DELETE set null ON UPDATE no action;