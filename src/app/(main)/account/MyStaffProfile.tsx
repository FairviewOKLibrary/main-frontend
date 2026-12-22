'use client';
import {useEffect,useState} from 'react';
import StaffDetailsFields from '../../../components/StaffDetailsFields';
import {staffUrl,type Staff} from '../../../lib/cms-types';

type Personal=Pick<Staff,'bio'|'favoriteBook'|'interests'|'socialLinks'>;
async function call<T>(body?:Personal):Promise<T>{
  const response=await fetch('/api/cms/staff/mine',body===undefined?{cache:'no-store'}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const result=await response.json();
  if(!response.ok)throw Error(result.error||'Could not load your staff profile.');
  return result as T;
}
function editingValues(profile:Staff):Personal {
  const source=profile.pendingChanges||profile;
  return {bio:source.bio||'',favoriteBook:source.favoriteBook||'',interests:source.interests||'',socialLinks:source.socialLinks||[]};
}
export default function MyStaffProfile(){
  const [profile,setProfile]=useState<Staff|null>(null);
  const [draft,setDraft]=useState<Personal|null>(null);
  const [loading,setLoading]=useState(true),[saving,setSaving]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState('');
  useEffect(()=>{let active=true;call<Staff|null>().then(value=>{if(active){setProfile(value);setDraft(value?editingValues(value):null);}}).catch(e=>{if(active)setError(e instanceof Error?e.message:'Unable to load your staff profile.');}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[]);
  async function save(){if(!draft)return;setSaving(true);setMessage('');setError('');try{
    const updated=await call<Staff>(draft);
    setProfile(updated);setDraft(editingValues(updated));
    setMessage('Your changes were submitted for review. They will appear on the public website after approval.');
  }catch(e){setError(e instanceof Error?e.message:'Could not submit changes.');}finally{setSaving(false);}}
  if(loading)return <section className="my-staff-profile"><h2>My staff profile</h2><p>Loading your staff profile…</p></section>;
  if(error&&!profile)return <section className="my-staff-profile"><h2>My staff profile</h2><p role="alert">{error}</p></section>;
  if(!profile||!draft)return <section className="my-staff-profile"><h2>My staff profile</h2><p>Your account is not linked to a staff profile yet. Ask a Super Admin to open <strong>Admin → Staff profiles</strong>, edit your staff record and select your website account under <strong>Link to an existing website account</strong>.</p></section>;
  return <section className="my-staff-profile" aria-labelledby="my-staff-heading">
    <div className="my-staff-heading"><div><span className="kicker">MY STAFF PROFILE</span><h2 id="my-staff-heading">Update your library staff bio</h2><p>Signed in as {profile.name} ({profile.role}). You may propose changes to your biography, favorite book, interests and public social links. Your name, position, photograph and publication status are managed by the library administrator.</p></div>{profile.status==='published'&&<a className="text-link" href={staffUrl(profile)}>View public page ↗</a>}</div>
    {profile.pendingChanges&&<p className="my-staff-review-note" role="status"><strong>Changes awaiting approval.</strong> You can edit and resubmit your pending biography below. Your public profile continues to show the previously approved information until a reviewer publishes your changes.</p>}
    {!profile.pendingChanges&&<p className="my-staff-review-note">Changes you submit are sent to a Super Admin for review before going live.</p>}
    {message&&<p role="status" className="cms-message">{message}</p>}
    {error&&<p role="alert" className="cms-message">{error}</p>}
    <form onSubmit={e=>{e.preventDefault();void save();}}>
      <StaffDetailsFields value={draft} onChange={patch=>setDraft(old=>old?{...old,...patch}:old)} disabled={saving}/>
      <button type="submit" className="action" disabled={saving}>{saving?'Submitting…':profile.pendingChanges?'Update my submission':'Submit changes for approval'}</button>
    </form>
  </section>;
}
