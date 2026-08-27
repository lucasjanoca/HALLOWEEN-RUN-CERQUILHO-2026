declare namespace Cloudflare {
  interface Env {
    DB: D1Database;
    ADMIN_EMAIL?: string;
    ADMIN_FALLBACK_EMAIL?: string;
    SITE_ACCESS_PASSWORD?: string;
  }
}
