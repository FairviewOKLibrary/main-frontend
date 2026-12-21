'use client';
import {useCallback,useEffect,useState} from 'react';
import type {NavigationLink} from '../../lib/cms-types';

type Call=<T>(action:string,body?:unknown)=>Promise<T>;
type Draft={id?:string;label:string;href:string;visible:boolean;newTab:boolean};
const empty=():Draft=>({label:'',href:'',visible:true,newTab:false});

export default function NavigationManager({call}:{call:Call}){
 const [items,setItems]=useState<NavigationLink[]>([]),[draft,setDraft]=useState<Draft|null>(null);
 const [busy,setBusy]=useState(false),[message,setMessage]=useState('');
 const reload=useCallback(async()=>setItems(await call<NavigationLink[]>('navigation')),[call]);
 useEffect(()=>{void reload().catch(e=>setMessage(e instanceof Error?e.message:'Could not load navigation.'));},[reload]);
 async function save(){if(!draft)return;setBusy(true);setMessage('');try{
  await call('navigation/save',draft);await reload();setDraft(null);setMessage('Navigation link saved.');
 }catch(e){setMessage(e instanceof Error?e.message:'Could not save link.');}finally{setBusy(false);}}
 async function remove(id:string){if(!window.confirm('Remove this link from the public navigation? The destination page will not be deleted.'))return;
  setBusy(true);setMessage('');try{await call('navigation/delete',{id});await reload();setMessage('Link removed from public navigation.');}catch(e){setMessage(e instanceof Error?e.message:'Could not remove link.');}finally{setBusy(false);}}
 async function toggle(item:NavigationLink){setBusy(true);setMessage('');try{await call('navigation/save',{...item,visible:!item.visible});await reload();setMessage(!item.visible?'Link is now visible.':'Link hidden from visitors.');}catch(e){setMessage(e instanceof Error?e.message:'Could not update link.');}finally{setBusy(false);}}
 async function move(index:number,step:number){const next=index+step;if(next<0||next>=items.length)return;
  const reordered=[...items];[reordered[index],reordered[next]]=[reordered[next],reordered[index]];
  setBusy(true);setMessage('');try{await call('navigation/reorder',{ids:reordered.map(link=>link.id)});setItems(reordered);setMessage('Navigation order updated.');}catch(e){await reload().catch(()=>{});setMessage(e instanceof Error?e.message:'Could not reorder links.');}finally{setBusy(false);}}
 return <>
  <div className="cms-panel"><h2>Website menu</h2><p>These links appear in your public website's main navigation, in the order shown below. Use the arrow buttons to move them up or down. You can also link to pages outside the library website.</p>
   <div className="cms-row"><button type="button" className="action" onClick={()=>setDraft(empty())} disabled={busy}>+ Add navigation link</button><button type="button" onClick={()=>void reload()} disabled={busy}>Refresh</button></div>
   {message&&<p className="cms-message" role="status">{message}</p>}
   <div className="cms-table-wrap"><table><thead><tr><th>Order</th><th>Menu label / destination</th><th>Visibility</th><th>Actions</th></tr></thead><tbody>{items.map((link,i)=><tr key={link.id}>
    <td><div className="cms-row"><button disabled={busy||i===0} aria-label={`Move ${link.label} up`} title="Move up" onClick={()=>void move(i,-1)}>↑</button><button disabled={busy||i===items.length-1} aria-label={`Move ${link.label} down`} title="Move down" onClick={()=>void move(i,1)}>↓</button></div></td>
    <td><strong>{link.label}</strong><small className="cms-navigation-url">{link.href}{link.newTab?' · Opens new tab':''}</small></td>
    <td><span className={'cms-status '+(link.visible?'published':'')}>{link.visible?'Visible':'Hidden'}</span></td>
    <td><div className="cms-row"><button disabled={busy} onClick={()=>setDraft({...link})}>Edit</button><button disabled={busy} onClick={()=>void toggle(link)}>{link.visible?'Hide':'Show'}</button><button disabled={busy} className="danger" onClick={()=>void remove(link.id)}>Remove</button></div></td>
   </tr>)}</tbody></table></div>
   {!items.length&&<p>No links saved. Select “Add navigation link” to create your first one.</p>}
   <p className="muted">Pages with “Show in public navigation” enabled in the Pages editor also appear automatically. To control their exact position, turn that setting off and add the page URL here instead.</p>
  </div>
  {draft&&<div className="cms-overlay" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget&&!busy)setDraft(null);}}>
   <div className="cms-nav-dialog" role="dialog" aria-modal="true" aria-labelledby="nav-modal-heading">
    <div className="cms-row" style={{justifyContent:'space-between'}}><h2 id="nav-modal-heading">{draft.id?'Edit navigation link':'Add navigation link'}</h2><button type="button" disabled={busy} aria-label="Close editor" onClick={()=>setDraft(null)}>✕</button></div>
    {message&&<p role="alert" className="cms-message">{message}</p>}
    <form onSubmit={e=>{e.preventDefault();void save();}}>
     <label>Menu label<input required maxLength={100} autoFocus value={draft.label} placeholder="e.g. Events calendar" onChange={e=>setDraft(s=>s&&({...s,label:e.target.value}))}/></label>
     <label>Destination URL<input required maxLength={2048} value={draft.href} placeholder="/events or https://example.org" onChange={e=>setDraft(s=>s&&({...s,href:e.target.value}))}/></label>
     <p className="muted">Use a library page path such as <code>/digital-archive</code>, or a full <code>https://</code> address for an outside website.</p>
     <label className="cms-check"><input type="checkbox" checked={draft.visible} onChange={e=>setDraft(s=>s&&({...s,visible:e.target.checked}))}/> Show in public navigation</label>
     <label className="cms-check"><input type="checkbox" checked={draft.newTab} onChange={e=>setDraft(s=>s&&({...s,newTab:e.target.checked}))}/> Open in new tab</label>
     <div className="cms-row"><button className="action" disabled={busy} type="submit">{busy?'Saving…':'Save link'}</button><button type="button" disabled={busy} onClick={()=>setDraft(null)}>Cancel</button></div>
    </form>
   </div>
  </div>}
 </>;
}
