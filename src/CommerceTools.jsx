import React,{useEffect,useState} from 'react';
import {Check,MapPin,Package,Truck,Clock,Printer,Trash2,ArrowRight,Mail} from 'lucide-react';
import {db,safeError} from './store';
import {money} from './products';
import {useBrand} from './Brand';
const fields=[['name','Full name'],['phone','Phone number'],['street','Street address'],['city','City'],['postal','Postal code'],['country','Country']];
export function AddressBook({user}){
 const [rows,setRows]=useState([]),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 async function refresh(){const {data,error}=await db.from('customer_addresses').select('*').eq('user_id',user.id).order('created_at');if(error)throw error;setRows(data||[])}
 useEffect(()=>{refresh().catch(e=>setError(safeError(e)))},[user.id]);
 async function add(e){e.preventDefault();const form=e.currentTarget;setBusy(true);try{const {error}=await db.from('customer_addresses').insert({...Object.fromEntries(new FormData(form)),user_id:user.id});if(error)throw error;await refresh();form.reset();setError('')}catch(e){setError(safeError(e))}finally{setBusy(false)}}
 async function remove(id){setBusy(true);try{const {error}=await db.from('customer_addresses').delete().eq('id',id).eq('user_id',user.id);if(error)throw error;await refresh()}catch(e){setError(safeError(e))}finally{setBusy(false)}}
 return <section className="account-orders address-box"><h2><MapPin size={22}/> Saved addresses</h2><div className="saved-address-grid">{rows.map(a=><article key={a.id}><b>{a.label}</b><p>{a.name}<br/>{a.street}, {a.city} {a.postal}<br/>{a.country}</p><button disabled={busy} className="underlink" onClick={()=>remove(a.id)}><Trash2 size={14}/> Remove</button></article>)}</div><details><summary>Add a delivery address</summary><form onSubmit={add} className="address-fields"><label className="field">Address label<input name="label" placeholder="Home" maxLength={40} required/></label>{fields.map(([name,label])=><label className="field" key={name}>{label}<input name={name} maxLength={140} type={name==='phone'?'tel':'text'} required/></label>)}<button className="primary" disabled={busy}>Save address</button></form></details>{error&&<p role="alert" className="error">{error}</p>}</section>
}
export function MarketingPreference({user}){
 const [opt,setOpt]=useState(false),[ready,setReady]=useState(false),[message,setMessage]=useState('');
 useEffect(()=>{let active=true;db.from('marketing_preferences').select('opted_in').eq('user_id',user.id).maybeSingle().then(({data,error})=>{if(!active)return;if(error)setMessage(safeError(error));else{setOpt(data?.opted_in===true);setReady(true)}});return()=>{active=false}},[user.id]);
 async function change(e){const checked=e.target.checked;setReady(false);const {error}=await db.from('marketing_preferences').upsert({user_id:user.id,opted_in:checked,updated_at:new Date().toISOString()});if(error)setMessage(safeError(error));else{setOpt(checked);setMessage('Preference saved.')}setReady(true)}
 return <section className="account-orders"><h2><Mail size={20}/> Email preferences</h2><label className="admin-check"><input type="checkbox" checked={opt} disabled={!ready} onChange={change}/> I would like to receive collection news and offers.</label><p className="muted">Optional. You can change this preference at any time.</p>{message&&<p role="status">{message}</p>}</section>
}
const states=[['pending','Order received',Clock],['processing','Preparing order',Package],['packed','Packed',Check],['shipped','Shipped',Truck],['delivered','Delivered',Check]];
export function OrderJourney({order}){
 const brand=useBrand();const [open,setOpen]=useState(false);
 const current=states.findIndex(s=>s[0]===order.status),events=order.order_events||[];
 return <div className="order-journey">{order.status==='cancelled'?<p className="notice">This order was cancelled.</p>:<ol className="journey-steps">{states.map(([state,label,Icon],i)=>{const event=events.find(e=>e.status===state);return <li key={state} className={i<=current?'done':''}><span className="journey-icon"><Icon size={19}/></span><b>{label}</b>{event&&<small>{new Date(event.created_at).toLocaleDateString()}</small>}</li>})}</ol>}<button className="secondary-btn" onClick={()=>setOpen(o=>!o)}><Printer size={16}/> {open?'Close order receipt':'View order receipt'}</button>{open&&<section className="order-receipt"><h2>{brand.store_name} · Order receipt</h2><p>Order {order.id} · {new Date(order.created_at).toLocaleString()}</p><p>Payment: {order.payment_status} / Cash on delivery</p>{order.order_items.map(i=><div className="summary-line" key={i.product_id+i.size}><span>{i.name} · {i.size} × {i.quantity}</span><b>{money(i.unit_price_cents*i.quantity/100)}</b></div>)}{[['Subtotal',order.subtotal_cents],['Discount',-order.discount_cents],['Shipping',order.shipping_cents],['Tax',order.tax_cents],['Total',order.total_cents]].map(([label,amount])=><div className="summary-line" key={label}><span>{label}</span><b>{money((amount||0)/100)}</b></div>)}<p>This is an order receipt, not a tax invoice or proof of payment.</p><button className="primary" onClick={()=>window.print()}><Printer size={16}/> Print / save PDF</button></section>}</div>
}
