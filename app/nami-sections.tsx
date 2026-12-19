import type {PageContent} from "../lib/site-content";
type SocialName="instagram"|"tiktok"|"facebook"|"mail"|"phone";
function Icon({name}:{name:SocialName}){
 if(name==="instagram")return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".7" fill="currentColor" stroke="none"/></svg>;
 if(name==="facebook")return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M17 3.5h-3a4 4 0 0 0-4 4V10H7v4h3v7h4v-7h3l.7-4H14V8c0-.7.4-1 1-1h2z"/></svg>;
 if(name==="tiktok")return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 3v12a5 5 0 1 1-5-5m5-7c.8 3.3 2.8 5 6 5"/></svg>;
 if(name==="mail")return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="m3 7 9 7 9-7"/></svg>;
 return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 3.5 3.8 7c-.8 1.3 1.7 5.3 5.8 9.4 4.1 4.1 8 6.6 9.4 5.8l1.5-2.2-5.3-3-1.6 2c-2.7-1.4-5.3-4-6.7-6.7l2-1.6z"/></svg>
}
function socialHref(value:string,name:SocialName){
 const trimmed=value.trim();if(!trimmed)return "";
 if(name==="mail")return "mailto:"+trimmed;
 if(name==="phone")return "tel:"+trimmed.replace(/[^\d+]/g,"");
 if(/^https:\/\//i.test(trimmed)){try{const u=new URL(trimmed);const host=u.hostname.toLowerCase();const accepted=name==="instagram"?["instagram.com","www.instagram.com"]:name==="tiktok"?["tiktok.com","www.tiktok.com"]:["facebook.com","www.facebook.com","m.facebook.com","fb.com"];return accepted.includes(host)?u.href:""}catch{return ""}}
 if(/^https?:\/\//i.test(trimmed))return "";
 if(name==="instagram"||name==="tiktok")return "https://www."+name+".com/"+(name==="tiktok"?"@":"")+trimmed.replace(/^@/,"").replace(/[^a-zA-Z0-9._]/g,"");
 return "";
}
export function PilatesEducation({page}:{page:PageContent}){
 const sections=[{id:"reformer",data:page.reformer,photo:"https://images.unsplash.com/photo-1754258167498-657ddff65fc5?auto=format&fit=crop&w=1200&q=83",alt:"Ćwiczenia pilates na reformerze"},{id:"mat",data:page.mat,photo:"https://images.unsplash.com/photo-1731325632687-51e90609e700?auto=format&fit=crop&w=1200&q=83",alt:"Pilates na macie"}];
 return <>
 <section className="nami-learning nami-reveal" id="pilates"><div className="nami-learning-content"><div className="eyebrow">{page.pilates.eyebrow}</div><h2>{page.pilates.title}</h2><p>{page.pilates.description}</p><div className="nami-benefits">{[page.pilates.benefitOne,page.pilates.benefitTwo,page.pilates.benefitThree].filter(Boolean).map((text,i)=><div key={i}><span aria-hidden="true">✦</span>{text}</div>)}</div></div><div className="nami-learning-art"><img className="nami-learning-photo" src="https://images.unsplash.com/photo-1754257320382-95b43e9f797c?auto=format&fit=crop&w=1100&q=85" alt="Kameralne studio pilates i spokojna przestrzeń do ćwiczeń" loading="lazy"/><span className="nami-learning-photo-caption">NAMI PILATES CLUB</span></div></section>
 <div className="nami-movement-rows">{sections.map((s,i)=><section className={"nami-movement nami-reveal "+(i%2?"nami-movement-reverse":"")} key={s.id} id={s.id}><div className="nami-movement-image"><img src={s.data.imageUrl||s.photo} alt={s.alt} loading="lazy" decoding="async"/></div><div className="nami-movement-copy"><div className="eyebrow">{s.data.eyebrow}</div><h2>{s.data.title}</h2><p>{s.data.description}</p><div className="nami-movement-benefits">{[s.data.benefitOne,s.data.benefitTwo,s.data.benefitThree].filter(Boolean).map((b,j)=><div key={j}><span aria-hidden="true">0{j+1}</span>{b}</div>)}</div><a className="primary" href="#grafik">Sprawdź grafik <span aria-hidden="true">↗</span></a></div></section>)}</div>
 </>;
}
export function FindNami({page}:{page:PageContent}){
 const location=page.location;
 const address=(location.address||page.contact.address||"").trim();
 const requestedMapUrl=(location.mapsUrl||"").trim();
 const trustedMapUrl=(()=>{try{const u=new URL(requestedMapUrl);return u.protocol==="https:"&&["google.com","www.google.com","maps.google.com","maps.app.goo.gl"].includes(u.hostname.toLowerCase())?u.href:""}catch{return ""}})();
 const mapsLink=trustedMapUrl||(address?"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(address):"");
 const mapSrc=address?"https://www.google.com/maps?q="+encodeURIComponent(address)+"&output=embed":"";
 const socials:Array<{name:SocialName;label:string;value:string;caption:string}>=[
 {name:"instagram",label:"Instagram",value:page.contact.instagram,caption:"Zobacz nasze zdjęcia"},
 {name:"tiktok",label:"TikTok",value:page.contact.tiktok,caption:"Ruszaj się razem z nami"},
 {name:"facebook",label:"Facebook",value:page.contact.facebook,caption:"Bądź na bieżąco"},
 {name:"mail",label:"E-mail",value:page.contact.email,caption:page.contact.email||"Napisz do nas"},
 {name:"phone",label:"Telefon",value:page.contact.phone,caption:page.contact.phone||"Zadzwoń"}
 ];
 return <>
 <section className="nami-location nami-reveal" id="lokalizacja"><div className="nami-location-text"><div className="eyebrow">{location.eyebrow}</div><h2>{location.title}</h2><p>{location.description}</p>{address?<><address>{address}</address><a className="primary" href={mapsLink} target="_blank" rel="noopener noreferrer">Wyznacz trasę w Google Maps <span aria-hidden="true">↗</span></a></>:<p className="nami-location-unset">Adres studia zostanie opublikowany tutaj po uzupełnieniu go w panelu administratora.</p>}</div><div className="nami-map">{mapSrc?<iframe title="Mapa dojazdu do studia Nami Pilates Club" src={mapSrc} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen/>:<div className="nami-map-placeholder"><svg viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m15 19 18-8 17 8 15-8v50l-15 8-17-8-18 8zM33 11v50m17-42v50"/><path d="M40 23a10 10 0 1 0 0 20 10 10 0 1 0 0-20z"/><circle cx="40" cy="33" r="3" fill="currentColor" stroke="none"/></svg><strong>Tu pojawi się mapa studia</strong><span>Uzupełnij adres w panelu administratora.</span></div>}</div></section>
 <section className="nami-social nami-reveal" id="znajdz-nas"><div className="nami-social-heading"><div className="eyebrow">BĄDŹMY W KONTAKCIE</div><h2>Znajdziesz <em>nas.</em></h2><p>Masz pytanie o zajęcia? Napisz do nas lub odwiedź nasze media społecznościowe.</p></div><div className="nami-social-grid">{socials.map(x=>{const href=socialHref(x.value,x.name);return href?<a className="nami-social-tile" key={x.name} href={href} target={x.name==="mail"||x.name==="phone"?undefined:"_blank"} rel={x.name==="mail"||x.name==="phone"?undefined:"noopener noreferrer"} aria-label={"Otwórz "+x.label}><span className="nami-social-icon"><Icon name={x.name}/></span><strong>{x.label}</strong><small>{x.caption}</small><span className="nami-social-arrow" aria-hidden="true">↗</span></a>:<div className="nami-social-tile nami-social-soon" key={x.name} aria-label={x.label+" — wkrótce"}><span className="nami-social-icon"><Icon name={x.name}/></span><strong>{x.label}</strong><small>Wkrótce</small></div>})}</div></section>
 </>;
}
