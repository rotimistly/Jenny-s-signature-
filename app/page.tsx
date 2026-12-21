'use client';
import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';

type Product = { id:string; name:string; description?:string|null; price:number; images?:string[]|null; stock_quantity?:number|null; categories?:{name?:string}|null };
type Category = { id:string; name:string };\ntype StoreSettings = { bank_name?:string|null; bank_account_name?:string|null; bank_account_number?:string|null; payment_instructions?:string|null; whatsapp_phone?:string|null; instagram_url?:string|null; tiktok_url?:string|null; facebook_url?:string|null };

const naira = (n:number) => new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',maximumFractionDigits:0}).format(n||0);

export default function HomePage() {
  const [products,setProducts] = useState<Product[]>([]);
  const [categories,setCategories] = useState<Category[]>([]);
  const [category,setCategory] = useState('All');
  const [search,setSearch] = useState('');
  const [cart,setCart] = useState<Product[]>([]);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');\n  const [settings,setSettings] = useState<StoreSettings|null>(null);

  useEffect(() => {
    let active = true;
    if (!supabase) {
      setError('The store is getting ready. Please check back shortly.');
      setLoading(false);
      return () => { active = false; };
    }
    (async () => {
      const [c,p,s] = await Promise.all([
        supabase.from('categories').select('id,name').eq('is_active',true).order('name'),
        supabase.from('products').select('id,name,description,price,images,stock_quantity,categories(name)').eq('is_active',true).order('created_at',{ascending:false}),\n        supabase.from('store_settings').select('bank_name,bank_account_name,bank_account_number,payment_instructions,whatsapp_phone,instagram_url,tiktok_url,facebook_url').eq('id',true).maybeSingle()
      ]);
      if (!active) return;
      if (c.error || p.error) setError('We are having trouble loading the collection. Please refresh and try again.');
      else { setCategories(c.data || []); setProducts((p.data || []) as Product[]); setSettings((s.data||null) as StoreSettings|null); }
      setLoading(false);
    })();
    return () => { active = false; };
  }, []);

  const shown = useMemo(() => products.filter(p =>
    (category === 'All' || p.categories?.name === category) &&
    (!search || `${p.name} ${p.description || ''} ${p.categories?.name || ''}`.toLowerCase().includes(search.toLowerCase()))
  ),[products,category,search]);

  return <main>
    <header className="topbar"><a className="brand" href="/">JENNY’S <span>SIGNATURE</span></a><a href="#cart" aria-label={`Shopping cart with ${cart.length} items`}>CART ({cart.length})</a></header>
    <section className="hero"><p className="eyebrow">WOMEN’S CLOTHING • CURATED THRIFT FINDS</p><h1>Style that feels<br/><em>like you.</em></h1><p>Discover beautiful women’s clothing, standout thrift finds and everyday wardrobe favourites, carefully selected to make every look your signature.</p><a className="shopButton" href="#shop">Shop the collection</a></section>
    <section className="shop" id="shop">
      <div className="heading"><div><p className="eyebrow">JENNY’S SIGNATURE COLLECTION</p><h2>Find your next favourite</h2></div><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search clothes, styles and more…" aria-label="Search products"/></div>
      <nav className="categories"><button className={category==='All'?'active':''} onClick={()=>setCategory('All')}>All styles</button>{categories.map(c=><button key={c.id} className={category===c.name?'active':''} onClick={()=>setCategory(c.name)}>{c.name}</button>)}</nav>
      {loading ? <p className="notice">Loading the collection…</p> : error ? <p className="notice error">{error}</p> : shown.length===0 ? <p className="notice">No products are available in this collection just yet. Please check back soon.</p> :
      <div className="grid">{shown.map(p=><article className="product" key={p.id}><div className="photo">{p.images?.[0]?<img src={p.images[0]} alt={p.name}/>:<span>JENNY’S SIGNATURE</span>}{!(p.stock_quantity||0)&&<b>Sold out</b>}</div><p className="eyebrow">{p.categories?.name || 'New arrival'}</p><h3>{p.name}</h3><div className="productBottom"><strong>{naira(Number(p.price))}</strong><button disabled={!(p.stock_quantity||0)} onClick={()=>setCart(old=>[...old,p])}>Add to cart</button></div></article>)}</div>}
    </section>
    <section className="bag" id="cart"><p className="eyebrow">YOUR PICKS</p><h2>Your cart</h2>{cart.length===0?<p>Your cart is currently empty.</p>:<>{cart.map((p,i)=><p className="bagrow" key={`${p.id}-${i}`}>{p.name}<strong>{naira(Number(p.price))}</strong></p>)}<p className="bagrow"><b>Subtotal</b><strong>{naira(cart.reduce((s,p)=>s+Number(p.price),0))}</strong></p><div className="paymentDetails"><h3>Bank transfer details</h3>{settings?.bank_name&&settings?.bank_account_name&&settings?.bank_account_number?<><p><b>Bank:</b> {settings.bank_name}</p><p><b>Account name:</b> {settings.bank_account_name}</p><p><b>Account number:</b> {settings.bank_account_number}</p><p>{settings.payment_instructions}</p><p>Please confirm the final order total and account details with the store before transferring.</p></>:<p>Bank transfer details will appear here when the store owner adds the account in the private admin dashboard.</p>}</div>{settings?.whatsapp_phone&&<p>For order assistance, contact the store on WhatsApp: <a href={`https://wa.me/${settings.whatsapp_phone.replace(/[^0-9]/g,'')}`}>Chat with Jenny’s Signature</a></>}</>}</section>
    <footer><b>JENNY’S SIGNATURE</b><p>Women’s fashion and curated thrift finds. Discover a look that feels like your signature.</p><div className="socialLinks">{settings?.instagram_url&&<a href={settings.instagram_url} target="_blank" rel="noreferrer">Instagram</a>}{settings?.tiktok_url&&<a href={settings.tiktok_url} target="_blank" rel="noreferrer">TikTok</a>}{settings?.facebook_url&&<a href={settings.facebook_url} target="_blank" rel="noreferrer">Facebook</a>}</div><small>© {new Date().getFullYear()} Jenny’s Signature. All rights reserved.</small></footer>
  </main>;
}
