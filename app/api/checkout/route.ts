import {NextRequest,NextResponse} from 'next/server';
import {createHash,randomBytes} from 'node:crypto';
import {createHash,randomBytes} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
export const runtime='nodejs';
function db(){const u=process.env.NEXT_PUBLIC_SUPABASE_URL,k=process.env.SUPABASE_SERVICE_ROLE_KEY;if(!u||!k)throw new Error('Store connection is unavailable.');return createClient(u,k,{auth:{persistSession:false,autoRefreshToken:false}})}
export async function POST(req:NextRequest){
 try{
  const b=await req.json();const name=String(b.customer_name||'').trim(),phone=String(b.phone||'').trim(),address=String(b.delivery_address||'').trim(),city=String(b.city||'').trim(),state=String(b.state||'').trim(),email=String(b.email||'').trim(),items=Array.isArray(b.items)?b.items:[];
  if(name.length<2||phone.length<7||address.length<5||!city||!state||!items.length||items.length>30)return NextResponse.json({error:'Enter your name, phone, full delivery address, city, state and at least one item.'},{status:400});
  const client=db();const receiptToken=randomBytes(32).toString('base64url');const receiptTokenHash=createHash('sha256').update(receiptToken).digest('hex');const ids=[...new Set(items.map((x:any)=>String(x.id)))];const {data:products,error}=await client.from('products').select('id,name,price,stock_quantity,is_active').in('id',ids);if(error)throw error;
  const lines=items.map((it:any)=>{const p=products?.find(x=>x.id===String(it.id));const q=Math.max(1,Math.min(20,Math.floor(Number(it.quantity)||1)));if(!p||!p.is_active||Number(p.stock_quantity)<q)throw new Error('A selected item is unavailable or has insufficient stock. Refresh the collection and try again.');return {product_id:p.id,product_name:p.name,unit_price:Number(p.price),quantity:q,selected_size:it.size?String(it.size).slice(0,40):null,line_total:Number(p.price)*q}});
  const subtotal=lines.reduce((s:number,x:any)=>s+x.line_total,0);const {data:settings}=await client.from('store_settings').select('delivery_fee_default').eq('id',true).maybeSingle();const fee=Number(settings?.delivery_fee_default||0);const {data:order,error:oe}=await client.from('orders').insert({customer_name:name,email:email||null,phone,delivery_address:address,city,state,delivery_fee:fee,subtotal,total:subtotal+fee,payment_method:'bank_transfer',payment_status:'awaiting_payment',status:'pending',receipt_upload_token_hash:receiptTokenHash}).select().single();if(oe)throw oe;
  const {error:ie}=await client.from('order_items').insert(lines.map(x=>({...x,order_id:order.id})));if(ie){await client.from('orders').delete().eq('id',order.id);throw ie}
  return NextResponse.json({order:{id:order.id,order_number:order.order_number,total:order.total,subtotal:order.subtotal,delivery_fee:order.delivery_fee,receipt_token:receiptToken}});
 }catch(e:any){return NextResponse.json({error:e.message||'Unable to place order.'},{status:400})}
}