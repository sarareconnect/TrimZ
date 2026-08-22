import { defineConfig } from 'drizzle-kit';
import { readFileSync } from 'fs';
import { join } from 'path';

// Load .env.local so drizzle-kit can find DATABASE_URL outside Next.js
try {
  const envLocal = readFileSync(join(process.cwd(), '.env.local'), 'utf-8');
  for (const line of envLocal.split('\n')) {
    const [key, ...rest] = line.split('=');
    if (key?.trim() && !key.startsWith('#') && !process.env[key.trim()]) {
      process.env[key.trim()] = rest.join('=').trim();
    }
  }
} catch {
  // .env.local not present — rely on actual environment variables
}

export default defineConfig({
  schema: './lib/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
