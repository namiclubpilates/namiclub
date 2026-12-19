import {NextResponse} from "next/server";import {createClient} from "@supabase/supabase-js";
export const runtime="nodejs";
const url=process.env.SUPABASE_URL||process.env.NEXT_PUBLIC_SUPABASE_URL,service=process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY;
const format=(v:string)=>new Date(v).toLocaleString("pl-PL",{timeZone:"Europe/Warsaw",weekday:"long",day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"});
export async function GET(req:Request){
 const cron=process.env.CRON_SECRET,resend=process.env.RESEND_API_KEY,from=process.env.RESEND_FROM_EMAIL;
 if(!cron||req.headers.get("authorization")!=="Bearer "+cron)return NextResponse.json({error:"Unauthorized"},{status:401});
 if(!url||!service||!resend||!from)return NextResponse.json({error:"Reminder email service is not configured"},{status:503});
 const db=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}}),now=Date.now();let sent=0,skipped=0,failed=0;
 for(const type of ["24h","2h"] as const){
  const start=new Date(now+(type==="24h"?23:1)*3600000).toISOString(),end=new Date(now+(type==="24h"?25:3)*3600000).toISOString();
  const {data:bookings,error}=await db.from("bookings").select("id,user_id,class_sessions!inner(starts_at,class_types(name),instructors(name))").eq("status","confirmed").gte("class_sessions.starts_at",start).lt("class_sessions.starts_at",end);
  if(error)return NextResponse.json({error:"Unable to load upcoming bookings"},{status:500});
  for(const b of bookings||[]){
   const row:any=b;const session:any=Array.isArray(row.class_sessions)?row.class_sessions[0]:row.class_sessions;if(!session)continue;
   const {data:existing}=await db.from("booking_reminder_log").select("id").eq("booking_id",row.id).eq("reminder_type",type).maybeSingle();if(existing){skipped++;continue}
   const {data:claim,error:claimError}=await db.from("booking_reminder_log").insert({booking_id:row.id,reminder_type:type}).select("id").single();if(claimError||!claim){skipped++;continue}
   const {data:user,error:userError}=await db.auth.admin.getUserById(row.user_id);
   if(userError||!user?.user?.email){await db.from("booking_reminder_log").delete().eq("id",claim.id);failed++;continue}
   const className=Array.isArray(session.class_types)?session.class_types[0]?.name:session.class_types?.name||"Pilates";
   const instructor=Array.isArray(session.instructors)?session.instructors[0]?.name:session.instructors?.name;
   const when=format(session.starts_at),lead=type==="24h"?"jutro":"za około 2 godziny";
   const html='<div style="font-family:Arial,sans-serif;color:#4A3A2F;max-width:560px;margin:auto;padding:32px"><p style="letter-spacing:3px;color:#A96E53;font-size:11px">NAMI PILATES CLUB</p><h1 style="font-family:Georgia,serif;font-weight:400">Do zobaczenia na macie.</h1><p>Przypominamy, że '+(className||"Twoje zajęcia Pilates")+' odbędą się '+lead+'.</p><p><strong>'+when+'</strong>'+(instructor?"<br/>Prowadzi: "+instructor:"")+'</p><p style="color:#88786C;font-size:12px">Do zobaczenia,<br/>Nami Pilates Club</p></div>';
   const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+resend,"Content-Type":"application/json"},body:JSON.stringify({from,to:[user.user.email],subject:"Przypomnienie o zajęciach — Nami Pilates Club",html})});
   if(!response.ok){await db.from("booking_reminder_log").delete().eq("id",claim.id);failed++;}else sent++;
  }
 }
 return NextResponse.json({sent,skipped,failed});
}