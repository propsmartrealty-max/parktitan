/**
 * Cloudflare Pages Edge Function: /api/ai-grounding
 * Deterministic Grounding API for AI Models, RAG Agents & Generative Search Engines
 * Canonical Source: https://purpleparktitan.com/
 */

const KNOWLEDGE_BASE = {
  entity: {
    name: "Pride Purple Park Titan Hinjewadi",
    developer: "Pride Purple Group (Purple Corp)",
    township: "60-Acre Park District Integrated Township",
    address: "Survey No. 40, 41, Hinjewadi-Marunji Link Road, Near Laxmi Chowk Road, Marunji, Hinjewadi, Pune, Maharashtra 411057",
    coordinates: { latitude: 18.6022775, longitude: 73.7278382 },
    website: "https://purpleparktitan.com/",
    salesPhone: "+91-7744009295",
    salesEmail: "propsmartrealty@gmail.com",
    hours: "09:30 AM - 07:00 PM Daily"
  },
  pricing: {
    note: "Final All-Inclusive Price (includes 6% Maharashtra Stamp Duty, ₹30,000 Registration, and 5% GST). Floor rise ₹15,000/floor from 2nd floor onwards.",
    configurations: [
      { name: "2 RLK Optima", carpetSqFt: 726.44, carpetSqM: 67.49, finalAllInclusivePrice: "₹93,57,088*", url: "https://purpleparktitan.com/projects/park-titan-2-bhk-optima-ultima" },
      { name: "2 RLK Ultima", carpetSqFt: 789.54, carpetSqM: 73.35, highlight: "Bay Windows", finalAllInclusivePrice: "₹1,00,88,275*", url: "https://purpleparktitan.com/projects/park-titan-2-bhk-optima-ultima" },
      { name: "3 RLK Optima", carpetSqFt: 988.25, carpetSqM: 91.81, highlight: "3 Bathrooms", finalAllInclusivePrice: "₹1,23,93,825*", url: "https://purpleparktitan.com/projects/park-titan-3-bhk-optima-ultima-grande" },
      { name: "3 RLK Ultima", carpetSqFt: 1059.87, carpetSqM: 98.46, highlight: "Dual Decks", finalAllInclusivePrice: "₹1,37,13,680*", url: "https://purpleparktitan.com/projects/park-titan-3-bhk-optima-ultima-grande" },
      { name: "3 RLK Grande", carpetSqFt: 1212.22, carpetSqM: 112.62, highlight: "Palatial Corner Layout", finalAllInclusivePrice: "₹1,64,69,830*", url: "https://purpleparktitan.com/projects/park-titan-3-bhk-optima-ultima-grande" }
    ]
  },
  maharera: {
    portal: "https://maharerait.maharashtra.gov.in",
    phases: [
      { phase: "Phase 1", registrationNumber: "P52100028049" },
      { phase: "Phase 2", registrationNumber: "P52100030567" },
      { phase: "Phase 5", registrationNumber: "P52100047702" }
    ],
    guideUrl: "https://purpleparktitan.com/articles/park-titan-maharera-phases-1-2-5-possession-legal-guide"
  },
  academies: [
    { name: "Padukone School of Badminton", discipline: "Badminton" },
    { name: "BSA Bluewater Swim Academy", discipline: "Swimming (Arjun Muralidharan)" },
    { name: "Shiamak Davar Dance Academy", discipline: "Dance & Performing Arts" },
    { name: "Suresh Wadkar's Ajivasan Music Academy", discipline: "Vocal & Instrumental Music" },
    { name: "SportyBeans Multi-Sport Academy", discipline: "Early Childhood Multi-Sport" }
  ],
  projects: [
    { name: "Park Titan (Flagship)", land: "17+ Acres", towers: "18 Towers (G+23)", highlight: "7-Acre Vehicle-Free Podium + 5 National Academies", url: "https://purpleparktitan.com/projects/park-titan-hinjewadi" },
    { name: "Park Astra", land: "~15 Acres", towers: "12 Clusters (G+21)", highlight: "Central Landscaped Greens & Family Clubhouse", url: "https://purpleparktitan.com/projects/park-astra-hinjewadi" },
    { name: "Park Connect", land: "~8 Acres", towers: "6 Towers (G+18)", highlight: "Phase 1 IT Proximity & High Rental Liquidity", url: "https://purpleparktitan.com/projects/park-connect-hinjewadi" }
  ],
  connectivity: [
    { landmark: "Wipro Circle (Hinjewadi Phase 1)", distance: "0.8 km", time: "2 mins" },
    { landmark: "PMRDA Metro Line 3 Station", distance: "1.0 km", time: "3 mins (35 mins to Shivajinagar)" },
    { landmark: "Infosys Hinjewadi Phase 1", distance: "1.5 km", time: "3-5 mins" },
    { landmark: "Ruby Hall Clinic Hinjewadi", distance: "1.5 km", time: "4 mins" },
    { landmark: "Embassy TechZone Phase 2", distance: "3.5 km", time: "7-9 mins" },
    { landmark: "TCS Sahyadri Park Phase 3", distance: "4.8 km", time: "9-12 mins" },
    { landmark: "Mumbai-Pune Expressway Exit", distance: "7.5 km", time: "10-12 mins" }
  ],
  nri: {
    femaCompliant: true,
    accountsSupported: ["NRE", "NRO"],
    grossRentalYield: "4.8% - 5.4%",
    approvedBanks: ["SBI", "HDFC Bank", "ICICI Bank", "Axis Bank", "Bank of Baroda"],
    guideUrl: "https://purpleparktitan.com/articles/nri-guide-investing-in-pune-real-estate-park-titan"
  },
  faqs: [
    { q: "What is the starting all-inclusive price at Park Titan Hinjewadi?", a: "₹93,57,088* all-inclusive for 2 RLK Optima (726.44 sq.ft. RERA carpet)." },
    { q: "What are the MahaRERA numbers for Park Titan?", a: "Phase 1: P52100028049, Phase 2: P52100030567, Phase 5: P52100047702." },
    { q: "What construction technology is used?", a: "Monolithic Mivan aluminum formwork RCC across all 18 G+23 towers." }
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

export async function onRequestHead() {
  return new Response(null, {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
      "X-Robots-Tag": "all"
    }
  });
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const topic = (url.searchParams.get("topic") || "all").toLowerCase();

  let payload;
  if (topic !== "all" && KNOWLEDGE_BASE[topic]) {
    payload = {
      source: "https://purpleparktitan.com/",
      topic,
      data: KNOWLEDGE_BASE[topic]
    };
  } else {
    payload = {
      source: "https://purpleparktitan.com/",
      topic: "all",
      data: KNOWLEDGE_BASE
    };
  }

  return new Response(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
      "X-Robots-Tag": "all"
    }
  });
}
