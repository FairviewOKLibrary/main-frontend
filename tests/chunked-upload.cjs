'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const os=require('node:os');
const ts=require('typescript');
const source=fs.readFileSync(path.join(__dirname,'../src/lib/chunked-pdf-upload.ts'),'utf8');
const output=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});
assert.deepEqual(output.diagnostics?.filter(d=>d.category===ts.DiagnosticCategory.Error),[]);
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'fcl-pdf-client-'));
fs.writeFileSync(path.join(temp,'chunked.js'),output.outputText);
const {uploadPdfInChunks}=require(path.join(temp,'chunked.js'));
fs.rmSync(temp,{recursive:true,force:true});
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');

test('the browser sends PDFs in verified 10 MiB pieces and finalizes metadata',async()=>{
 const previousFetch=globalThis.fetch,previousSession=globalThis.sessionStorage;
 const storage=new Map();globalThis.sessionStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
 const bytes=Buffer.alloc(10*1024*1024+1337,0x20);bytes.write('%PDF-1.7\n');
 const file=new File([bytes],'scanned yearbook.pdf',{lastModified:1750000000000,type:'application/pdf'});
 const uploads=new Map();const id='01234567-1234-4234-8234-0123456789ab';const lengths=[];let completed;
 globalThis.fetch=async(uri,opts={})=>{
  const url=String(uri);
  if(url.endsWith('/start')){assert.equal(JSON.parse(opts.body).size,bytes.length);return Response.json({uploadId:id,chunkSize:10*1024*1024,totalChunks:2,received:[]},{status:201});}
  if(url.endsWith('/complete')){completed=JSON.parse(opts.body);return Response.json({ok:true},{status:202});}
  const chunk=url.match(/\/chunks\/(\d+)$/);
  if(chunk){const buffer=Buffer.from(await opts.body.arrayBuffer());assert.equal(opts.headers['x-chunk-sha256'],sha(buffer));lengths.push(buffer.length);uploads.set(Number(chunk[1]),buffer);return Response.json({ok:true});}
  throw Error('Unexpected request '+url);
 };
 try{
  const progress=[];
  await uploadPdfInChunks(file,{title:'Scanned Yearbook',description:'',categories:'Yearbooks',year:'1947',ocrEnabled:true},v=>progress.push(v));
  assert.deepEqual(lengths.sort((a,b)=>a-b),[1337,10*1024*1024]);
  assert.deepEqual(Buffer.concat([uploads.get(0),uploads.get(1)]),bytes);
  assert.equal(completed.title,'Scanned Yearbook');
  assert.equal(completed.ocrEnabled,true);
  assert.equal(progress.at(-1),100);
  assert.equal(storage.size,0);
 }finally{globalThis.fetch=previousFetch;globalThis.sessionStorage=previousSession;}
});

test('footer exposes exact library address, map URL and click-to-call telephone',()=>{
 const footer=fs.readFileSync(path.join(__dirname,'../src/components/Footer.tsx'),'utf8');
 assert.match(footer,/115 S\. 6th Ave/);assert.match(footer,/Fairview, Oklahoma 73737/);
 assert.match(footer,/www\.google\.com\/maps\/search/);
 assert.match(footer,/tel:\+15802272190/);assert.match(footer,/580-227-2190/);
});
