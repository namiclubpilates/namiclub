import {NextResponse} from "next/server";
import {createClient} from "@supabase/supabase-js";
export const runtime="nodejs";
const url=process.env.SUPABASE_URL||process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||process.env.SUPABASE_ANON_KEY;
const service=process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY;
export async function POST(req:Request){
 try{
  const stripeKey=process.env.STRIPE_SECRET_KEY;
  if(!url||!anon||!service||!stripeKey)return NextResponse.json({error:"Płatności nie są jeszcze skonfigurowane. Skontaktuj się ze studiem."},{status:503});
  const auth=req.headers.get("authorization")||"",token=auth.startsWith("Bearer ")?auth.slice(7):"";
  if(!token)return NextResponse.json({error:"Zaloguj się, aby kupić karnet."},{status:401});
  const authClient=createClient(url,anon,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:{user},error:authError}=await authClient.auth.getUser(token);
  if(authError||!user)return NextResponse.json({error:"Sesja wygasła. Zaloguj się ponownie."},{status:401});
  const {passTypeId}=await req.json();
  if(typeof passTypeId!=="string")return NextResponse.json({error:"Nieprawidłowy karnet."},{status:400});
  const admin=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:pass,error:passError}=await admin.from("pass_types").select("id,name,entries,validity_days,price_cents,active").eq("id",passTypeId).eq("active",true).single();
  if(passError||!pass||pass.price_cents<=0)return NextResponse.json({error:"Ten karnet nie jest obecnie dostępny do zakupu online."},{status:400});
  const {data:order,error:orderError}=await admin.from("stripe_pass_orders").insert({user_id:user.id,pass_type_id:pass.id,amount_total:pass.price_cents,currency:"pln",status:"pending"}).select("id").single();
  if(orderError||!order)return NextResponse.json({error:"Nie udało się utworzyć zamówienia. Spróbuj ponownie."},{status:500});
  const origin=new URL(req.url).origin;
  const form=new URLSearchParams();
  form.set("mode","payment");form.set("success_url",origin+"/zakup-karnetu/sukces?session_id={CHECKOUT_SESSION_ID}");form.set("cancel_url",origin+"/zakup-karnetu?status=cancelled");
  form.set("client_reference_id",order.id);form.set("customer_email",user.email||"");
  form.set("line_items[0][quantity]","1");form.set("line_items[0][price_data][currency]","pln");form.set("line_items[0][price_data][unit_amount]",String(pass.price_cents));form.set("line_items[0][price_data][product_data][name]",pass.name);
  form.set("metadata[order_id]",order.id);form.set("metadata[user_id]",user.id);form.set("metadata[pass_type_id]",pass.id);
  const response=await fetch("https://api.stripe.com/v1/checkout/sessions",{method:"POST",headers:{Authorization:"Bearer "+stripeKey,"Content-Type":"application/x-www-form-urlencoded","Idempotency-Key":"nami-pass-"+order.id},body:form.toString()});
  const session=await response.json();
  if(!response.ok||!session.url){await admin.from("stripe_pass_orders").update({status:"failed"}).eq("id",order.id);return NextResponse.json({error:"Nie udało się uruchomić płatności. Spróbuj ponownie później."},{status:502});}
  const {error:updateError}=await admin.from("stripe_pass_orders").update({stripe_checkout_session_id:session.id}).eq("id",order.id);
  if(updateError)return NextResponse.json({error:"Zamówienie utworzono, ale nie udało się zapisać sesji płatności. Skontaktuj się ze studiem."},{status:500});
  return NextResponse.json({url:session.url});
 }catch{return NextResponse.json({error:"Wystąpił nieoczekiwany błąd podczas zakupu."},{status:500});}
}