import type { PromptListing } from "../types/jenga.ts";

export type PromptCatalogFacets = {
  category: "All" | PromptListing["category"];
  query: string;
  availability: "all" | "unlocked" | "preview";
  sort: "default" | "price-low" | "price-high" | "title";
};

export function filterPromptCatalog(listings: PromptListing[], facets: PromptCatalogFacets) {
  const tokens = facets.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const result = listings.filter((item) => {
    if (facets.category !== "All" && item.category !== facets.category) return false;
    if (facets.availability === "unlocked" && !item.owned) return false;
    if (facets.availability === "preview" && item.owned) return false;
    const searchable = [item.title, item.summary, item.author, item.category].join(" ").toLowerCase();
    return tokens.every((word) => searchable.includes(word));
  });
  if (facets.sort === "price-low") result.sort((a, b) => a.priceKes - b.priceKes);
  if (facets.sort === "price-high") result.sort((a, b) => b.priceKes - a.priceKes);
  if (facets.sort === "title") result.sort((a, b) => a.title.localeCompare(b.title));
  return result;
}

export function selectVisiblePrompt(listings: PromptListing[], selectedId: string | null) {
  return listings.find(({ id }) => id === selectedId) ?? listings[0] ?? null;
}
