/**
 * OpenID Connect Discovery 1.0 Metadata
 * Endpoint: /.well-known/openid-configuration
 */

const OIDC_METADATA = {
  issuer: "https://purpleparktitan.com",
  authorization_endpoint: "https://purpleparktitan.com/oauth/authorize",
  token_endpoint: "https://purpleparktitan.com/oauth/token",
  jwks_uri: "https://purpleparktitan.com/.well-known/jwks.json",
  response_types_supported: ["code"],
  subject_types_supported: ["public"],
  id_token_signing_alg_values_supported: ["RS256"],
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
  return new Response(JSON.stringify(OIDC_METADATA, null, 2), {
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
