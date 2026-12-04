export type Block = { type: 'heading' | 'text' | 'image' | 'link'; text: string; url?: string };
export type Entry = { id: string; kind: 'page' | 'post'; title: string; slug: string; summary: string; status: 'draft' | 'published'; nav: boolean; blocks: Block[]; updated: string; publishedAt?: string };
export type Media = { id: string; name: string; type: string; size: number; created: string };
export type Store = { entries: Entry[]; media: Media[] };
export const entryUrl = (e: Entry) => e.kind === 'post' ? `/blog/${e.slug}` : e.slug === 'home' ? '/' : `/${e.slug}`;
export function safeLink(value: string) { return /^\/(?![\\/])[^\\\s]*$/.test(value) || /^https?:\/\/[^\s\\]+$/i.test(value); }
