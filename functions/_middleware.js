/**
 * Cloudflare Pages Edge Middleware
 * Domain: https://purpleparktitan.com
 *
 * 1. Permanent 301 Canonical Host Enforcement
 * 2. Markdown for Agents (Accept: text/markdown content negotiation)
 *    - Returns clean, formatting-stripped Markdown with Vary: Accept & x-markdown-tokens
 *    - Default HTML remains untouched for browsers & standard crawlers
 * 3. Enterprise Security Hardening Headers
 */

function decodeEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/&#8377;/g, '₹');
}

function htmlToMarkdown(html, canonicalUrl) {
  let title = '';
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (titleMatch) title = decodeEntities(titleMatch[1].replace(/\s+/g, ' ').trim());

  let desc = '';
  const descMatch = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([\s\S]*?)["']/i);
  if (descMatch) desc = decodeEntities(descMatch[1].replace(/\s+/g, ' ').trim());

  // Extract body if present
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  let md = bodyMatch ? bodyMatch[1] : html;

  // Strip non-content tags & nav chrome
  md = md
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, '')
    .replace(/<svg[\s\S]*?<\/svg>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/<nav[\s\S]*?<\/nav>/gi, '');

  // Headings
  md = md
    .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, (_, t) => `\n\n# ${t.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()}\n\n`)
    .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, (_, t) => `\n\n## ${t.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()}\n\n`)
    .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, (_, t) => `\n\n### ${t.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()}\n\n`)
    .replace(/<h4[^>]*>([\s\S]*?)<\/h4>/gi, (_, t) => `\n\n#### ${t.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()}\n\n`);

  // Links
  md = md.replace(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (_, href, text) => {
    const cleanText = text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (!cleanText) return '';
    if (href.startsWith('javascript:')) return cleanText;
    const absHref = href.startsWith('/') ? `https://purpleparktitan.com${href}` : href;
    return `[${cleanText}](${absHref})`;
  });

  // Tables & Lists
  md = md
    .replace(/<tr[^>]*>([\s\S]*?)<\/tr>/gi, (_, row) => {
      const cells = [...row.matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi)].map(m =>
        m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
      );
      return cells.length ? `\n| ${cells.join(' | ')} |` : '';
    })
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_, t) => `\n- ${t.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()}`)
    .replace(/<(?:p|div|section|article|header|footer|br|hr)[^>]*>/gi, '\n')
    .replace(/<\/(?:p|div|section|article|header|footer|ul|ol|table|thead|tbody)>/gi, '\n');

  // Strip remaining tags
  md = md.replace(/<[^>]+>/g, ' ');
  md = decodeEntities(md);

  // Normalize whitespace
  md = md
    .split('\n')
    .map(line => line.replace(/[ \t]+/g, ' ').trim())
    .filter((line, idx, arr) => line !== '' || (idx > 0 && arr[idx - 1] !== ''))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const header = [
    `---`,
    `url: ${canonicalUrl}`,
    title ? `title: ${title}` : null,
    desc ? `description: ${desc}` : null,
    `search: https://purpleparktitan.com/?q={search_term_string}`,
    `api_catalog: https://purpleparktitan.com/.well-known/api-catalog`,
    `---`,
    ''
  ].filter(Boolean).join('\n');

  return `${header}\n${md}\n`;
}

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

  const accept = (context.request.headers.get('accept') || '').toLowerCase();
  const wantsMarkdown = accept.includes('text/markdown');

  // Skip middleware wrapping for /api/* serverless endpoints
  if (url.pathname.startsWith('/api/')) {
    return await context.next();
  }

  // 2. Execute downstream request handler
  const response = await context.next();
  const contentType = (response.headers.get('content-type') || '').toLowerCase();

  // 3. Markdown for Agents Content Negotiation (supports GET and HEAD)
  if (wantsMarkdown && contentType.includes('text/html') && (context.request.method === 'GET' || context.request.method === 'HEAD')) {
    const html = await response.text();
    const markdown = htmlToMarkdown(html, url.toString());
    const estimatedTokens = Math.max(1, Math.ceil(markdown.length / 4));
    const mdHeaders = new Headers();
    mdHeaders.set('Content-Type', 'text/markdown; charset=utf-8');
    mdHeaders.set('Vary', 'Accept');
    mdHeaders.set('x-markdown-tokens', String(estimatedTokens));
    mdHeaders.set('X-Markdown-For-Agents', 'enabled');
    mdHeaders.set('Access-Control-Allow-Origin', '*');
    mdHeaders.set('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
    mdHeaders.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
    mdHeaders.set('X-Content-Type-Options', 'nosniff');
    mdHeaders.append('Link', '</.well-known/api-catalog>; rel="api-catalog"; type="application/linkset+json"');
    mdHeaders.append('Link', '</openapi.json>; rel="service-desc"; type="application/openapi+json"');
    mdHeaders.append('Link', '</llms-full.txt>; rel="service-doc"; type="text/plain"');
    mdHeaders.append('Link', '</.well-known/ai-knowledge.json>; rel="describedby"; type="application/json"');
    mdHeaders.set('Server-Timing', `cf-edge;dur=${Date.now() - startTime}`);

    return new Response(markdown, {
      status: response.status,
      headers: mdHeaders
    });
  }

  // 4. Default HTML / Asset Response with Security & Vary Headers
  const newHeaders = new Headers(response.headers);
  newHeaders.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  newHeaders.set('X-Content-Type-Options', 'nosniff');
  newHeaders.set('X-Frame-Options', 'SAMEORIGIN');
  newHeaders.set('X-XSS-Protection', '1; mode=block');
  newHeaders.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  newHeaders.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self), interest-cohort=()');
  if (contentType.includes('text/html')) {
    newHeaders.set('Vary', 'Accept');
    newHeaders.append('Link', '</.well-known/api-catalog>; rel="api-catalog"; type="application/linkset+json"');
    newHeaders.append('Link', '</openapi.json>; rel="service-desc"; type="application/openapi+json"');
    newHeaders.append('Link', '</llms-full.txt>; rel="service-doc"; type="text/plain"');
    newHeaders.append('Link', '</.well-known/ai-knowledge.json>; rel="describedby"; type="application/json"');
  }
  newHeaders.set('Cloudflare-CDN-Cache-Control', 'max-age=604800, stale-while-revalidate=86400, stale-if-error=604800');
  newHeaders.set('Server-Timing', `cf-edge;dur=${Date.now() - startTime}`);

  if (hostname.includes('pages.dev')) {
    newHeaders.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: newHeaders
  });
}
