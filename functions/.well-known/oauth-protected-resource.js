/**
 * RFC 9728 OAuth 2.0 Protected Resource Metadata
 * Endpoint: /.well-known/oauth-protected-resource
 */

const PROTECTED_RESOURCE = {
  resource: "https://purpleparktitan.com",
  authorization_servers: [
    "https://purpleparktitan.com"
  ],
  scopes_supported: ["openid", "profile", "read:projects", "read:pricing"],
  bearer_methods_supported: ["header"],
  resource_documentation: "https://purpleparktitan.com/openapi.json"
};

export async function onRequestGet() {
  return new Response(JSON.stringify(PROTECTED_RESOURCE, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=86400"
    }
  });
}

export async function onRequestHead() {
  return new Response(null, {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*"
    }
  });
}
