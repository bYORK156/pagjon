import { getSiteUrl } from "@/lib/constants";

const PRIVATE_PATHS = [
  "/admin",
  "/admin/",
  "/gerer",
  "/gerer/",
  "/offline",
  "/api/",
];

const PUBLIC_API_ALLOWS = ["/api/mcp", "/.well-known/"];

const AI_AND_SEARCH_BOTS = [
  "Googlebot",
  "Google-Extended",
  "Bingbot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "PerplexityBot",
  "ClaudeBot",
  "Applebot",
];

function buildRulesBlock(userAgent: string, includeContentSignal: boolean): string {
  const lines = [
    `User-agent: ${userAgent}`,
    ...(includeContentSignal
      ? ["Content-Signal: search=yes, ai-input=yes, ai-train=yes"]
      : []),
    "Allow: /",
    ...PUBLIC_API_ALLOWS.map((p) => `Allow: ${p}`),
    ...PRIVATE_PATHS.map((p) => `Disallow: ${p}`),
  ];
  return lines.join("\n");
}

export function GET() {
  const siteUrl = getSiteUrl();

  const blocks = [
    ...AI_AND_SEARCH_BOTS.map((bot) => buildRulesBlock(bot, false)),
    buildRulesBlock("*", true),
    `Host: ${siteUrl}`,
    `Sitemap: ${siteUrl}/sitemap.xml`,
  ];

  const body = `${blocks.join("\n\n")}\n`;

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
