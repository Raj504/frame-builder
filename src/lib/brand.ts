// Real HH Goa 2026 brand palette, pulled from hhgoa.com's computed styles.
export const BRAND = {
  green: "#0B6839",
  greenDark: "#063A20",
  yellow: "#FEE101",
  pink: "#FF0080",
  cream: "#FFFBE8",
  black: "#000000",
  white: "#FFFFFF",
} as const;

export const EVENT = {
  name: "HH GOA",
  full: "Hacker House Goa 2026",
  dates: "28–31 OCT 2026",
  location: "GOA, INDIA",
  hashtag: "#FrameInGoa",
  hashtag2: "#HHGoa2026",
  tagline: "LESS NOISE. MORE SIGNAL.",
} as const;

// Keyword -> RPG-flavored builder class. Checked in order, first match wins.
const CLASS_RULES: Array<[RegExp, string]> = [
  [/\bfull ?stack\b/i, "Fullstack Ronin"],
  [/\b(ai|ml|llm|gpt|genai|machine ?learning|deep ?learning)\b/i, "AI Whisperer"],
  [/\b(front ?end|react|vue|next ?\.?js|ui developer|css)\b/i, "Frontend Alchemist"],
  [/\b(back ?end|api|server|node|django|flask|golang|\bgo\b)\b/i, "Backend Berserker"],
  [/\b(design|figma|ux|ui\/ux|product design)\b/i, "Design Bard"],
  [/\b(product|\bpm\b|founder)\b/i, "Product Paladin"],
  [/\b(devops|infra|cloud|sre|kubernetes|docker)\b/i, "DevOps Druid"],
  [/\b(web3|blockchain|solidity|smart contract|crypto)\b/i, "Chain Mystic"],
  [/\b(mobile|ios|android|flutter|swift|kotlin)\b/i, "Mobile Nomad"],
  [/\b(data|analytics|sql|scientist)\b/i, "Data Oracle"],
  [/\b(security|hacker|pentest|red ?team|infosec)\b/i, "Shadow Breaker"],
  [/\b(game|unity|unreal)\b/i, "Game Conjurer"],
  [/\b(hardware|iot|embedded|robotics)\b/i, "Circuit Shaman"],
];

// Fallback pool, on-brand with the "Less Noise. More Signal." tagline.
const FALLBACK_CLASSES = [
  "Signal Hunter",
  "Terminal Nomad",
  "Midnight Shipper",
  "Chaos Engineer",
  "Sandbox Rebel",
  "Noise Canceller",
  "Build Sorcerer",
  "Ship-It Ronin",
];

function hashString(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) {
    h = (h << 5) - h + input.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

export function generateBuilderClass(stackOrRole: string, seed: string): string {
  const text = stackOrRole.trim();
  if (text) {
    for (const [rule, label] of CLASS_RULES) {
      if (rule.test(text)) return label;
    }
  }
  const idx = hashString(seed + text) % FALLBACK_CLASSES.length;
  return FALLBACK_CLASSES[idx];
}

// Terminal-style build ID, e.g. BUILD::0x9F3C — distinct from the plain
// numeric "#HH-GOA-1234" IDs already floating around on the leaderboard.
export function generateBuilderId(seed: string): string {
  const h = hashString(seed + Date.now().toString());
  const hex = (h % 0xffff).toString(16).toUpperCase().padStart(4, "0");
  return `0x${hex}`;
}
