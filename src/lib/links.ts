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

// Public URL only: never point visitors at the protected scoring dashboard.
export function raceResultsUrl(value = process.env.RACE_RESULTS_URL || ''): string | null {
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'https:' || url.username || url.password ||
        url.pathname.replace(/\/+$/, '') !== '/results' || url.search || url.hash) return null;
    url.pathname = '/results';
    return url.href;
  } catch { return null; }
}
export function raceResultsHref() { return raceResultsUrl() || '/race-results'; }
