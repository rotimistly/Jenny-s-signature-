import {NextRequest,NextResponse} from 'next/server';
function sameOrigin(req:NextRequest){const origin=req.headers.get('origin');if(!origin)return false;try{return new URL(origin).origin===req.nextUrl.origin}catch{return false}}
export async function POST(req:NextRequest){if(!sameOrigin(req))return NextResponse.json({error:'Invalid request origin'},{status:403});const r=NextResponse.json({ok:true});r.cookies.set('jenny_admin','',{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/',maxAge:0});return r}
