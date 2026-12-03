// Category keys (we use CSS variables for actual color values)
export const CATEGORY_COLOR_KEYS = [
  'emerald',
  'blue',
  'purple',
  'amber',
  'red',
  'sky',
  'pink',
  'fuchsia',
  'lime',
  'orange',
] as const;

export type CategoryColorKey = (typeof CATEGORY_COLOR_KEYS)[number];

// Convert old hex colors to new color keys for migration
export const COLOR_MIGRATION_MAP: Record<string, CategoryColorKey> = {
  '#10b981': 'emerald',
  '#3b82f6': 'blue',
  '#8b5cf6': 'purple',
  '#f59e0b': 'amber',
  '#ef4444': 'red',
  '#14b8a6': 'sky',
  '#ec4899': 'pink',
  '#6366f1': 'fuchsia',
  '#84cc16': 'lime',
  '#f97316': 'orange',
};

// Keys we replaced because they looked too close to their neighbours
// (teal next to emerald, indigo next to blue). Old saved projects still use them.
const RENAMED_COLOR_KEYS: Record<string, CategoryColorKey> = {
  teal: 'sky',
  indigo: 'fuchsia',
};

/** Map any saved colour key (including retired ones) to a current key. */
export function normalizeColorKey(key: string | undefined): CategoryColorKey {
  if (key && (CATEGORY_COLOR_KEYS as readonly string[]).includes(key)) {
    return key as CategoryColorKey;
  }
  return (key && RENAMED_COLOR_KEYS[key]) || 'blue';
}

/** CSS colour for a project's colour key, read from the --category-* theme variables. */
export function categoryColor(key: CategoryColorKey, opacity = 1) {
  return `oklch(var(--category-${normalizeColorKey(key)}) / ${opacity})`;
}
