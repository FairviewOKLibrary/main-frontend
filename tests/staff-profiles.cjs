'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');
const root=path.resolve(__dirname,'../src');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
test('global footer retains library address and phone and adds fax',()=>{
  const footer=read('components/Footer.tsx');
  assert.match(footer,/115 S\. 6th Ave/);assert.match(footer,/580-227-2190/);
  assert.match(footer,/\(580\) 209-4696/);
  assert.match(footer,/maps\/search/);
});
test('staff directory links to dedicated profile pages, without full biographies',()=>{
  const directory=read('app/(main)/meet-the-staff/page.tsx');
  const details=read('app/(main)/meet-the-staff/[id]/page.tsx');
  assert.match(directory,/staffUrl\(person\)/);
  assert.doesNotMatch(directory,/\{person\.bio\}/);
  assert.match(details,/person\.bio/);assert.match(details,/person\.socialLinks/);
  assert.match(details,/person\.favoriteBook/);
});
test('staff self-service and public profile routes are allowlisted',()=>{
  assert.match(read('app/api/cms/[...action]/route.ts'),/staff\/mine/);
  assert.match(read('app/api/library/[...path]/route.ts'),/staff\\\//);
  assert.match(read('app/(main)/account/page.tsx'),/MyStaffProfile/);
});
