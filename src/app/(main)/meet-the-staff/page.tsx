import type {Metadata} from 'next';
import Link from 'next/link';
import {libraryGet} from '../../../lib/library-api';
import {staffUrl,type Staff} from '../../../lib/cms-types';
export const metadata:Metadata={title:'Meet the Staff',description:'Meet the people who serve Fairview City Library.'};
export default async function StaffPage(){
  const staff=await libraryGet<Staff[]>('/api/library/staff').catch(()=>null);
  return <main id="main" className="wrap article staff-directory">
    <span className="kicker">YOUR LIBRARY TEAM</span>
    <h1>Meet the staff</h1>
    <p className="lede">Get to know the people who serve our community. Select a staff member to learn more.</p>
    {staff===null?<p>Staff profiles are temporarily unavailable.</p>:staff.length?
      <div className="staff-directory-grid">{staff.map(person=><article className="staff-directory-card" key={person.id}>
        <Link href={staffUrl(person)} className="staff-directory-link" aria-label={`Read about ${person.name}`}>
          {person.photo?<img src={person.photo} alt={person.name} loading="lazy"/>:<div className="staff-avatar-placeholder" aria-hidden="true">{person.name.slice(0,1).toUpperCase()}</div>}
          <div className="staff-directory-content"><h2>{person.name}</h2><p>{person.role}</p><span className="staff-more">Meet {person.name.split(' ')[0]} →</span></div>
        </Link>
      </article>)}</div>:
      <p>Staff profiles are coming soon.</p>}
  </main>;
}
