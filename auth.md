# Auth.md — Pride Purple Park Titan Hinjewadi

## Public Read-Only AI & Discovery Endpoints (No Auth Required)
- GET https://purpleparktitan.com/api/ai-grounding — Structured JSON project knowledge graph
- POST https://purpleparktitan.com/api/ai-assistant — Grounded Gemini property concierge
- GET https://purpleparktitan.com/llms.txt — LLM index document
- GET https://purpleparktitan.com/llms-full.txt — Full LLM knowledge context
- GET https://purpleparktitan.com/.well-known/agent-card.json — A2A Agent Card
- GET https://purpleparktitan.com/.well-known/api-catalog — RFC 9727 API Catalog

## OAuth 2.0 / OIDC Discovery
- OIDC Metadata: https://purpleparktitan.com/.well-known/openid-configuration
- OAuth 2.0 Metadata: https://purpleparktitan.com/.well-known/oauth-authorization-server
- Protected Resource Metadata: https://purpleparktitan.com/.well-known/oauth-protected-resource
