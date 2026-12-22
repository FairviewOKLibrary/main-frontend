import type {Block} from './builder';
export type {Block} from './builder';
export type Entry = { id: string; ownerId?:string|null; kind: 'page' | 'post'; title: string; slug: string; summary: string; status: 'draft' | 'published'; nav: boolean; blocks: Block[]; updated: string; publishedAt?: string };
export type Media = { id: string; name: string; type: string; size: number; created: string };
export type Store = { entries: Entry[]; media: Media[]; staff?: Staff[]; documents?: ArchiveDoc[]; categories?: Category[]; user?: Account };
export const entryUrl = (e: Entry) => e.kind === 'post' ? `/blog/${e.slug}` : e.slug === 'home' ? '/' : `/${e.slug}`;
export function safeLink(value: string) { return /^\/(?![\\/])[^\\\s]*$/.test(value) || /^https?:\/\/[^\s\\]+$/i.test(value); }
export type StaffSocialLink = {label:string;url:string};
export type StaffPendingChanges={bio:string;favoriteBook:string;interests:string;socialLinks:StaffSocialLink[];submissionId:string;submittedAt:string};
export type Staff = {id:string; slug?:string; pendingChanges?:StaffPendingChanges|null; name:string; role:string; bio:string; photo:string; order:number; status:'draft'|'published';favoriteBook?:string;interests?:string;socialLinks?:StaffSocialLink[];accountId?:string|null};
export const staffUrl=(profile:Pick<Staff,'id'|'slug'>)=>`/meet-the-staff/${profile.slug||profile.id}`;
export type ArchiveDoc = {ocrEnabled?:boolean;id:string; title:string; description:string; status:'draft'|'published'; ocr:'queued'|'processing'|'ready'|'failed'; created:string; pages:number; error?:string; categories?:string[]; year?:number|null};
export type PublicDoc = Pick<ArchiveDoc,'id'|'title'|'description'|'created'|'pages'|'categories'|'year'> & {url:string;matches:{page:number;snippet:string}[]};

export type Role="super_admin"|"admin"|"moderator"|"blogger"|"user";
export type Account={id:string;username:string;name:string;role:Role;active:boolean;customRoleId?:string|null;permissions?:string[];roleLabel?:string};
export type Category={id:string;name:string};

export type PermissionRole={id:string;name:string;description:string;permissions:string[]};

export type NavigationLink={id:string;label:string;href:string;position:number;visible:boolean;newTab:boolean};
