'use client';
import {useEffect,useState} from 'react';
type Status={url:string|null;directControlEnabled:boolean;note:string};
export default function LibkiManager(){const [status,setStatus]=useState<Status|null>(null),[error,setError]=useState('');useEffect(()=>{fetch('/api/cms/libki',{cache:'no-store'}).then(async r=>{const d=await r.json();if(!r.ok)throw Error(d.error||'Cannot load Libki settings');setStatus(d);}).catch(e=>setError(e.message));},[]);
return <div className="cms-panel"><h2>Public computer management — Libki</h2><p>Libki can manage time limits, computer availability and remotely log patrons off. Your Libki administrative account is still required.</p>
{error&&<p role="alert">{error}</p>}{status?.url?<p><a className="action" href={status.url} target="_blank" rel="noreferrer noopener">Open Libki staff dashboard ↗</a></p>:<p>To enable the dashboard link, set <code>LIBKI_STAFF_URL</code> on your backend to the HTTPS address of your Libki server.</p>}
<p><strong>Remote logoff from inside this website:</strong> not connected yet. The backend will not send unverified logoff commands. For now, use the secure Libki dashboard to choose a workstation and select Log Out.</p>
<p>To set up children&apos;s computer access, configure Apollo SIP2 in Libki and apply its session limits, age rules and computer policies. Staff may remotely end a session in Libki.</p></div>;
}
