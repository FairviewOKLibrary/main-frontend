export const catalogUrl='https://catalog.fairviewoklibrary.org/';
export const defaultObitsUrl = 'https://obits.fairviewoklibrary.org';
export function obitsUrl(value = process.env.OBITUARY_SITE_URL || ''): string {
  try {
    const url = new URL(value.trim());
    if (url.protocol === 'https:' && !url.username && !url.password &&
        url.pathname === '/' && !url.search && !url.hash) return url.origin;
  } catch { /* Fall back to the known public collection. */ }
  return defaultObitsUrl;
}

// Always link directly to the public RaceScorer results, never the admin dashboard.
export const raceResultsUrl = 'https://racer.fairviewoklibrary.org/results';
export function raceResultsHref() { return raceResultsUrl; }
