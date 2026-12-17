// Server-only configuration. Only these booleans reach the browser.
const pk = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
const sk = process.env.CLERK_SECRET_KEY;

export const clerkConfigured = Boolean(
  (pk?.startsWith("pk_test_") || pk?.startsWith("pk_live_")) &&
  (sk?.startsWith("sk_test_") || sk?.startsWith("sk_live_"))
);

export const uploadsConfigured = Boolean(
  clerkConfigured && process.env.DATABASE_URL && process.env.BLOB_READ_WRITE_TOKEN &&
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
);
