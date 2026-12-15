import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`testimonials\` ADD \`status\` text DEFAULT 'new' NOT NULL;`)
  // Admin-ий өмнө нь нэмсэн сэтгэгдлүүд: сайтад харагдаж байсан нь хэвээр харагдана, бусад нь нуугдмал
  await db.run(
    sql`UPDATE \`testimonials\` SET \`status\` = CASE WHEN \`show_on_home\` = 1 OR \`product_id\` IS NOT NULL THEN 'published' ELSE 'hidden' END;`,
  )
  await db.run(sql`CREATE INDEX \`testimonials_status_idx\` ON \`testimonials\` (\`status\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP INDEX \`testimonials_status_idx\`;`)
  await db.run(sql`ALTER TABLE \`testimonials\` DROP COLUMN \`status\`;`)
}
