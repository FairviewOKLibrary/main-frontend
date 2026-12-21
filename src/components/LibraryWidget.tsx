'use client';
import {useEffect,useId,useState} from 'react';
import {widgetLabels,type Widget,imageUrl} from '../lib/builder';
import {catalogUrl,defaultObitsUrl,raceResultsUrl} from '../lib/links';
import {entryUrl,staffUrl,type Staff,type Entry} from '../lib/cms-types';
type Feed={fetchedAt:string;stale:boolean};
type Weather=Feed&{periods:{name:string;temperature:number;temperatureUnit:string;shortForecast:string}[]};
type Alerts=Feed&{alerts:{id:string;event:string;headline:string;instruction:string;expires:string;ends?:string}[]};
type Quakes=Feed&{events:{id:string;magnitude:number;place:string;time:number}[]};
type Race={race:{id:number;name:string;ended_at:number|null}|null;results:{bib:number|string;name:string;time_ms:number;place:number;category:string}[]};
const endpoints:Partial<Record<Widget,string>>={weather:'/api/library/weather',alerts:'/api/library/alerts',quakes:'/api/library/quakes',staff:'/api/library/staff',news:'/api/library/content/post','race-results':new URL('/api/results',raceResultsUrl).href};
const time=(value:number)=>{const seconds=Math.floor(value/1000);return `${Math.floor(seconds/3600)}:${String(Math.floor(seconds/60)%60).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;};
const stamp=(d:Feed)=><small className="muted">{d.stale?'Last known data; may be outdated. ':''}Retrieved {new Date(d.fetchedAt).toLocaleString('en-US',{timeZone:'America/Chicago'})} Central.</small>;
export default function LibraryWidget({widget,title,preview=false,obituaryOrigin=defaultObitsUrl}:{widget:Widget;title?:string;preview?:boolean;obituaryOrigin?:string}){
  const id=useId(),endpoint=endpoints[widget];
  const [state,setState]=useState<{key:Widget;data:unknown;failed:boolean}|null>(null);
  useEffect(()=>{if(preview||!endpoint)return;let active=true;let busy=false;const controller=new AbortController();async function load(){if(busy)return;busy=true;try{const response=await fetch(endpoint!,{cache:'no-store',credentials:'omit',signal:AbortSignal.any([controller.signal,AbortSignal.timeout(25000)])});if(!response.ok)throw Error('Unavailable');const data:unknown=await response.json();if(data===null||typeof data!=='object')throw Error('Invalid response');if(active)setState({key:widget,data,failed:false});}catch{if(active)setState({key:widget,data:null,failed:true});}finally{busy=false;}}void load();const interval=setInterval(()=>void load(),60000);return()=>{active=false;controller.abort();clearInterval(interval);};},[widget,endpoint,preview]);
  const current=state?.key===widget?state:null;
  const heading=title||widgetLabels[widget];
  let content:React.ReactNode;
  if(preview){content=<p className="muted">Live {widgetLabels[widget].toLowerCase()} appears here on the published page.</p>;}
  else if(widget==='catalog'){content=<a className="action" href={catalogUrl}>Open the library catalog ↗</a>;}
  else if(widget==='archive'||widget==='obituaries'){
    const archive=widget==='archive';const destination=archive?'/digital-archive':obituaryOrigin+'/#search';
    content=<><form method="get" action={destination} className="builder-search"><label htmlFor={id}>{archive?'Search digitized documents':'Search obituary records'}</label><div className="search-row"><input id={id} type="search" name="q" maxLength={archive?150:120} required placeholder="Name or keyword"/><button className="action">Search</button></div></form><a className="text-link" href={destination}>Browse the full collection →</a></>;
  }else if(!current||current.failed){content=<p role="status">{current?.failed?'Source temporarily unavailable.':'Loading source…'}</p>;}
  else if(widget==='weather'){
    const d=current.data as Weather;content=<>{stamp(d)}<div className="builder-widget-grid">{d.periods?.slice(0,4).map(p=><article key={p.name}><strong>{p.name}</strong><p>{p.temperature}°{p.temperatureUnit} · {p.shortForecast}</p></article>)}</div></>;
  }else if(widget==='alerts'){
    const d=current.data as Alerts;content=<>{stamp(d)}{d.alerts?.length?d.alerts.map(a=><article key={a.id} className="builder-warning"><strong>{a.event}</strong><p>{a.headline}</p><p>{a.instruction}</p><small>Expires {new Date(a.ends||a.expires).toLocaleString('en-US',{timeZone:'America/Chicago'})} Central</small></article>):<p>{d.stale?'No alerts in last retrieved data; check the official source.':'No active alerts returned at the last check.'}</p>}</>;
  }else if(widget==='quakes'){
    const d=current.data as Quakes;content=<>{stamp(d)}{d.events?.length?<ul>{d.events.slice(0,8).map(e=><li key={e.id}>M {e.magnitude} · {e.place} · {new Date(e.time).toLocaleString('en-US',{timeZone:'America/Chicago'})} Central</li>)}</ul>:<p>No matching events returned.</p>}</>;
  }else if(widget==='staff'){
    const d=current.data as Staff[];content=Array.isArray(d)&&d.length?<div className="builder-widget-grid">{d.map(s=><article key={s.id}>{imageUrl(s.photo)&&<img src={s.photo} alt={s.name} loading="lazy"/>}<h3><a href={staffUrl(s)}>{s.name}</a></h3><strong>{s.role}</strong><p><a className="text-link" href={staffUrl(s)}>View profile →</a></p></article>)}</div>:<p>Staff profiles are coming soon.</p>;
  }else if(widget==='news'){
    const d=current.data as Entry[];content=Array.isArray(d)&&d.length?<div className="builder-widget-grid">{d.slice(0,3).map(e=><article key={e.id}><h3><a href={entryUrl(e)}>{e.title}</a></h3><p>{e.summary}</p></article>)}</div>:<p>No published news yet.</p>;
  }else{
    const d=current.data as Race;content=d.race?<><h3>{d.race.name}</h3>{!d.race.ended_at&&<p>Race in progress; results may change.</p>}{d.results?.length?<div className="builder-table-wrap"><table><thead><tr><th>Place</th><th>Runner</th><th>Time</th></tr></thead><tbody>{d.results.slice(0,10).map((r,i)=><tr key={i}><td>{r.place}</td><td>{r.name}</td><td>{time(r.time_ms)}</td></tr>)}</tbody></table></div>:<p>No recorded finishes yet.</p>}</>:<p>No public races yet.</p>;
  }
  return <section className="builder-widget"><span className="kicker">LIBRARY RESOURCES</span><h2>{heading}</h2>{content}{!preview&&<>{widget==='alerts'&&<p><strong>Not an emergency notification system.</strong> Use official warnings and emergency alerts. <a className="text-link" href="https://www.weather.gov/oun/">National Weather Service ↗</a></p>}{widget==='weather'&&<a className="text-link" href="/local-information">Full forecast →</a>}{widget==='quakes'&&<p>Reported events, not predictions. <a className="text-link" href="https://earthquake.usgs.gov/earthquakes/map/">USGS map ↗</a></p>}{widget==='race-results'&&<a className="text-link" href={raceResultsUrl}>Full race results ↗</a>}{widget==='staff'&&<a className="text-link" href="/meet-the-staff">Meet the staff →</a>}{widget==='news'&&<a className="text-link" href="/blog">All library news →</a>}</>}</section>;
}
