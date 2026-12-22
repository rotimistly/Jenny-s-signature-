import {NextRequest,NextResponse} from 'next/server';
import {createClient} from '@supabase/supabase-js';
import {isAdmin} from '@/lib/admin-auth';

export const runtime='nodejs';

function trustedOrigin(req:NextRequest){
  const origin=req.headers.get('origin');
  if(!origin)return false;
  let parsed:URL;
  try{parsed=new URL(origin)}catch{return false}
  if(parsed.protocol!=='https:'&&parsed.hostname!=='localhost'&&parsed.hostname!=='127.0.0.1')return false;
  const expected=new URL(req.url).origin;
  if(parsed.origin!==expected)return false;
  const fetchSite=req.headers.get('sec-fetch-site');
  if(fetchSite&&fetchSite!=='same-origin')return false;
  const referer=req.headers.get('referer');
  if(referer){try{if(new URL(referer).origin!==expected)return false}catch{return false}}
  return true;
}

function db(){
  const u=process.env.NEXT_PUBLIC_SUPABASE_URL||process.env.SUPABASE_URL;
  const k=process.env.SUPABASE_SERVICE_ROLE_KEY||process.env.SUPABASE_SECRET_KEY;
  if(!u||!k)throw new Error('Database unavailable');
  return createClient(u,k,{auth:{persistSession:false,autoRefreshToken:false}});
}

export async function POST(req:NextRequest){
  if(!trustedOrigin(req))return NextResponse.json({error:'Request origin rejected.'},{status:403});
  if(req.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')return NextResponse.json({error:'JSON requests only.'},{status:415});
  if(!await isAdmin())return NextResponse.json({error:'Unauthorised'},{status:401});
  try{
    const raw=await req.text();
    if(raw.length>12000)return NextResponse.json({error:'Message request is too large.'},{status:413});
    const b=JSON.parse(raw);
    const title=String(b.title||'Jenny’s Signature update').trim().slice(0,120);
    const message=String(b.message||'').trim();
    const orderId=b.order_id?String(b.order_id):null;
    const customerAccountId=b.customer_account_id?String(b.customer_account_id):null;
    if(!message||message.length>2000)return NextResponse.json({error:'Enter a message of 1–2,000 characters.'},{status:400});
    const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if(orderId&&!uuid.test(orderId))return NextResponse.json({error:'Invalid order reference.'},{status:400});
    if(customerAccountId&&!uuid.test(customerAccountId))return NextResponse.json({error:'Invalid customer reference.'},{status:400});
    if(orderId&&customerAccountId)return NextResponse.json({error:'Choose a customer or an order, not both.'},{status:400});
    const client=db();
    let ids:string[]=[];
    if(orderId){
      const {data,error}=await client.from('orders').select('customer_account_id').eq('id',orderId).single();
      if(error)throw error;
      if(data?.customer_account_id)ids=[data.customer_account_id];
    }else if(customerAccountId){
      const {data,error}=await client.from('customer_login_accounts').select('id').eq('id',customerAccountId).maybeSingle();
      if(error)throw error;
      if(data?.id)ids=[data.id];
    }else{
      const {data,error}=await client.from('customer_login_accounts').select('id');
      if(error)throw error;
      ids=(data||[]).map((x:any)=>x.id);
    }
    if(!ids.length)return NextResponse.json({error:'No registered customer accounts are linked to this order.'},{status:404});
    const rows=ids.map(customer_account_id=>({customer_account_id,order_id:orderId,title,message}));
    const {error}=await client.from('customer_notifications').insert(rows);
    if(error)throw error;
    return NextResponse.json({sent:rows.length});
  }catch(e:any){
    return NextResponse.json({error:e instanceof SyntaxError?'Invalid JSON request.':e.message||'Unable to send notification.'},{status:400});
  }
}

export async function PATCH(){return NextResponse.json({error:'Method not allowed.'},{status:405,headers:{Allow:'POST'}})}
export async function PUT(){return NextResponse.json({error:'Method not allowed.'},{status:405,headers:{Allow:'POST'}})}
export async function DELETE(){return NextResponse.json({error:'Method not allowed.'},{status:405,headers:{Allow:'POST'}})}
