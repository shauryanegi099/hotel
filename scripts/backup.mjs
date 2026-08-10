#!/usr/bin/env node
// scripts/backup.mjs
// Run with: node scripts/backup.mjs
// Or via npm: npm run backup

import { execSync } from "child_process";
import { mkdirSync, existsSync, readdirSync, statSync, unlinkSync } from "fs";
import { join, resolve } from "path";
import { fileURLToPath } from "url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const backupDir = resolve(__dirname, "../backups");

// Parse DATABASE_URL from .env
const envPath = resolve(__dirname, "../.env");
let dbUrl = process.env.DATABASE_URL;
if (!dbUrl && existsSync(envPath)) {
  const envContent = await import("fs").then((fs) =>
    fs.readFileSync(envPath, "utf-8")
  ).catch(() => "");
  const match = envContent.match(/DATABASE_URL="?([^"\n]+)"?/);
  if (match) dbUrl = match[1];
}

if (!dbUrl) {
  console.error("❌ DATABASE_URL not found in environment or .env file");
  process.exit(1);
}

const url = new URL(dbUrl.replace("postgresql://", "postgres://"));
const host = url.hostname;
const port = url.port || "5432";
const dbName = url.pathname.slice(1).split("?")[0];
const user = url.username;
const password = url.password;

const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const filename = `backup-${timestamp}.sql`;
const filePath = join(backupDir, filename);

// Create backup directory
if (!existsSync(backupDir)) mkdirSync(backupDir, { recursive: true });

console.log(`📦 Starting backup of database '${dbName}'...`);

try {
  execSync(
    `pg_dump -h ${host} -p ${port} -U ${user} -d ${dbName} -f "${filePath}"`,
    {
      env: { ...process.env, PGPASSWORD: password },
      stdio: "inherit",
    }
  );
  console.log(`✅ Backup saved: ${filePath}`);
} catch (err) {
  console.error("❌ Backup failed:", err.message);
  process.exit(1);
}

// Cleanup old backups — keep only the latest 7
const backups = readdirSync(backupDir)
  .filter((f) => f.endsWith(".sql"))
  .map((f) => ({ name: f, time: statSync(join(backupDir, f)).mtime }))
  .sort((a, b) => b.time - a.time);

if (backups.length > 7) {
  backups.slice(7).forEach(({ name }) => {
    unlinkSync(join(backupDir, name));
    console.log(`🗑️  Deleted old backup: ${name}`);
  });
}
