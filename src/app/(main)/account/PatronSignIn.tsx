'use client';
import {useEffect,useState} from 'react';
type Patron={type:'patron';name:string};
async function request<T>(path:string,body?:unknown):Promise<T>{const r=await fetch('/api/patron/'+path,body===undefined?{cache:'no-store'}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const data=await r.json();if(!r.ok)throw Error(data.error||'Library card sign-in unavailable.');return data;}
export default function PatronSignIn(){
 const [enabled,setEnabled]=useState(false),[loading,setLoading]=useState(true),[patron,setPatron]=useState<Patron|null>(null),[card,setCard]=useState(''),[pin,setPin]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
 useEffect(()=>{Promise.all([request<{enabled:boolean}>('status'),request<{patron:Patron|null}>('me')]).then(([s,m])=>{setEnabled(s.enabled);setPatron(m.patron);}).catch(()=>{}).finally(()=>setLoading(false));},[]);
 async function login(){setBusy(true);setMessage('');try{const result=await request<{patron:Patron}>('login',{card,pin});setPatron(result.patron);setCard('');setPin('');}catch(e){setMessage(e instanceof Error?e.message:'Could not sign in.');}finally{setBusy(false);}}
 async function logout(){setBusy(true);try{await request('logout',{});setPatron(null);setMessage('Signed out.');}catch(e){setMessage(e instanceof Error?e.message:'Sign out failed.');}finally{setBusy(false);}}
 if(loading)return null;
 return <section className="patron-signin" aria-labelledby="patron-signin-heading">
  <span className="kicker">LIBRARY CARD</span><h2 id="patron-signin-heading">Patron sign in</h2>
  {patron?<><p>You are signed in using your library card. Your card does not grant access to the staff administration area.</p><button type="button" onClick={()=>void logout()} disabled={busy}>Sign out of library card session</button></>:
  enabled?<><p>Use your Apollo library card number and PIN. Your PIN is checked securely and is not stored by this website.</p>
   <form className="account-form" onSubmit={e=>{e.preventDefault();void login();}}>
    <label>Library card number<input required autoComplete="username" inputMode="numeric" maxLength={40} value={card} onChange={e=>setCard(e.target.value)}/></label>
    <label>Library PIN / password<input required type="password" autoComplete="current-password" maxLength={64} value={pin} onChange={e=>setPin(e.target.value)}/></label>
    <button className="action" disabled={busy}>{busy?'Checking card…':'Sign in with library card'}</button>
   </form></>:<p>Library-card sign-in will be available after the library connects its secure Apollo SIP2 service. Staff website accounts are available below.</p>}
  {message&&<p role="alert">{message}</p>}
 </section>;
}
