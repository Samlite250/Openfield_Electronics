import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { supabase } from '../services/supabase';
import { Wrench, ClipboardList, Users, BarChart3, Package, RefreshCw, Search, ChevronRight, X, CalendarDays, Plus, Star } from 'lucide-react';
import './after-sales.css';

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
  const [search, setSearch] = useState('');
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
  const counts = Object.fromEntries(statuses.map(s => [s, requests.filter(r => r.status === s).length]));
  const visible = requests.filter(r => (filter === 'All' || r.status === filter) &&
    [r.device_name,r.service_type,r.profiles?.full_name,r.technicians?.name].some(v => (v || '').toLowerCase().includes(search.toLowerCase())));
  const tabs = [['Requests',ClipboardList],['Technicians',Users],['Reports',BarChart3],['Low stock',Package]];
  return <div className="care-page">
    <header className="care-hero">
      <div><div className="care-eyebrow"><span /> After-sales operations</div><h2>Technical services</h2>
        <p>Coordinate service requests, technicians and customer care.</p></div>
      <div className="care-hero-icon"><Wrench size={32} strokeWidth={1.5} /></div>
    </header>
    <div className="care-metrics">
      {[['Total requests',requests.length,ClipboardList],['Awaiting assignment',counts.Submitted,CalendarDays],['In progress',counts['In progress'],Wrench],['Completed',counts.Completed,Star]].map(([label,value,Icon]) =>
        <div className="care-metric" key={label}><span className="care-metric-icon"><Icon size={19}/></span><div><p>{label}</p><strong>{value}</strong></div></div>)}
    </div>
    <div className="care-toolbar"><nav className="care-tabs" aria-label="Service sections">{tabs.map(([name,Icon]) =>
      <button key={name} className={tab === name ? 'active' : ''} aria-current={tab === name ? 'page' : undefined} onClick={() => setTab(name)}><Icon size={16}/>{name}</button>)}</nav>
      <button className="care-btn ghost" onClick={load}><RefreshCw size={15}/> Refresh</button>
    </div>
    {loading && <div className="care-panel care-empty">Loading service workspace…</div>}
    {error && <div className="care-alert" role="alert">{error}</div>}
    {!loading && !error && tab === 'Requests' && <section className="care-panel">
      <div className="care-panel-head"><div><h3>Service queue</h3><p>Review and manage customer requests.</p></div><span className="care-count">{visible.length} requests</span></div>
      <div className="care-filters"><label className="care-search"><Search size={17}/><input placeholder="Search customer, device or technician" value={search} onChange={e => setSearch(e.target.value)}/></label>
        <select aria-label="Filter by status" value={filter} onChange={e => setFilter(e.target.value)}>{['All',...statuses].map(x => <option key={x} value={x}>{x === 'All' ? 'All statuses' : x}</option>)}</select></div>
      <div className="care-table-wrap"><table className="care-table"><thead><tr><th>Customer</th><th>Service</th><th>Status</th><th>Technician</th><th></th></tr></thead><tbody>
        {visible.map(r => <tr key={r.id}><td><strong>{r.profiles?.full_name || 'Customer'}</strong><small>{new Date(r.created_at).toLocaleDateString()}</small></td>
          <td><strong>{r.service_type}</strong><small>{r.device_name}</small></td><td><span className={'care-status ' + r.status.toLowerCase().replace(/ /g,'-')}>{r.status}</span></td>
          <td>{r.technicians?.name || 'Unassigned'}</td><td><button className="care-btn ghost" onClick={() => setSelected({...r})}>Manage <ChevronRight size={15}/></button></td></tr>)}
      </tbody></table></div>{!visible.length && <div className="care-empty"><ClipboardList size={28}/><strong>No matching requests</strong><p>New requests will appear here.</p></div>}
    </section>}
    {!loading && !error && tab === 'Technicians' && <div className="care-split">
      <section className="care-panel"><div className="care-panel-head"><div><h3>Technician directory</h3><p>Personnel and current availability.</p></div></div>
        {techs.map(t => <div key={t.id} className="care-list-row"><span className="care-avatar">{t.name.charAt(0).toUpperCase()}</span><div className="care-grow"><strong>{t.name}</strong><small>{t.specialty} · {t.availability}</small></div>
          <span className={'care-status ' + (t.active ? 'completed' : 'cancelled')}>{t.active ? 'Active' : 'Inactive'}</span><button className="care-btn ghost" onClick={() => setDraft(t)}>Edit</button></div>)}
        {!techs.length && <div className="care-empty">No technicians added yet.</div>}
      </section>
      <form className="care-panel care-form" onSubmit={saveTech}><div className="care-form-title"><Plus size={18}/><h3>{draft.id ? 'Edit technician' : 'Add technician'}</h3></div>
        {[['name','Full name'],['specialty','Specialty'],['availability','Availability']].map(([k,label]) => <label key={k}>{label}<input required value={draft[k]} onChange={e => setDraft({...draft,[k]:e.target.value})}/></label>)}
        <label className="care-check"><input type="checkbox" checked={draft.active} onChange={e => setDraft({...draft,active:e.target.checked})}/> Active technician</label>
        <button className="care-btn primary" disabled={saving}>Save technician</button>{draft.id && <button type="button" className="care-btn ghost" onClick={() => setDraft(emptyTech)}>Cancel edit</button>}
      </form>
    </div>}
    {!loading && !error && tab === 'Reports' && <section className="care-panel care-form">
      <div><h3>Service overview</h3><p className="care-muted">Request distribution and completed estimates.</p></div>
      {statuses.map(s => <div key={s} className="care-report-row"><span>{s}</span><div className="care-bar"><i style={{width:(requests.length ? counts[s]/requests.length*100 : 0) + '%'}}/></div><strong>{counts[s]}</strong></div>)}
      <div className="care-summary"><strong>RWF {requests.filter(r => r.status === 'Completed').reduce((a,r) => a + Number(r.quote_amount || 0),0).toLocaleString()}</strong><p>Completed service estimates</p></div>
      <p className="care-muted">Average rating · {requests.some(r => r.rating) ? (requests.filter(r => r.rating).reduce((a,r) => a + r.rating,0) / requests.filter(r => r.rating).length).toFixed(1) + ' / 5' : 'No ratings yet'}</p>
    </section>}
    {!loading && !error && tab === 'Low stock' && <section className="care-panel"><div className="care-panel-head"><div><h3>Low-stock inventory</h3><p>Active products with five or fewer units.</p></div></div>
      {stock.map(p => <div className="care-list-row" key={p.id}><span className="care-metric-icon"><Package size={18}/></span><strong className="care-grow">{p.name}</strong><span className="care-status submitted">{p.stock} units</span></div>)}
      {!stock.length && <div className="care-empty">No low-stock products.</div>}
    </section>}
    {selected && <div className="care-overlay" onClick={() => setSelected(null)}><form className="care-dialog care-form" role="dialog" aria-modal="true" aria-label="Manage service request" onClick={e => e.stopPropagation()} onSubmit={saveRequest}>
      <div className="care-dialog-head"><div><div className="care-kicker">Service request</div><h3>{selected.service_type} · {selected.device_name}</h3></div><button type="button" className="care-btn ghost" aria-label="Close" onClick={() => setSelected(null)}><X size={17}/></button></div>
      <p className="care-muted">{selected.description}</p>
      <label>Status<select value={selected.status} onChange={e => field('status',e.target.value)}>{statuses.map(s => <option key={s}>{s}</option>)}</select></label>
      <label>Technician<select value={selected.technician_id || ''} onChange={e => field('technician_id',e.target.value)}><option value="">Unassigned</option>{techs.filter(t => t.active || t.id === selected.technician_id).map(t => <option key={t.id} value={t.id}>{t.name} · {t.specialty}</option>)}</select></label>
      <p className="care-muted">Preferred date · {selected.preferred_date || 'None'}</p>
      <div className="care-fields"><label>Appointment<input type="date" value={selected.appointment_date || ''} onChange={e => field('appointment_date',e.target.value)}/></label>
      <label>Estimate (RWF)<input type="number" min="0" step="0.01" value={selected.quote_amount ?? ''} onChange={e => field('quote_amount',e.target.value)}/></label></div>
      <label>Staff notes<textarea rows={3} value={selected.staff_notes || ''} onChange={e => field('staff_notes',e.target.value)}/></label>
      <div className="care-actions"><button type="button" className="care-btn ghost" onClick={() => setSelected(null)}>Cancel</button><button className="care-btn primary" disabled={saving}>Save changes</button></div>
    </form></div>}
  </div>;
}
