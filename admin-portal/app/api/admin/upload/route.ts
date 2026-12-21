import {NextRequest,NextResponse} from 'next/server';
import {createClient} from '@supabase/supabase-js';
import {isAdmin} from '@/lib/admin-auth';
export const runtime='nodejs';
function sameOrigin(req:NextRequest){const origin=req.headers.get('origin');if(!origin)return false;try{return new URL(origin).origin===req.nextUrl.origin}catch{return false}}

export async function POST(req:NextRequest){
 if(!sameOrigin(req))return NextResponse.json({error:'Invalid request origin'},{status:403});
 if(!await isAdmin())return NextResponse.json({error:'Unauthorised'},{status:401});
 try{
  const file=(await req.formData()).get('file');
  if(!(file instanceof File))return NextResponse.json({error:'Choose an image file.'},{status:400});
  const allowed=['image/jpeg','image/png','image/webp','image/avif'];
  if(!allowed.includes(file.type))return NextResponse.json({error:'Use JPG, PNG, WebP or AVIF.'},{status:400});
  if(file.size>10*1024*1024)return NextResponse.json({error:'Image must be 10 MB or smaller.'},{status:400});
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url||!key)return NextResponse.json({error:'Supabase server configuration is missing.'},{status:503});
  const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
  const ext=file.type==='image/jpeg'?'jpg':file.type.split('/')[1];
  const path='products/'+crypto.randomUUID()+'.'+ext;
  const {error}=await db.storage.from('store-media').upload(path,Buffer.from(await file.arrayBuffer()),{contentType:file.type,upsert:false});
  if(error)throw error;
  const {data}=db.storage.from('store-media').getPublicUrl(path);
  return NextResponse.json({url:data.publicUrl,path});
 }catch(e:any){return NextResponse.json({error:e.message||'Upload failed.'},{status:500})}
}