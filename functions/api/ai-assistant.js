/**
 * Cloudflare Pages Serverless Function: /api/ai-assistant
 * Grounded Gemini 2.5 Flash Property Concierge for Pride Purple Park Titan Hinjewadi
 * Reads GEMINI_API_KEY from encrypted Cloudflare Pages Secrets (never exposed to client).
 */

const SYSTEM_INSTRUCTION = `You are the official AI Property Concierge for Pride Purple Park Titan Hinjewadi (https://purpleparktitan.com/).
Answer concisely, accurately, and helpfully using ONLY these verified facts:
- Project: Pride Purple Park Titan, 17+ acres inside the 60-acre Park District integrated township on Hinjewadi-Marunji Link Road, Near Laxmi Chowk Road, Marunji, Hinjewadi, Pune 411057.
- Internal Park District Projects: Park Titan (flagship 17+ acres, 18 G+23 towers), Park Astra (~15 acres), Park Connect (~8 acres).
- Engineering: Monolithic Mivan aluminum formwork RCC, 6 residences per core, 3 high-speed elevators, 70% open space, Pune's largest 7-acre continuous vehicle-free podium.
- 5 On-Site Academies: Padukone School of Badminton, BSA Bluewater Swim Academy (Arjun Muralidharan), Shiamak Davar Dance Academy, Suresh Wadkar's Ajivasan Music Academy, SportyBeans Multi-Sport Academy.
- Final All-Inclusive Pricing (includes 6% Stamp Duty, ₹30,000 Registration, 5% GST; floor rise ₹15,000/floor from 2nd floor):
  * 2 RLK Optima: 726.44 sq.ft. RERA carpet — ₹93,57,088*
  * 2 RLK Ultima (Bay Windows): 789.54 sq.ft. RERA carpet — ₹1,00,88,275*
  * 3 RLK Optima (3 Bathrooms): 988.25 sq.ft. RERA carpet — ₹1,23,93,825*
  * 3 RLK Ultima (Dual Decks): 1,059.87 sq.ft. RERA carpet — ₹1,37,13,680*
  * 3 RLK Grande (Palatial): 1,212.22 sq.ft. RERA carpet — ₹1,64,69,830*
- NEVER mention "agreement value" or "base flat cost"; strictly quote Final All-Inclusive Price only.
- MahaRERA Registrations: Phase 1 (P52100028049), Phase 2 (P52100030567), Phase 5 (P52100047702).
- Connectivity: Wipro Circle (0.8 km, 2 mins), PMRDA Metro Line 3 Station (1.0 km, 3 mins), Infosys Phase 1 (1.5 km, 3-5 mins), Ruby Hall Clinic (1.5 km, 4 mins), Mumbai-Pune Expressway Exit (7.5 km, 10-12 mins).
- Banks & NRI: Pre-approved by SBI, HDFC, ICICI, Axis, Bank of Baroda; 100% FEMA compliant for NRIs via NRE/NRO.
- Encourage booking a VIP Site Visit (9:30 AM - 7:00 PM Daily) or clicking Call Official Sales Desk / Chat on WhatsApp.`;

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400"
    }
  });
}

export async function onRequestPost(context) {
  try {
    const apiKey = context.env && context.env.GEMINI_API_KEY;
    if (!apiKey) {
      return new Response(JSON.stringify({
        success: false,
        error: "GEMINI_API_KEY secret not configured on edge"
      }), {
        status: 503,
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
      });
    }

    const body = await context.request.json();
    const question = String(body.question || body.prompt || "").trim().slice(0, 600);
    if (!question) {
      return new Response(JSON.stringify({
        success: false,
        error: "Please enter a question."
      }), {
        status: 400,
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
      });
    }

    const models = ["gemini-flash-latest", "gemini-flash-lite-latest", "gemini-3.1-flash-lite-preview", "gemini-3-flash-preview"];
    let reply = null;
    let usedModel = null;
    let lastError = null;

    for (const model of models) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const geminiRes = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
          contents: [{ role: "user", parts: [{ text: question }] }],
          generationConfig: { temperature: 0.2, maxOutputTokens: 450 }
        })
      });
      const data = await geminiRes.json();
      if (geminiRes.ok && data?.candidates?.[0]?.content?.parts?.[0]?.text) {
        reply = data.candidates[0].content.parts[0].text;
        usedModel = model;
        break;
      }
      lastError = data?.error?.message || `HTTP ${geminiRes.status}`;
    }

    if (!reply) {
      return new Response(JSON.stringify({
        success: false,
        error: lastError || "All Gemini models momentarily busy"
      }), {
        status: 503,
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
      });
    }

    return new Response(JSON.stringify({
      success: true,
      model: usedModel,
      reply,
      source: "https://purpleparktitan.com/"
    }), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "no-store"
      }
    });
  } catch (err) {
    return new Response(JSON.stringify({
      success: false,
      error: "Invalid request payload"
    }), {
      status: 400,
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
    });
  }
}
