'use client';
import {useEffect,useState} from 'react';
import type {Account,Role,PermissionRole} from '../../lib/cms-types';
type Call=<T>(action:string,body?:unknown)=>Promise<T>;
type Edit=Omit<Account,'id'>&{id?:string;password:string};
const blank=():Edit=>({username:'',name:'',role:'user',customRoleId:null,active:true,password:''});
export default function Accounts({call,actor}:{call:Call;actor:Account}){
 const [rows,setRows]=useState<Account[]>([]),[custom,setCustom]=useState<PermissionRole[]>([]),[edit,setEdit]=useState<Edit>(blank),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 const superAdmin=actor.role==='super_admin';const roles:Role[]=superAdmin?['super_admin','admin','moderator','blogger','user']:['moderator','blogger','user'];
 useEffect(()=>{call<Account[]>('accounts').then(setRows).catch(e=>setMessage(e.message));call<PermissionRole[]>('roles').then(setCustom).catch(()=>{});},[call]);
 async function save(){setBusy(true);setMessage('');try{await call('accounts/save',edit);setRows(await call<Account[]>('accounts'));setEdit(blank());setMessage('Account saved.');}catch(e){setMessage(e instanceof Error?e.message:'Save failed.');}finally{setBusy(false);}}
 const selection=edit.customRoleId?'custom:'+edit.customRoleId:edit.role;
 return <div className="cms-panel"><h2>{edit.id?'Edit account':'Create account'}</h2><p>Choose a built-in role or, as a Super Admin, assign a custom role. Existing role changes sign the user out so new permissions take effect.</p>
 <form onSubmit={e=>{e.preventDefault();void save();}}>
 <label>Display name<input required maxLength={160} value={edit.name} onChange={e=>setEdit({...edit,name:e.target.value})}/></label>
 <label>Username<input required minLength={3} maxLength={80} pattern="[a-zA-Z0-9][a-zA-Z0-9._\-]{2,79}" value={edit.username} onChange={e=>setEdit({...edit,username:e.target.value})}/></label>
 <label>Role<select disabled={edit.id===actor.id} value={selection} onChange={e=>{const v=e.target.value;setEdit({...edit,role:(v.startsWith('custom:')?'user':v) as Role,customRoleId:v.startsWith('custom:')?v.slice(7):null});}}>
 {roles.map(r=><option key={r} value={r}>{r.replace('_',' ')}</option>)}{superAdmin&&custom.map(r=><option key={r.id} value={'custom:'+r.id}>Custom: {r.name}</option>)}
 </select></label>
 <label>{edit.id?'New password (leave blank to keep current)':'Initial password (at least 12 characters)'}<input type="password" autoComplete="new-password" disabled={edit.id===actor.id} required={!edit.id} minLength={12} maxLength={128} value={edit.password} onChange={e=>setEdit({...edit,password:e.target.value})}/></label>
 <label className="cms-check"><input type="checkbox" checked={edit.active} disabled={edit.id===actor.id} onChange={e=>setEdit({...edit,active:e.target.checked})}/> Active account</label>
 <div className="cms-row"><button className="action" disabled={busy}>Save account</button><button type="button" onClick={()=>setEdit(blank())}>New / clear</button></div>
 </form>{message&&<p role="status">{message}</p>}<hr/><h2>Individual accounts</h2>
 {rows.map(a=><div className="cms-block" key={a.id}><strong>{a.name} · {a.username}</strong><p>{a.roleLabel||a.role.replace('_',' ')} · {a.active?'Active':'Disabled'}</p><button onClick={()=>setEdit({...a,password:''})}>Edit account</button></div>)}
 </div>;
}
