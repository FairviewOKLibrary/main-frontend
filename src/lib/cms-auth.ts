import { createHmac, createHash, timingSafeEqual, randomBytes } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
const cookie='fcl_cms_session';
const password=()=>process.env.CMS_ADMIN_PASSWORD||'';
const secret=()=>process.env.CMS_SESSION_SECRET||'';
export const configured=()=>password().length>=12&&secret().length>=32;
const digest=(s:string)=>createHash('sha256').update(s).digest();
export const passwordMatches=(s:string)=>configured()&&timingSafeEqual(digest(s),digest(password()));
const sign=(s:string)=>createHmac('sha256',secret()).update(s).digest('hex');
export function authenticated(req:NextRequest){if(!configured())return false; const raw=req.cookies.get(cookie)?.value||'';const parts=raw.split('.');if(parts.length!==3)return false;const [expiry,nonce,mac]=parts;return /^\d+$/.test(expiry)&&Number(expiry)>Date.now()&&/^[a-f0-9]{64}$/.test(mac)&&timingSafeEqual(digest(mac),digest(sign(`${expiry}.${nonce}`)));}
export function setSession(res:NextResponse,active:boolean){const payload=`${Date.now()+8*3600000}.${randomBytes(24).toString('hex')}`;res.cookies.set(cookie,active?`${payload}.${sign(payload)}`:'',{httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',path:'/',maxAge:active?8*3600:0});return res;}
export function validOrigin(req:NextRequest){try{const origin=new URL(req.headers.get('origin')||''); const expected=process.env.CMS_PUBLIC_ORIGIN; return expected?origin.origin===new URL(expected).origin:origin.host===req.headers.get('host');}catch{return false;}}
