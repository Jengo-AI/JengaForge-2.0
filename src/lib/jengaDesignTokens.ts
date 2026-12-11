export const DESIGN_TOKEN_FIELDS = [
  { key: "background", label: "Background", kind: "color" },
  { key: "foreground", label: "Text", kind: "color" },
  { key: "accent", label: "Accent", kind: "color" },
  { key: "onAccent", label: "Text on accent", kind: "color" },
  { key: "spacing", label: "Spacing (px)", kind: "size" },
  { key: "radius", label: "Corner radius (px)", kind: "size" },
] as const;

type TokenKey = typeof DESIGN_TOKEN_FIELDS[number]["key"];
export type DesignTokenInputs = Record<TokenKey, string>;
export const DESIGN_TOKEN_PRESETS: Record<string, DesignTokenInputs> = {
  "Jengo": { background: "#FAF9F5", foreground: "#0A0A0A", accent: "#FFD100", onAccent: "#0A0A0A", spacing: "16", radius: "8" },
  "Dark console": { background: "#151515", foreground: "#F5F5F0", accent: "#8CF2CF", onAccent: "#121212", spacing: "16", radius: "6" },
  "Editorial": { background: "#F5F1EA", foreground: "#24324A", accent: "#30588D", onAccent: "#FFFFFF", spacing: "24", radius: "2" },
};

export type TokenFormat = "css" | "tailwind" | "json";
export const TOKEN_FORMATS: Record<TokenFormat, string> = {
  css: "CSS variables",
  tailwind: "Tailwind v4 theme",
  json: "Design tokens JSON",
};

export function compileDesignTokens(input: DesignTokenInputs, format: TokenFormat) {
  const errors: Partial<Record<TokenKey, string>> = {};
  const values = {} as DesignTokenInputs;
  for (const { key, kind } of DESIGN_TOKEN_FIELDS) {
    const value = input[key].trim();
    if (kind === "color") {
      if (!/^#[\da-fA-F]{6}$/.test(value)) errors[key] = "Enter a six-digit hex color, e.g. #FFD100.";
      else values[key] = value.toUpperCase();
    } else if (!/^\d{1,2}$/.test(value) || Number(value) > 64) {
      errors[key] = "Enter a whole number from 0 to 64.";
    } else {
      values[key] = `${Number(value)}px`;
    }
  }
  if (Object.keys(errors).length) return { errors, values: null, output: null };

  const colors = {
    background: values.background,
    foreground: values.foreground,
    accent: values.accent,
    "on-accent": values.onAccent,
  };
  const variables = Object.entries(colors).map(([name, value]) =>
    `  --${format === "tailwind" ? "color-" : ""}jenga-${name}: ${value};`
  );
  const output = format === "json"
    ? JSON.stringify({
      color: Object.fromEntries(Object.entries(colors).map(([key, value]) => [key, { type: "color", value }])),
      layout: {
        spacing: { type: "dimension", value: values.spacing },
        radius: { type: "dimension", value: values.radius },
      },
    }, null, 2) + "\n"
    : [
      format === "tailwind" ? "@theme {" : ":root {",
      ...variables,
      format === "tailwind" ? `  --spacing-jenga: ${values.spacing};` : `  --jenga-spacing: ${values.spacing};`,
      format === "tailwind" ? `  --radius-jenga: ${values.radius};` : `  --jenga-radius: ${values.radius};`,
      "}", "",
    ].join("\n");
  return { errors, values, output };
}

export function downloadDesignTokens(output: string, format: TokenFormat) {
  const url = URL.createObjectURL(new Blob([output], { type: format === "json" ? "application/json" : "text/css" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = format === "tailwind" ? "jenga-theme.css" : `jenga-tokens.${format}`;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
