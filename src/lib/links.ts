import { safeLink } from './cms-types';
export const catalogUrl='https://catalog.fairviewoklibrary.org/';
export function obitsUrl(){const url=process.env.OBITUARY_SITE_URL||'';return /^https?:\/\//i.test(url)&&safeLink(url)?url.replace(/\/$/,''):'';}
