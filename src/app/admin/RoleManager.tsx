'use client';
import {useCallback,useEffect,useState} from 'react';
import type {PermissionRole} from '../../lib/cms-types';
type Call=<T>(action:string,body?:unknown)=>Promise<T>;
type Edit={id?:string;name:string;description:string;permissions:string[]};
const blank=():Edit=>({name:'',description:'',permissions:[]});
export default function RoleManager({call}:{call:Call}){
 const [rows,setRows]=useState<PermissionRole[]>([]),[grants,setGrants]=useState<Record<string,string>>({}),[edit,setEdit]=useState<Edit>(blank),[saving,setSaving]=useState(false),[message,setMessage]=useState('');
 const reload=useCallback(async()=>{const [roles,labels]=await Promise.all([call<PermissionRole[]>('roles'),call<Record<string,string>>('permissions')]);setRows(roles);setGrants(labels);},[call]);
 useEffect(()=>{void reload().catch(e=>setMessage(String(e)));},[reload]);
 async function save(){setSaving(true);setMessage('');try{await call('roles/save',edit);await reload();setEdit(blank());setMessage('Role saved. Existing users assigned this role must sign in again to get the new permissions.');}catch(e){setMessage(e instanceof Error?e.message:'Could not save role.');}finally{setSaving(false);}}
 async function remove(id:string){if(!window.confirm('Delete this role? Only unassigned roles can be removed.'))return;setSaving(true);setMessage('');try{await call('roles/delete',{id});await reload();setMessage('Role deleted.');}catch(e){setMessage(e instanceof Error?e.message:'Could not delete role.');}finally{setSaving(false);}}
 return <div className="cms-panel"><h2>Custom roles and permissions</h2><p>Only Super Administrators can create, edit, delete or assign custom roles. Website staff accounts use these permissions; library card accounts never inherit them.</p>
 {message&&<p role="status">{message}</p>}
 <form onSubmit={e=>{e.preventDefault();void save();}}>
 <label>Role name<input required maxLength={80} value={edit.name} onChange={e=>setEdit({...edit,name:e.target.value})} placeholder="e.g. Genealogy Volunteer"/></label>
 <label>Description<input maxLength={400} value={edit.description} onChange={e=>setEdit({...edit,description:e.target.value})}/></label>
 <fieldset><legend>Allowed actions</legend>{Object.entries(grants).filter(([key])=>key!=='roles.manage').map(([key,label])=><label key={key} className="cms-check"><input type="checkbox" checked={edit.permissions.includes(key)} onChange={e=>setEdit(v=>({...v,permissions:e.target.checked?[...v.permissions,key]:v.permissions.filter(p=>p!==key)}))}/><span><strong>{key}</strong><small style={{display:'block'}}>{label}</small></span></label>)}</fieldset>
 <div className="cms-row"><button className="action" disabled={saving}>{edit.id?'Update role':'Create role'}</button><button type="button" onClick={()=>setEdit(blank())}>Clear</button></div>
 </form><hr/><h2>Saved roles</h2>
 {!rows.length&&<p>No custom roles yet.</p>}{rows.map(r=><div className="cms-block" key={r.id}><strong>{r.name}</strong><p>{r.description||'No description'} · {r.permissions.length} permissions</p><div className="cms-row"><button onClick={()=>setEdit({...r})}>Edit</button><button className="danger" disabled={saving} onClick={()=>void remove(r.id)}>Delete</button></div></div>)}
 </div>;
}
