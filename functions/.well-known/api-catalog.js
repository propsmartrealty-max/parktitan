/**
 * RFC 9727 API Catalog Endpoint: /.well-known/api-catalog
 * Serves application/linkset+json with HTTP 200 for automated agent API discovery.
 */

const API_CATALOG = {
  linkset: [
    {
      anchor: "https://purpleparktitan.com/api/ai-grounding",
      "service-desc": [
        {
          href: "https://purpleparktitan.com/openapi.json",
          type: "application/openapi+json"
        }
      ],
      "service-doc": [
        {
          href: "https://purpleparktitan.com/llms-full.txt",
          type: "text/plain"
        }
      ],
      status: [
        {
          href: "https://purpleparktitan.com/api/ai-grounding?topic=entity",
          type: "application/json"
        }
      ]
    },
    {
      anchor: "https://purpleparktitan.com/api/ai-assistant",
      "service-desc": [
        {
          href: "https://purpleparktitan.com/openapi.json",
          type: "application/openapi+json"
        }
      ],
      "service-doc": [
        {
          href: "https://purpleparktitan.com/llms.txt",
          type: "text/plain"
        }
      ],
      status: [
        {
          href: "https://purpleparktitan.com/api/ai-grounding?topic=all",
          type: "application/json"
        }
      ]
    }
  ]
};

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Accept"
    }
  });
}

export async function onRequestGet() {
  return new Response(JSON.stringify(API_CATALOG, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/linkset+json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      "X-Robots-Tag": "all"
    }
  });
}

export async function onRequestHead() {
  return new Response(null, {
    status: 200,
    headers: {
      "Content-Type": "application/linkset+json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800"
    }
  });
}
