"use client";
import {useCallback,useEffect,useState} from "react";
import type {SupabaseClient} from "@supabase/supabase-js";
import {DEFAULT_PAGE,parsePageContent,type PageContent} from "../../lib/site-content";
import type {Offer} from "../../lib/nami-offer";

type Field={key:string;label:string;kind?:"textarea"|"image"|"number"|"category"|"email"|"url"};
type Group=keyof PageContent;
type Editor={group:Group;index?:number;newItem?:boolean};
const F=(key:string,label:string,kind?:Field["kind"]):Field=>({key,label,kind});
const FIELDS:Partial<Record<Group,Field[]>>={
 brand:[F("logoUrl","Logo studia","image"),F("tagline","Motto studia")],
 hero:[F("eyebrow","Napis nad nagłówkiem"),F("title","Duży nagłówek"),F("description","Opis","textarea"),F("imageUrl","Zdjęcie sekcji głównej","image"),F("buttonText","Tekst przycisku"),F("secondaryText","Drugi przycisk"),F("visualTitle","Hasło na zdjęciu"),F("visualCaption","Podpis na zdjęciu")],
 schedule:[F("eyebrow","Napis nad grafikiem"),F("title","Tytuł grafiku"),F("description","Opis grafiku","textarea"),F("footer","Informacja pod grafikiem","textarea")],
 pricing:[F("eyebrow","Napis nad cennikiem"),F("title","Tytuł cennika"),F("description","Opis","textarea"),F("note","Informacja pod cenami","textarea")],
 pilates:[F("eyebrow","Napis nad sekcją"),F("title","Nagłówek"),F("description","Czym jest pilates?","textarea"),F("benefitOne","Korzyść 1"),F("benefitTwo","Korzyść 2"),F("benefitThree","Korzyść 3")],
 reformer:[F("eyebrow","Napis nad sekcją"),F("title","Nagłówek"),F("description","Co dają zajęcia na reformerze?","textarea"),F("benefitOne","Korzyść 1"),F("benefitTwo","Korzyść 2"),F("benefitThree","Korzyść 3"),F("imageUrl","Zdjęcie reformera","image")],
 mat:[F("eyebrow","Napis nad sekcją"),F("title","Nagłówek"),F("description","Co dają zajęcia na macie?","textarea"),F("benefitOne","Korzyść 1"),F("benefitTwo","Korzyść 2"),F("benefitThree","Korzyść 3"),F("imageUrl","Zdjęcie ćwiczeń na macie","image")],
 location:[F("eyebrow","Napis nad mapą"),F("title","Nagłówek"),F("description","Opis dojazdu","textarea"),F("address","Adres studia (do wyświetlenia na mapie)"),F("mapsUrl","Opcjonalny link do miejsca w Google Maps","url")],
 team:[F("eyebrow","Napis nad instruktorami"),F("title","Nagłówek instruktorów")],
 about:[F("eyebrow","Napis nad sekcją"),F("title","Nagłówek"),F("description","Opis studia","textarea"),F("imageUrl","Zdjęcie sekcji","image"),F("visualTitle","Hasło na zdjęciu"),F("visualSubtitle","Druga linia hasła"),F("buttonText","Tekst przycisku")],
 faq:[F("eyebrow","Napis nad pytaniami"),F("title","Tytuł FAQ")],
 contact:[F("email","E-mail","email"),F("phone","Telefon"),F("instagram","Instagram — nazwa profilu lub link"),F("facebook","Facebook — link do profilu","url"),F("tiktok","TikTok — nazwa profilu lub link"),F("address","Adres studia","textarea"),F("footerText","Tekst w stopce")]
};
const LIST_FIELDS:Record<"offers"|"highlights"|"faq-item",Field[]>={
 offers:[F("name","Nazwa oferty"),F("category","Rodzaj zajęć","category"),F("entries","Liczba wejść","number"),F("price","Cena w zł","number"),F("description","Opis","textarea")],
 highlights:[F("title","Nagłówek"),F("description","Opis","textarea")],
 "faq-item":[F("question","Pytanie"),F("answer","Odpowiedź","textarea")]
};
const CARDS:{group:Group;title:string;description:string}[]=[
 {group:"brand",title:"Marka i logo",description:"Logo oraz motto studia"},
 {group:"hero",title:"Pierwszy ekran",description:"Nagłówek, przyciski i zdjęcie"},
 {group:"highlights",title:"Wyróżniki",description:"Krótkie informacje pod nagłówkiem"},
 {group:"schedule",title:"Grafik na stronie",description:"Tytuły i opisy obok kalendarza"},
 {group:"pricing",title:"Sekcja cennika",description:"Teksty nad i pod ofertami"},
 {group:"pilates",title:"Czym jest pilates?",description:"Wprowadzenie, zalety i trzy korzyści"},
 {group:"reformer",title:"Pilates na reformerze",description:"Opis, korzyści i zdjęcie reformera"},
 {group:"mat",title:"Pilates na macie",description:"Opis, korzyści i zdjęcie zajęć"},
 {group:"location",title:"Lokalizacja i mapa",description:"Adres, mapa Google i przycisk dojazdu"},
 {group:"offers",title:"Ceny i karnety",description:"Nazwy, liczba wejść, opisy i ceny na stronie"},
 {group:"team",title:"Sekcja instruktorów",description:"Nagłówki zespołu"},
 {group:"about",title:"O studiu",description:"Opis, zdjęcie i hasła"},
 {group:"faq",title:"Najczęstsze pytania",description:"Nagłówek, pytania i odpowiedzi"},
 {group:"contact",title:"Znajdziesz nas",description:"Instagram, TikTok, Facebook, telefon, e-mail i stopka"}
];
const toForm=(o:object):Record<string,string>=>Object.fromEntries(Object.entries(o).filter(([,v])=>typeof v!=="object").map(([k,v])=>[k,String(v??"")]));
export default function SiteEditor({db,studio,onNavigate}:{db:SupabaseClient;studio:string|null;onNavigate:(section:"pass_types"|"class_types"|"class_sessions"|"instructors")=>void}){
 const [page,setPage]=useState<PageContent>(DEFAULT_PAGE);
 const [loading,setLoading]=useState(true),[saving,setSaving]=useState(false),[uploading,setUploading]=useState(false);
 const [notice,setNotice]=useState(""),[error,setError]=useState("");
 const [editor,setEditor]=useState<Editor|null>(null),[form,setForm]=useState<Record<string,string>>({});
 const load=useCallback(async()=>{if(!studio){setLoading(false);return}setLoading(true);const {data,error}=await db.from("site_pages").select("content").eq("studio_id",studio).maybeSingle();if(error)setError(error.message);else{setError("");setPage(parsePageContent(data?.content));}setLoading(false)},[db,studio]);
 useEffect(()=>{void load()},[load]);
 function open(group:Group,index?:number,newItem=false){
  if(group==="offers"||group==="highlights"||group==="faq"){
   if(group==="faq"&&index===undefined&&!newItem){setEditor({group});setForm(toForm(page.faq));return}
   const arr=group==="faq"?page.faq.items:group==="offers"?page.offers:page.highlights;
   const blank=group==="faq"?{question:"",answer:""}:group==="offers"?{id:crypto.randomUUID(),name:"",category:"reformer",entries:1,price:0,description:""}:{title:"",description:""};
   const source=newItem?blank:arr[index??0]||blank;
   setForm(toForm(source));setEditor({group,index,newItem});return;
  }
  setForm(toForm(page[group] as object));setEditor({group});
 }
 function close(){if(saving||uploading)return;setEditor(null);setForm({});setError("")}
 function modify(field:string,value:string){setForm(prev=>({...prev,[field]:value}))}
 async function upload(file:File,field:string){
  if(!studio){setError("Nie znaleziono studia.");return}
  if(!file.type.startsWith("image/")||file.size>6*1024*1024){setError("Wybierz zdjęcie JPG, PNG, SVG lub WebP o wielkości do 6 MB.");return}
  setUploading(true);setError("");
  const ext=file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g,"")||"jpg";
  const path=`${studio}/${crypto.randomUUID()}.${ext}`;
  const result=await db.storage.from("nami-media").upload(path,file,{cacheControl:"3600",upsert:false,contentType:file.type});
  if(result.error)setError("Nie udało się dodać zdjęcia: "+result.error.message);
  else{const url=db.storage.from("nami-media").getPublicUrl(path).data.publicUrl;modify(field,url)}
  setUploading(false);
 }
 async function save(){
  if(!editor||!studio||saving)return;
  setSaving(true);setError("");setNotice("");
  try{
   const next:PageContent=structuredClone(page);
   const {group,index,newItem}=editor;
   if(group==="offers"){
    const offer:Offer={id:form.id||crypto.randomUUID(),name:form.name?.trim()||"",category:(form.category||"reformer") as Offer["category"],entries:Number(form.entries),price:Number(form.price),description:form.description||""};
    if(!offer.name||!["reformer","mata","indywidualne"].includes(offer.category)||!Number.isInteger(offer.entries)||offer.entries<1||!Number.isFinite(offer.price)||offer.price<0)throw new Error("Sprawdź nazwę, rodzaj zajęć, liczbę wejść i cenę.");
    if(newItem)next.offers.push(offer);else next.offers[index??0]=offer;
   }else if(group==="highlights"){
    const row={title:form.title?.trim()||"",description:form.description||""};
    if(!row.title)throw new Error("Nagłówek nie może być pusty.");
    if(newItem)next.highlights.push(row);else next.highlights[index??0]=row;
   }else if(group==="faq"&&(index!==undefined||newItem)){
    const row={question:form.question?.trim()||"",answer:form.answer?.trim()||""};
    if(!row.question||!row.answer)throw new Error("Uzupełnij pytanie i odpowiedź.");
    if(newItem)next.faq.items.push(row);else next.faq.items[index??0]=row;
   }else{
    const original=next[group];
    if(!Array.isArray(original))Object.assign(original,form);
   }
   const {error}=await db.from("site_pages").upsert({studio_id:studio,content:next,updated_at:new Date().toISOString()},{onConflict:"studio_id"});
   if(error)throw error;
   setPage(next);setEditor(null);setForm({});
   setNotice("Zapisano. Zmiany są już dostępne na stronie Nami.");
  }catch(e){setError(e instanceof Error?e.message:String(e))}finally{setSaving(false)}
 }
 async function remove(group:"offers"|"highlights"|"faq",index:number){
  if(!studio||saving||!confirm("Usunąć ten element ze strony?"))return;
  setSaving(true);setError("");
  const next=structuredClone(page);
  if(group==="faq")next.faq.items.splice(index,1);
  else if(group==="offers")next.offers.splice(index,1);
  else next.highlights.splice(index,1);
  const {error}=await db.from("site_pages").upsert({studio_id:studio,content:next,updated_at:new Date().toISOString()},{onConflict:"studio_id"});
  if(error)setError(error.message);else{setPage(next);setNotice("Element usunięty ze strony.")}
  setSaving(false);
 }
 function fieldsFor():Field[]{
  if(!editor)return[];
  if(editor.group==="offers"||editor.group==="highlights")return LIST_FIELDS[editor.group];
  if(editor.group==="faq"&&(editor.index!==undefined||editor.newItem))return LIST_FIELDS["faq-item"];
  return FIELDS[editor.group]||[];
 }
 const subtitle=(group:Group)=>{
  if(group==="offers")return `${page.offers.length} ofert — kliknij wybraną cenę`;
  if(group==="highlights")return page.highlights.map(x=>x.title).join(" · ");
  if(group==="faq")return `${page.faq.items.length} pytań`;
  const v=page[group];
  return "title" in v?String(v.title):"tagline" in v?String(v.tagline):"email" in v?String(v.email||"Dane kontaktowe"):"Edytuj tekst i zdjęcia";
 };
 return <div className="nami-editor">
  <div className="nami-editor-intro"><div><h2>Edytuj swoją stronę</h2><p>Kliknij dowolną sekcję, wprowadź zmiany i zapisz. Nie musisz edytować kodu.</p></div><a className="admin-secondary" href="/" target="_blank" rel="noreferrer">Otwórz stronę ↗</a></div>
  {loading?<p>Ładowanie treści strony…</p>:!studio?<div className="admin-error">Najpierw utwórz studio w ustawieniach.</div>:<>
   {notice&&<div className="admin-success">{notice}<button onClick={()=>setNotice("")}>×</button></div>}
   {error&&!editor&&<div className="admin-error" role="alert">{error}</div>}
   <div className="nami-editor-shortcuts"><button type="button" onClick={()=>onNavigate("class_sessions")}>Edytuj terminy zajęć ↗</button><button type="button" onClick={()=>onNavigate("class_types")}>Edytuj rodzaje zajęć ↗</button><button type="button" onClick={()=>onNavigate("pass_types")}>Karnety w systemie rezerwacji ↗</button><button type="button" onClick={()=>onNavigate("instructors")}>Instruktorzy i zdjęcia ↗</button></div>
   <div className="nami-editor-grid">{CARDS.map(card=><article key={card.group} className="nami-editor-card">
    <div><small>{card.description}</small><h3>{card.title}</h3><p>{subtitle(card.group)}</p></div>
    {card.group==="offers"?<div className="nami-editor-items"><p className="nami-editor-tip">Ten cennik jest widoczny na stronie. Karnety używane do rezerwacji edytujesz osobno w zakładce „Karnety”.</p>{page.offers.map((o,i)=><div className="nami-editor-item" key={o.id}><button onClick={()=>open("offers",i)}>{o.name} <strong>{o.price} zł</strong></button><button className="nami-editor-delete" onClick={()=>void remove("offers",i)} title="Usuń" aria-label={"Usuń "+o.name}>×</button></div>)}<button className="nami-editor-add" onClick={()=>open("offers",undefined,true)}>+ Dodaj karnet lub ofertę</button></div>
    :card.group==="highlights"?<div className="nami-editor-items">{page.highlights.map((o,i)=><div className="nami-editor-item" key={i}><button onClick={()=>open("highlights",i)}>{o.title}</button><button className="nami-editor-delete" onClick={()=>void remove("highlights",i)} aria-label={"Usuń "+o.title}>×</button></div>)}<button className="nami-editor-add" onClick={()=>open("highlights",undefined,true)}>+ Dodaj wyróżnik</button></div>
    :card.group==="faq"?<div className="nami-editor-items"><button className="nami-editor-add" onClick={()=>open("faq")}>Edytuj nagłówek FAQ</button>{page.faq.items.map((o,i)=><div className="nami-editor-item" key={i}><button onClick={()=>open("faq",i)}>{o.question}</button><button className="nami-editor-delete" onClick={()=>void remove("faq",i)} aria-label={"Usuń "+o.question}>×</button></div>)}<button className="nami-editor-add" onClick={()=>open("faq",undefined,true)}>+ Dodaj pytanie</button></div>
    :<button className="admin-secondary" onClick={()=>open(card.group)}>Edytuj sekcję →</button>}
   </article>)}</div>
  </>}
  {editor&&<div className="admin-overlay" onClick={close}><section className="admin-modal nami-editor-modal" role="dialog" aria-modal="true" aria-label="Edytuj zawartość strony" onClick={e=>e.stopPropagation()}>
   <div className="modal-header"><div><div className="admin-eyebrow">EDYTOR STRONY</div><h2>{CARDS.find(x=>x.group===editor.group)?.title}</h2></div><button onClick={close} aria-label="Zamknij edytor">×</button></div>
   <div className="nami-editor-fields">{fieldsFor().map(field=><label key={field.key}><span>{field.label}</span>
    {field.kind==="textarea"?<textarea rows={4} value={form[field.key]??""} onChange={e=>modify(field.key,e.target.value)}/>
    :field.kind==="category"?<select value={form[field.key]??"reformer"} onChange={e=>modify(field.key,e.target.value)}><option value="reformer">Reformer</option><option value="mata">Mata</option><option value="indywidualne">Indywidualne</option></select>
    :<input type={field.kind==="number"?"number":field.kind==="email"?"email":field.kind==="url"?"url":"text"} min={field.kind==="number"?0:undefined} step={field.key==="price"?"0.01":field.kind==="number"?"1":undefined} value={form[field.key]??""} onChange={e=>modify(field.key,e.target.value)}/>}
    {field.kind==="image"&&<div className="nami-editor-upload">
     <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" disabled={uploading||saving} onChange={e=>{const file=e.target.files?.[0];if(file)void upload(file,field.key)}}/>
     {form[field.key]&&<img src={form[field.key]} alt="Podgląd zdjęcia" />}
     <small>Dodaj zdjęcie z urządzenia lub wklej adres URL. Do 6 MB.</small>
    </div>}
   </label>)}</div>
   {editor.group==="offers"&&<p className="nami-editor-tip">Zmiana tej ceny aktualizuje cennik na stronie, ale nie zmienia automatycznie ceny karnetu w bazie rezerwacji.</p>}
   {error&&<div className="admin-error" role="alert">{error}</div>}
   <div className="modal-actions"><button className="admin-secondary" disabled={saving||uploading} onClick={close}>Anuluj</button><button className="admin-primary" disabled={saving||uploading} onClick={()=>void save()}>{saving?"Zapisuję…":uploading?"Wysyłanie zdjęcia…":"Zapisz i opublikuj"}</button></div>
  </section></div>}
 </div>
}
