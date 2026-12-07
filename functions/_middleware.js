/**
 * Cloudflare Pages Edge Middleware
 * Domain: https://purpleparktitan.com
 *
 * 1. Permanent 301 Canonical Host Enforcement:
 *    Redirects *.pages.dev, parktitan.pages.dev, and www.purpleparktitan.com to https://purpleparktitan.com/
 * 2. Enterprise Security Hardening Headers (HSTS, X-Frame-Options, X-Content-Type-Options)
 * 3. Identical HTML served to all user-agents (strictly zero cloaking)
 */

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const hostname = url.hostname.toLowerCase();
  const startTime = Date.now();

  // 1. Force Permanent 301 Canonical Host Redirect to https://purpleparktitan.com
  if (
    hostname === 'parktitan.pages.dev' ||
    hostname.endsWith('.parktitan.pages.dev') ||
    hostname.endsWith('.pages.dev') ||
    hostname === 'www.purpleparktitan.com'
  ) {
    url.hostname = 'purpleparktitan.com';
    url.protocol = 'https:';
    url.port = '';
    return Response.redirect(url.toString(), 301);
  }

  // 2. Execute downstream request handler (identical content for users and crawlers)
  const response = await context.next();

  // 3. Security & Performance Headers
  const newHeaders = new Headers(response.headers);
  newHeaders.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  newHeaders.set('X-Content-Type-Options', 'nosniff');
  newHeaders.set('X-Frame-Options', 'SAMEORIGIN');
  newHeaders.set('X-XSS-Protection', '1; mode=block');
  newHeaders.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  newHeaders.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self), interest-cohort=()');

  // Edge Caching & Telemetry
  newHeaders.set('Cloudflare-CDN-Cache-Control', 'max-age=604800, stale-while-revalidate=86400, stale-if-error=604800');
  const duration = Date.now() - startTime;
  newHeaders.set('Server-Timing', `cf-edge;dur=${duration}`);

  // Anti-duplication crawler header for any preview/fallback hosts
  if (hostname.includes('pages.dev')) {
    newHeaders.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: newHeaders
  });
}
