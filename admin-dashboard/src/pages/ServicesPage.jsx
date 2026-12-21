import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { supabase } from '../services/supabase';

const statuses = ['Submitted','Assigned','Scheduled','In progress','Completed','Cancelled'];
const emptyTech = { name: '', specialty: '', availability: 'Available', active: true };
export default function ServicesPage() {
  const [tab, setTab] = useState('Requests');
  const [requests, setRequests] = useState([]);
  const [techs, setTechs] = useState([]);
  const [stock, setStock] = useState([]);
  const [selected, setSelected] = useState(null);
  const [draft, setDraft] = useState(emptyTech);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('All');
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [r,t,p] = await Promise.all([
        supabase.from('service_requests').select('*, technicians(name)').order('created_at', { ascending: false }),
        supabase.from('technicians').select('*').order('name'),
        supabase.from('products').select('id,name,stock').eq('is_active', true).lte('stock', 5).order('stock')
      ]);
      if (r.error || t.error || p.error) throw r.error || t.error || p.error;
      const ids = [...new Set((r.data || []).map(x => x.user_id))];
      const names = ids.length ? await supabase.from('profiles').select('id,full_name').in('id', ids) : { data: [] };
      const byId = Object.fromEntries((names.data || []).map(x => [x.id, x]));
      setRequests((r.data || []).map(x => ({ ...x, profiles: byId[x.user_id] })));
      setTechs(t.data || []); setStock(p.data || []);
    } catch (e) { setError(e.message || 'Could not load service data.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  async function saveRequest(e) {
    e.preventDefault(); setSaving(true);
    const { error: err } = await supabase.from('service_requests').update({
      status: selected.status, technician_id: selected.technician_id || null,
      appointment_date: selected.appointment_date || null,
      quote_amount: selected.quote_amount === '' || selected.quote_amount == null ? null : Number(selected.quote_amount),
      staff_notes: selected.staff_notes || null, updated_at: new Date().toISOString()
    }).eq('id', selected.id);
    setSaving(false);
    if (err) return toast.error(err.message);
    toast.success('Request updated'); setSelected(null); load();
  }
  async function saveTech(e) {
    e.preventDefault();
    if (!draft.name.trim() || !draft.specialty.trim()) return;
    setSaving(true);
    const payload = { name: draft.name.trim(), specialty: draft.specialty.trim(), availability: draft.availability, active: draft.active };
    const { error: err } = draft.id
      ? await supabase.from('technicians').update(payload).eq('id', draft.id)
      : await supabase.from('technicians').insert(payload);
    setSaving(false);
    if (err) return toast.error(err.message);
    toast.success('Technician saved'); setDraft(emptyTech); load();
  }
  const field = (key, value) => setSelected({ ...selected, [key]: value });
  return <div>
    <div className="page-header"><div><h2 className="page-title">Technical services</h2><p className="page-subtitle">Manage after-sales work and personnel</p></div><button className="btn btn-secondary" onClick={load}>Refresh</button></div>
    <div style={{display:'flex',gap:10,flexWrap:'wrap',marginBottom:20}}>{['Requests','Technicians','Reports','Low stock'].map(x => <button key={x} className={'btn ' + (tab === x ? 'btn-primary' : 'btn-secondary')} onClick={() => setTab(x)}>{x}</button>)}</div>
    {loading && <p>Loading…</p>}{error && <p role="alert">{error}</p>}
    {!loading && !error && tab === 'Requests' && <div className="card">
      <div className="card-header"><select className="input" value={filter} onChange={e => setFilter(e.target.value)}>{['All',...statuses].map(x => <option key={x}>{x}</option>)}</select></div>
      <div className="table-wrap"><table><thead><tr><th>Customer</th><th>Service</th><th>Status</th><th>Technician</th><th></th></tr></thead><tbody>
      {requests.filter(r => filter === 'All' || r.status === filter).map(r => <tr key={r.id}><td>{r.profiles?.full_name || r.user_id}</td><td>{r.service_type} · {r.device_name}</td><td>{r.status}</td><td>{r.technicians?.name || 'Unassigned'}</td><td><button className="btn btn-secondary" onClick={() => setSelected({...r})}>Manage</button></td></tr>)}
      </tbody></table></div>{!requests.length && <p>No requests yet.</p>}
    </div>}
    {!loading && !error && tab === 'Technicians' && <div className="card" style={{padding:20}}>
      <form onSubmit={saveTech} style={{display:'grid',gap:10}}>
        <h3>{draft.id ? 'Edit technician' : 'Add technician'}</h3>
        {['name','specialty','availability'].map(k => <input key={k} className="input" placeholder={k} required value={draft[k]} onChange={e => setDraft({...draft,[k]:e.target.value})} />)}
        <label><input type="checkbox" checked={draft.active} onChange={e => setDraft({...draft,active:e.target.checked})} /> Active</label>
        <button className="btn btn-primary" disabled={saving}>Save technician</button>
        {draft.id && <button type="button" className="btn btn-secondary" onClick={() => setDraft(emptyTech)}>Cancel edit</button>}
      </form>
      {techs.map(t => <p key={t.id}>{t.name} · {t.specialty} · {t.availability} {t.active ? '' : '(inactive)'} <button className="btn btn-secondary" onClick={() => setDraft(t)}>Edit</button></p>)}
    </div>}
    {!loading && !error && tab === 'Reports' && <div className="card" style={{padding:20}}>
      <h3>Service overview</h3><p>Total requests {requests.length}</p>
      {statuses.map(s => <p key={s}>{s} · {requests.filter(r => r.status === s).length}</p>)}
      <p>Completed service estimates · RWF {requests.filter(r => r.status === 'Completed').reduce((a,r) => a + Number(r.quote_amount || 0),0).toLocaleString()}</p>
      <p>Average customer rating · {requests.some(r => r.rating) ? (requests.filter(r => r.rating).reduce((a,r) => a + r.rating,0) / requests.filter(r => r.rating).length).toFixed(1) : 'No ratings'}</p>
    </div>}
    {!loading && !error && tab === 'Low stock' && <div className="card" style={{padding:20}}><h3>Products with 5 or fewer units</h3>{stock.map(p => <p key={p.id}>{p.name} · {p.stock} units</p>)}{!stock.length && <p>No low stock products.</p>}</div>}
    {selected && <div className="modal-overlay" onClick={() => setSelected(null)}><form className="modal" style={{padding:24,display:'grid',gap:12,maxWidth:520,background:'white',borderRadius:14}} onClick={e => e.stopPropagation()} onSubmit={saveRequest}>
      <h3>{selected.service_type} · {selected.device_name}</h3><p>{selected.description}</p>
      <label>Status<select className="input" value={selected.status} onChange={e => field('status',e.target.value)}>{statuses.map(s => <option key={s}>{s}</option>)}</select></label>
      <label>Technician<select className="input" value={selected.technician_id || ''} onChange={e => field('technician_id',e.target.value)}><option value="">Unassigned</option>{techs.filter(t => t.active || t.id === selected.technician_id).map(t => <option key={t.id} value={t.id}>{t.name} · {t.specialty}</option>)}</select></label>
      <p>Preferred date · {selected.preferred_date || 'None'}</p>
      <label>Appointment<input className="input" type="date" value={selected.appointment_date || ''} onChange={e => field('appointment_date',e.target.value)} /></label>
      <label>Estimated cost (RWF)<input className="input" type="number" min="0" step="0.01" value={selected.quote_amount ?? ''} onChange={e => field('quote_amount',e.target.value)} /></label>
      <label>Staff notes<textarea className="input" value={selected.staff_notes || ''} onChange={e => field('staff_notes',e.target.value)} /></label>
      <button className="btn btn-primary" disabled={saving}>Save changes</button><button type="button" className="btn btn-secondary" onClick={() => setSelected(null)}>Cancel</button>
    </form></div>}
  </div>;
}
