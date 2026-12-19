'use client';
import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';

type Product = { id:string; name:string; description?:string|null; price:number; images?:string[]|null; stock_quantity?:number|null; categories?:{name?:string}|null };
type Category = { id:string; name:string };

const naira = (n:number) => new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',maximumFractionDigits:0}).format(n||0);

export default function HomePage() {
  const [products,setProducts] = useState<Product[]>([]);
  const [categories,setCategories] = useState<Category[]>([]);
  const [category,setCategory] = useState('All');
  const [search,setSearch] = useState('');
  const [cart,setCart] = useState<Product[]>([]);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');

  useEffect(() => {
    let active = true;
    if (!supabase) {
      setError('Store connection is not configured. Add the Supabase environment variables in Vercel.');
      setLoading(false);
      return () => { active = false; };
    }
    (async () => {
      const [c,p] = await Promise.all([
        supabase.from('categories').select('id,name').eq('is_active',true).order('name'),
        supabase.from('products').select('id,name,description,price,images,stock_quantity,categories(name)').eq('is_active',true).order('created_at',{ascending:false})
      ]);
      if (!active) return;
      if (c.error || p.error) setError(c.error?.message || p.error?.message || 'Unable to load products.');
      else { setCategories(c.data || []); setProducts((p.data || []) as Product[]); }
      setLoading(false);
    })();
    return () => { active = false; };
  }, []);

  const shown = useMemo(() => products.filter(p =>
    (category === 'All' || p.categories?.name === category) &&
    (!search || `${p.name} ${p.description || ''} ${p.categories?.name || ''}`.toLowerCase().includes(search.toLowerCase()))
  ),[products,category,search]);

  return <main>
    <header className="topbar"><a className="brand" href="/">JENNY’S <span>SIGNATURE</span></a><a href="#bag">BAG ({cart.length})</a></header>
    <section className="hero"><p className="eyebrow">CURATED WOMEN’S FASHION</p><h1>Find your next<br/><em>signature look.</em></h1><p>Fresh finds, standout pieces and everyday style — thoughtfully selected for you.</p><a className="shopButton" href="#shop">Explore the collection</a></section>
    <section className="shop" id="shop">
      <div className="heading"><div><p className="eyebrow">THE COLLECTION</p><h2>Shop the latest finds</h2></div><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search products…" aria-label="Search products"/></div>
      <nav className="categories"><button className={category==='All'?'active':''} onClick={()=>setCategory('All')}>All pieces</button>{categories.map(c=><button key={c.id} className={category===c.name?'active':''} onClick={()=>setCategory(c.name)}>{c.name}</button>)}</nav>
      {loading ? <p className="notice">Loading collection…</p> : error ? <p className="notice error">{error}</p> : shown.length===0 ? <p className="notice">No active products found. Add products in your store database to display them here.</p> :
      <div className="grid">{shown.map(p=><article className="product" key={p.id}><div className="photo">{p.images?.[0]?<img src={p.images[0]} alt={p.name}/>:<span>JENNY’S SIGNATURE</span>}{!(p.stock_quantity||0)&&<b>Sold out</b>}</div><p className="eyebrow">{p.categories?.name || 'New find'}</p><h3>{p.name}</h3><div className="productBottom"><strong>{naira(Number(p.price))}</strong><button disabled={!(p.stock_quantity||0)} onClick={()=>setCart(old=>[...old,p])}>Add to bag</button></div></article>)}</div>}
    </section>
    <section className="bag" id="bag"><p className="eyebrow">YOUR SELECTION</p><h2>Your shopping bag</h2>{cart.length===0?<p>Your bag is currently empty.</p>:<>{cart.map((p,i)=><p className="bagrow" key={`${p.id}-${i}`}>{p.name}<strong>{naira(Number(p.price))}</strong></p>)}<p className="bagrow"><b>Subtotal</b><strong>{naira(cart.reduce((s,p)=>s+Number(p.price),0))}</strong></p><p>Checkout and payment processing will be connected after store delivery and payment settings are configured.</p></>}</section>
    <footer><b>JENNY’S SIGNATURE</b><p>Curated women’s fashion. Made for your signature style.</p><small>© {new Date().getFullYear()} Jenny’s Signature. All rights reserved.</small></footer>
  </main>;
}
