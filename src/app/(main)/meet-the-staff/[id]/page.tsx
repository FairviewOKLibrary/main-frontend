import Link from 'next/link';
import {notFound,permanentRedirect} from 'next/navigation';
import type {Metadata} from 'next';
import {libraryGet} from '../../../../lib/library-api';
import {staffUrl,type Staff} from '../../../../lib/cms-types';

type Props={params:Promise<{id:string}>};
async function findStaff(id:string){
  if(!/^(?:[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}|[a-z0-9]+(?:-[a-z0-9]+)*)$/.test(id)||id.length>110)return null;
  return libraryGet<Staff>('/api/library/staff/'+id).catch(()=>null);
}
export async function generateMetadata({params}:Props):Promise<Metadata>{
  const person=await findStaff((await params).id);
  return {title:person?`${person.name} — ${person.role}`:'Staff profile',description:person?`Meet ${person.name} of Fairview City Library.`:undefined};
}
export default async function StaffProfilePage({params}:Props){
  const requested=(await params).id;
  const person=await findStaff(requested);
  if(!person)notFound();
  // Permanent redirect keeps old bookmarked UUID links working while exposing the readable URL.
  if(person.slug&&requested!==person.slug)permanentRedirect(staffUrl(person));
  return <main id="main" className="wrap article staff-profile">
    <Link className="staff-back-link" href="/meet-the-staff">← All staff members</Link>
    <div className="staff-profile-header">
      <div className="staff-profile-photo">{person.photo?<img src={person.photo} alt={person.name}/>:<div className="staff-avatar-placeholder" aria-hidden="true">{person.name.slice(0,1).toUpperCase()}</div>}</div>
      <div className="staff-profile-overview"><span className="kicker">MEET YOUR LIBRARY TEAM</span><h1>{person.name}</h1><p className="staff-profile-role">{person.role}</p>
        {person.socialLinks?.length?<div className="staff-social-links" aria-label="Staff social links">{person.socialLinks.map((link,index)=><a key={index} href={link.url} target="_blank" rel="noopener noreferrer">{link.label} ↗</a>)}</div>:null}
      </div>
    </div>
    <div className="staff-profile-body">
      <div className="staff-profile-main"><h2>About {person.name.split(' ')[0]}</h2>{person.bio?<div className="staff-bio">{person.bio}</div>:<p className="muted">More about this staff member is coming soon.</p>}</div>
      {(person.favoriteBook||person.interests)&&<aside className="staff-profile-details" aria-label="More about this staff member">
        <h2>A little more about me</h2>
        {person.favoriteBook&&<div><h3>Favorite book</h3><p>{person.favoriteBook}</p></div>}
        {person.interests&&<div><h3>Interests &amp; hobbies</h3><p className="staff-bio">{person.interests}</p></div>}
      </aside>}
    </div>
    <Link className="text-link" href="/meet-the-staff">← Back to Meet the Staff</Link>
  </main>;
}
