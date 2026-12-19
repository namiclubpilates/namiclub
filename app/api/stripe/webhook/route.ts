import {NextResponse} from "next/server";
import {createHmac,timingSafeEqual} from "node:crypto";
import {createClient} from "@supabase/supabase-js";
export const runtime="nodejs";
function validSignature(body:string,header:string,secret:string){const parts=header.split(",").map(x=>x.split("="));const timestamp=parts.find(x=>x[0]==="t")?.[1];const signatures=parts.filter(x=>x[0]==="v1").map(x=>x[1]);if(!timestamp||!signatures.length||Math.abs(Date.now()/1000-Number(timestamp))>300)return false;const expected=createHmac("sha256",secret).update(timestamp+"."+body).digest();return signatures.some(sig=>{try{const supplied=Buffer.from(sig,"hex");return supplied.length===expected.length&&timingSafeEqual(supplied,expected)}catch{return false}})}
export async function POST(req:Request){
 const secret=process.env.STRIPE_WEBHOOK_SECRET,stripeKey=process.env.STRIPE_SECRET_KEY,url=process.env.SUPABASE_URL||process.env.NEXT_PUBLIC_SUPABASE_URL,service=process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!secret||!stripeKey||!url||!service)return NextResponse.json({error:"Webhook is not configured"},{status:503});
 const body=await req.text(),signature=req.headers.get("stripe-signature")||"";
 if(!validSignature(body,signature,secret))return NextResponse.json({error:"Invalid signature"},{status:400});
 try{
  const event=JSON.parse(body);
  if(event.type!=="checkout.session.completed")return NextResponse.json({received:true});
  const eventSession=event.data?.object;if(!eventSession?.id)return NextResponse.json({error:"Missing checkout session"},{status:400});
  const stripeResponse=await fetch("https://api.stripe.com/v1/checkout/sessions/"+encodeURIComponent(eventSession.id),{headers:{Authorization:"Bearer "+stripeKey}});
  const session=await stripeResponse.json();if(!stripeResponse.ok)return NextResponse.json({error:"Unable to verify checkout session"},{status:502});
  if(session.payment_status!=="paid")return NextResponse.json({received:true,pending:true});
  const orderId=session.metadata?.order_id;if(!orderId||!session.amount_total||session.currency!=="pln")return NextResponse.json({error:"Invalid payment metadata"},{status:400});
  const admin=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
  const {error:attachError}=await admin.from("stripe_pass_orders").update({stripe_checkout_session_id:session.id}).eq("id",orderId).is("stripe_checkout_session_id",null);
  if(attachError)return NextResponse.json({error:"Could not attach payment session"},{status:500});
  const {error}=await admin.rpc("fulfill_paid_pass_order",{p_event_id:event.id,p_event_type:event.type,p_session_id:session.id,p_payment_intent:typeof session.payment_intent==="string"?session.payment_intent:null,p_amount_total:session.amount_total,p_currency:session.currency});
  if(error)return NextResponse.json({error:"Pass fulfillment failed"},{status:500});
  return NextResponse.json({received:true});
 }catch{return NextResponse.json({error:"Webhook processing failed"},{status:500});}
}