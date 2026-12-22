'use client';
import {useEffect,useRef,useState} from 'react';
import StaffDetailsFields from '../../components/StaffDetailsFields';
import {staffUrl,type Staff,type Store,type Account} from '../../lib/cms-types';

type Call=<T>(action:string,body?:unknown)=>Promise<T>;
type StaffDraft=Omit<Staff,'id'>&{id?:string};
const blank=():StaffDraft=>({name:'',role:'',bio:'',photo:'',order:0,status:'draft',favoriteBook:'',interests:'',socialLinks:[],accountId:null});

export default function StaffManager({store,call,refresh,canReview=false}:{store:Store;call:Call;refresh:()=>Promise<void>;canReview?:boolean}){
  const [draft,setDraft]=useState<StaffDraft|null>(null);
  const [busy,setBusy]=useState(false),[message,setMessage]=useState(''),[search,setSearch]=useState(''),[accounts,setAccounts]=useState<Account[]>([]);
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{call<Account[]>('accounts').then(setAccounts).catch(()=>setAccounts([]));},[call]);
  useEffect(()=>{const el=dialog.current;if(!el)return;if(draft&&!el.open)el.showModal();else if(!draft&&el.open)el.close();},[!!draft]);
  useEffect(()=>{if(!draft)return;const previous=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=previous;};},[!!draft]);
  const update=(patch:Partial<StaffDraft>)=>setDraft(old=>old?{...old,...patch}:old);
  const list=(store.staff||[]).filter(s=>[s.name,s.role,s.status].join(' ').toLowerCase().includes(search.toLowerCase())).sort((a,b)=>a.order-b.order||a.name.localeCompare(b.name));
  async function save(){if(!draft)return;setBusy(true);setMessage('');try{await call('staff/save',draft);await refresh();setDraft(null);setMessage('Staff profile saved.');}catch(e){setMessage(e instanceof Error?e.message:'Could not save staff profile.');}finally{setBusy(false);}}
  async function review(person:Staff,action:'approve'|'reject'){
    const pending=person.pendingChanges;if(!pending||!canReview)return;
    if(action==='reject'&&!window.confirm(`Reject the profile changes from ${person.name}?`))return;
    setBusy(true);setMessage('');try{await call('staff/'+action,{id:person.id,submissionId:pending.submissionId});await refresh();setDraft(null);setMessage(action==='approve'?`Approved ${person.name}’s updates. They are now public.`:`Rejected ${person.name}’s pending changes.`);}catch(e){setMessage(e instanceof Error?e.message:'Could not review profile.');}finally{setBusy(false);}
  }
  async function remove(person:Staff){if(!window.confirm(`Permanently delete the staff profile for ${person.name}?`))return;setBusy(true);setMessage('');try{await call('staff/delete',{id:person.id});await refresh();setMessage('Staff profile deleted.');}catch(e){setMessage(e instanceof Error?e.message:'Could not delete staff profile.');}finally{setBusy(false);}}
  async function upload(file:File){setBusy(true);setMessage('');try{const form=new FormData();form.set('file',file);const media=await call<{id:string}>('media',form);update({photo:'/api/media/'+media.id});await refresh();}catch(e){setMessage(e instanceof Error?e.message:'Photo upload failed.');}finally{setBusy(false);}}
  return <div className="cms-panel staff-manager">
    <div className="cms-archive-heading"><div><h2>Library staff</h2><p className="muted">Manage names, photographs, bios and personal profile pages. Drafts stay private.</p></div><button className="action" onClick={()=>{setDraft(blank());setMessage('');}}>+ Add staff member</button></div>
    {message&&<p className="cms-message" role="status">{message}</p>}
    <label>Find a staff member<input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by name or position"/></label>
    <div className="cms-staff-grid">{list.map(person=><article className="cms-staff-card" key={person.id}>
      {person.photo?<img src={person.photo} alt={person.name}/>:<div className="cms-staff-placeholder" aria-hidden="true">{person.name.slice(0,1).toUpperCase()}</div>}
      <div className="cms-staff-card-content"><strong>{person.name}</strong><p>{person.role}</p><span className={'cms-status '+person.status}>{person.status}</span>{person.pendingChanges&&<span className="cms-status" title="Staff-submitted changes awaiting review">Review pending</span>}
        <div className="cms-row"><button disabled={busy} onClick={()=>{setDraft({...person,socialLinks:person.socialLinks||[]});setMessage('');}}>Edit profile</button>
          {person.status==='published'&&<a href={staffUrl(person)} target="_blank" rel="noreferrer">View page ↗</a>}
          <button className="danger" disabled={busy} onClick={()=>void remove(person)}>Delete</button>
        </div>
      </div>
    </article>)}</div>
    {!list.length&&<p className="muted">No matching staff members.</p>}
    <dialog className="cms-archive-dialog cms-staff-dialog" ref={dialog} aria-labelledby="cms-staff-title" onCancel={e=>{if(busy)e.preventDefault();else setDraft(null);}}>
      {draft&&<form onSubmit={e=>{e.preventDefault();void save();}}>
        <div className="cms-archive-heading"><h2 id="cms-staff-title">{draft.id?'Edit staff profile':'Add staff member'}</h2><button type="button" disabled={busy} aria-label="Close profile editor" onClick={()=>setDraft(null)}>×</button></div>
        {message&&<p role="alert" className="cms-message">{message}</p>}
        <label>Name<input required maxLength={160} disabled={busy} value={draft.name} onChange={e=>update({name:e.target.value})}/></label>
        <label>Job title / position<input required maxLength={160} disabled={busy} value={draft.role} onChange={e=>update({role:e.target.value})}/></label>
        <label>Public profile URL <small>Created automatically from the name. Existing links stay unchanged unless you edit this value.</small><input maxLength={110} pattern="[a-z0-9]+(-[a-z0-9]+)*" disabled={busy} value={draft.slug||''} onChange={e=>update({slug:e.target.value})} placeholder={draft.name.trim()?draft.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''):'e.g. tate-fowble'}/></label>
        <div className="cms-staff-photo-picker">
          {draft.photo&&<img src={draft.photo} alt="Selected staff portrait"/>}
          <div><label>Profile photograph<select disabled={busy} value={draft.photo||''} onChange={e=>update({photo:e.target.value})}><option value="">No photo</option>{store.media.map(m=><option key={m.id} value={'/api/media/'+m.id}>{m.name}</option>)}</select></label>
          <label>Or upload a photo<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" disabled={busy} onChange={e=>{const file=e.target.files?.[0];if(file)void upload(file);e.target.value='';}}/></label><small>Photographs are publicly accessible immediately after upload (max 5 MB).</small></div>
        </div>
        <StaffDetailsFields value={draft} onChange={update} disabled={busy}/>
        {draft.pendingChanges&&<div className="cms-pending-profile"><h3>Staff changes awaiting review</h3><p>{draft.name} submitted updated profile information on {new Date(draft.pendingChanges.submittedAt).toLocaleString()}. Review this submission before approving it. The current public profile remains unchanged until approval.</p><dl><dt>Proposed biography</dt><dd>{draft.pendingChanges.bio||'(empty)'}</dd><dt>Favorite book</dt><dd>{draft.pendingChanges.favoriteBook||'(empty)'}</dd><dt>Interests</dt><dd>{draft.pendingChanges.interests||'(empty)'}</dd><dt>Social links</dt><dd>{draft.pendingChanges.socialLinks.length?draft.pendingChanges.socialLinks.map(l=>`${l.label}: ${l.url}`).join('\n'):'(none)'}</dd></dl>{canReview?<div className="cms-row"><button type="button" disabled={busy} onClick={()=>void review(draft as Staff,'approve')} className="action">Approve &amp; publish staff changes</button><button type="button" disabled={busy} onClick={()=>void review(draft as Staff,'reject')}>Reject submission</button></div>:<p>A Super Admin will review this submission.</p>}</div>}
        <div className="cms-staff-settings"><label>Link to an existing website account
          <select value={draft.accountId||''} disabled={busy} onChange={e=>update({accountId:e.target.value||null})}><option value="">Not linked (admin edits only)</option>{accounts.filter(a=>a.active).map(a=><option key={a.id} value={a.id}>{a.name} (@{a.username})</option>)}</select>
          <small>Linked staff members submit bio, favorite book, interests and social links from My Account. A Super Admin reviews their changes before they appear publicly.</small>
        </label>
        <label>Display order<input type="number" min={0} max={9999} value={draft.order} disabled={busy} onChange={e=>update({order:Number(e.target.value)})}/></label>
        <label>Visibility<select value={draft.status} disabled={busy} onChange={e=>update({status:e.target.value as Staff['status']})}><option value="draft">Draft (not public)</option><option value="published">Published</option></select></label></div>
        <div className="cms-archive-dialog-actions"><button className="action" disabled={busy}>{busy?'Saving…':'Save profile'}</button><button type="button" disabled={busy} onClick={()=>setDraft(null)}>Cancel</button></div>
      </form>}
    </dialog>
  </div>;
}
