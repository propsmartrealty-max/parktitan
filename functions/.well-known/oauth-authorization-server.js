/**
 * RFC 8414 OAuth 2.0 Authorization Server Metadata
 * Endpoint: /.well-known/oauth-authorization-server
 */

const OAUTH_METADATA = {
  issuer: "https://purpleparktitan.com",
  authorization_endpoint: "https://purpleparktitan.com/oauth/authorize",
  token_endpoint: "https://purpleparktitan.com/oauth/token",
  jwks_uri: "https://purpleparktitan.com/.well-known/jwks.json",
  response_types_supported: ["code"],
  grant_types_supported: ["authorization_code", "client_credentials", "refresh_token"],
  scopes_supported: ["openid", "profile", "read:projects", "read:pricing"],
  token_endpoint_auth_methods_supported: ["client_secret_basic", "client_secret_post", "none"],
  code_challenge_methods_supported: ["S256"],
  service_documentation: "https://purpleparktitan.com/openapi.json",
  agent_auth: {
    auth_md: "https://purpleparktitan.com/auth.md",
    modes_supported: ["public_readonly", "client_credentials"],
    public_endpoints: [
      "https://purpleparktitan.com/api/ai-grounding",
      "https://purpleparktitan.com/api/ai-assistant"
    ]
  }
};

export async function onRequestGet() {
  return new Response(JSON.stringify(OAUTH_METADATA, null, 2), {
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
