'use client';
import type {Staff,StaffSocialLink} from '../lib/cms-types';

type Editable=Pick<Staff,'bio'|'favoriteBook'|'interests'|'socialLinks'>;
export default function StaffDetailsFields({value,onChange,disabled=false}:{value:Editable;onChange:(patch:Partial<Editable>)=>void;disabled?:boolean}){
  const links=value.socialLinks||[];
  const updateLink=(index:number,patch:Partial<StaffSocialLink>)=>onChange({socialLinks:links.map((link,i)=>i===index?{...link,...patch}:link)});
  return <div className="staff-editor-fields">
    <label>Biography <span className="staff-field-hint">Tell visitors about yourself and your work at the library.</span>
      <textarea rows={7} maxLength={12000} value={value.bio||''} onChange={e=>onChange({bio:e.target.value})} disabled={disabled} placeholder="Introduce yourself, share your experience and what you love about the library…"/>
    </label>
    <label>Favorite book <span className="staff-field-hint">Optional</span>
      <input maxLength={200} value={value.favoriteBook||''} onChange={e=>onChange({favoriteBook:e.target.value})} disabled={disabled} placeholder="A book you recommend"/>
    </label>
    <label>Interests &amp; hobbies <span className="staff-field-hint">Optional</span>
      <textarea rows={3} maxLength={2000} value={value.interests||''} onChange={e=>onChange({interests:e.target.value})} disabled={disabled} placeholder="Reading, technology, local history, gardening…"/>
    </label>
    <fieldset className="staff-social-editor">
      <legend>Social links &amp; websites</legend>
      <p className="staff-field-hint">Optional public links, such as Facebook, Instagram, LinkedIn, or a personal website. HTTPS links only.</p>
      {links.map((link,index)=><div key={index} className="staff-social-editor-row">
        <label>Label<input maxLength={40} required value={link.label} disabled={disabled} onChange={e=>updateLink(index,{label:e.target.value})} placeholder="Facebook"/></label>
        <label>URL<input type="url" maxLength={500} required pattern="https://.*" value={link.url} disabled={disabled} onChange={e=>updateLink(index,{url:e.target.value})} placeholder="https://example.com/profile"/></label>
        <button type="button" disabled={disabled} aria-label={`Remove social link ${index+1}`} onClick={()=>onChange({socialLinks:links.filter((_,i)=>i!==index)})}>Remove</button>
      </div>)}
      <button type="button" disabled={disabled||links.length>=8} onClick={()=>onChange({socialLinks:[...links,{label:'',url:''}]})}>+ Add social link</button>
      <small>{links.length} of 8 links</small>
    </fieldset>
  </div>;
}
