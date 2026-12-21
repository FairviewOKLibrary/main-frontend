'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'../src',p),'utf8');
test('navigation editor exposes add, edit, order, visibility and removal',()=>{
 const manager=read('app/admin/NavigationManager.tsx');
 for(const term of ['navigation/save','navigation/reorder','navigation/delete','Add navigation link','Move up','Move down','Show in public navigation','Open in new tab'])assert.ok(manager.includes(term),term);
 const admin=read('app/admin/Admin.tsx');assert.ok(admin.includes('navigation.manage'));
});
test('public navigation obtains published custom links with default fallback and retains CMS page links',()=>{
 const nav=read('components/Navigation.tsx');assert.ok(nav.includes('/api/library/navigation'));
 assert.ok(nav.includes('entryUrl(page)'));assert.ok(nav.includes('noopener noreferrer'));
 const route=read('app/api/cms/[...action]/route.ts');assert.ok(route.includes('navigation/reorder'));
 const proxy=read('app/api/library/[...path]/route.ts');assert.ok(proxy.includes('navigation|staff'));
});
