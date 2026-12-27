export type Level = "easy" | "medium" | "hard" | "extreme" | "agony" | "custom";

export interface Settings {
  level: Level;
  speed: number;
  size: string;
  customSize: number;
  beats: number;
  pairGap: number;
  beatGap: number;
}

const DEFAULT_CUSTOM_SIZE = 20;

const preset = (level: Level, speed: number, size: string, beats: number, pairGap: number, beatGap: number): Settings => ({ level, speed, size, customSize: DEFAULT_CUSTOM_SIZE, beats, pairGap, beatGap });

const PRESETS: Record<Exclude<Level, "custom">, Settings> = {
  easy: preset("easy", 10, "large", 16, 800, 2000),
  medium: preset("medium", 6, "medium", 16, 400, 1400),
  hard: preset("hard", 4.5, "medium", 24, 300, 500),
  extreme: preset("extreme", 2.5, "medium", 32, 200, 500),
  agony: preset("agony", 1, "small", 32, 150, 500),
};

// What the page uses when the link has no settings (the original startup values).
const DEFAULTS = preset("medium", 6, "medium", 16, 800, 2000);

export function readSharedSettings(search: string): Settings {
  const params = new URLSearchParams(search);
  const level = params.get("level") ?? "";

  if (Object.prototype.hasOwnProperty.call(PRESETS, level)) {
    return PRESETS[level as keyof typeof PRESETS];
  }
  if (level !== "custom") return DEFAULTS;

  // Links can be hand-edited, so keep every value inside a sensible range.
  const num = (key: string, min: number, max: number, fallback: number) => {
    const raw = params.get(key);
    const value = Number(raw);
    return raw && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
  };
  const size = params.get("size") ?? "";

  return {
    level: "custom",
    speed: num("speed", 1, 10, DEFAULTS.speed),
    size: ["small", "medium", "large", "custom"].includes(size) ? size : DEFAULTS.size,
    customSize: num("scale", 0, 100, DEFAULTS.customSize),
    beats: Math.round(num("beats", 3, 60, DEFAULTS.beats)),
    pairGap: num("pair", 150, 800, DEFAULTS.pairGap),
    beatGap: num("gap", 500, 2000, DEFAULTS.beatGap),
  };
}

export function buildShareUrl(settings: Settings): string {
  // The slider value only matters while the custom size is selected.
  const s = settings.size === "custom" ? settings : { ...settings, customSize: DEFAULT_CUSTOM_SIZE };
  const url = new URL(window.location.href);
  url.hash = "";
  // Only use the short preset form if the values really match it. On a fresh page
  // "Normal" is highlighted but the beat gaps differ from the Normal button's.
  const preset = s.level === "custom" ? undefined : PRESETS[s.level];
  const matches = preset && (["speed", "size", "beats", "pairGap", "beatGap"] as const).every((key) => preset[key] === s[key]);
  url.search = new URLSearchParams(
    !matches ? { level: "custom", speed: String(s.speed), size: s.size, beats: String(s.beats), pair: String(s.pairGap), gap: String(s.beatGap), ...(s.size === "custom" ? { scale: String(Math.round(s.customSize * 100) / 100) } : {}) } : { level: s.level },
  ).toString();
  // Untouched startup settings need no parameters at all.
  if (JSON.stringify(s) === JSON.stringify(DEFAULTS)) url.search = "";
  return url.toString();
}
