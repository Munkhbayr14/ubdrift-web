import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`orders\` ADD \`restock\` text;`)
  await db.run(sql`ALTER TABLE \`orders\` ADD \`customer_email\` text;`)
  await db.run(sql`ALTER TABLE \`site_settings\` ADD \`order_email\` text;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`orders\` DROP COLUMN \`restock\`;`)
  await db.run(sql`ALTER TABLE \`orders\` DROP COLUMN \`customer_email\`;`)
  await db.run(sql`ALTER TABLE \`site_settings\` DROP COLUMN \`order_email\`;`)
}
