'use client';
import {useEffect,useState} from 'react';
import StaffDetailsFields from '../../../components/StaffDetailsFields';
import {staffUrl,type Staff} from '../../../lib/cms-types';

async function call<T>(body?:Partial<Staff>):Promise<T>{
  const response=await fetch('/api/cms/staff/mine',body===undefined?{cache:'no-store'}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const result=await response.json();
  if(!response.ok)throw Error(result.error||'Could not load your staff profile.');
  return result as T;
}
export default function MyStaffProfile(){
  const [profile,setProfile]=useState<Staff|null>(null),[saving,setSaving]=useState(false),[message,setMessage]=useState('');
  useEffect(()=>{let active=true;call<Staff|null>().then(value=>{if(active)setProfile(value);}).catch(()=>{});return()=>{active=false;};},[]);
  if(!profile)return null;
  async function save(){if(!profile)return;setSaving(true);setMessage('');try{const updated=await call<Staff>(profile);setProfile(updated);setMessage('Your staff profile has been saved.');}catch(e){setMessage(e instanceof Error?e.message:'Could not save.');}finally{setSaving(false);}}
  return <section className="my-staff-profile" aria-labelledby="my-staff-heading">
    <div className="my-staff-heading"><div><span className="kicker">MY PUBLIC PROFILE</span><h2 id="my-staff-heading">Edit your library staff bio</h2><p>Your library position and photo are managed by an administrator. You can update the content below at any time.</p></div>{profile.status==='published'&&<a className="text-link" href={staffUrl(profile)}>View public page ↗</a>}</div>
    {message&&<p role="status" className="cms-message">{message}</p>}
    <form onSubmit={e=>{e.preventDefault();void save();}}>
      <StaffDetailsFields value={profile} onChange={patch=>setProfile(old=>old?{...old,...patch}:old)} disabled={saving}/>
      <button type="submit" className="action" disabled={saving}>{saving?'Saving…':'Save my profile'}</button>
    </form>
  </section>;
}
