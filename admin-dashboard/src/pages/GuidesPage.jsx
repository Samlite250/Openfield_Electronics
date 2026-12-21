import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { supabase } from '../services/supabase';
import { BookOpen, FileText, Pencil, PlayCircle, Plus } from 'lucide-react';
import './after-sales.css';

const empty = { title: '', category: '', steps: '', video_url: '', published: false };
export default function GuidesPage() {
  const [guides, setGuides] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const { data, error: err } = await supabase.from('learning_guides').select('*').order('created_at', { ascending: false });
    setError(err?.message || ''); setGuides(data || []);
  }, []);
  useEffect(() => { load(); }, [load]);
  async function save(e) {
    e.preventDefault();
    const steps = form.steps.split('\n').map(s => s.trim()).filter(Boolean);
    if (!steps.length) return toast.error('Add at least one step');
    const payload = { title: form.title.trim(), category: form.category.trim(), steps, video_url: form.video_url.trim() || null, published: form.published };
    setBusy(true);
    const { error: err } = form.id ? await supabase.from('learning_guides').update(payload).eq('id', form.id) : await supabase.from('learning_guides').insert(payload);
    setBusy(false);
    if (err) return toast.error(err.message);
    toast.success('Guide saved'); setForm(empty); load();
  }
  return <div className="care-page">
    <header className="care-hero"><div><div className="care-eyebrow"><span/> Practical education</div><h2>Learning guides</h2>
      <p>Prepare and publish practical instructions for your customers.</p></div><div className="care-hero-icon"><BookOpen size={32} strokeWidth={1.5}/></div></header>
    {error && <div className="care-alert" role="alert">{error}</div>}
    <div className="care-guide-layout">
      <form className="care-panel care-form" onSubmit={save}>
        <div className="care-form-title"><Plus size={19}/><h3>{form.id ? 'Edit guide' : 'New guide'}</h3></div>
        <p className="care-muted">Add a title, category and clear steps for the customer.</p>
        <label>Guide title<input required value={form.title} placeholder="e.g. Set up a new smartphone" onChange={e => setForm({...form,title:e.target.value})}/></label>
        <label>Category<input required value={form.category} placeholder="e.g. Smartphones" onChange={e => setForm({...form,category:e.target.value})}/></label>
        <label>Instructions<textarea required rows={6} value={form.steps} placeholder="Enter one step per line" onChange={e => setForm({...form,steps:e.target.value})}/><span className="care-muted">One step per line</span></label>
        <label>Video URL <span className="care-muted">Optional</span><input type="url" value={form.video_url || ''} placeholder="https://…" onChange={e => setForm({...form,video_url:e.target.value})}/></label>
        <label className="care-check"><input type="checkbox" checked={form.published} onChange={e => setForm({...form,published:e.target.checked})}/> Publish to learning centre</label>
        <div className="care-actions">{form.id && <button type="button" className="care-btn ghost" onClick={() => setForm(empty)}>Cancel edit</button>}
          <button className="care-btn primary" disabled={busy}>Save guide</button></div>
      </form>
      <section className="care-panel"><div className="care-panel-head"><div><h3>Guide library</h3><p>Published and draft content.</p></div><span className="care-count">{guides.length} guides</span></div>
        {guides.map(g => <div className="care-guide-row" key={g.id}>
          <span className="care-metric-icon">{g.video_url ? <PlayCircle size={19}/> : <FileText size={19}/>}</span>
          <div className="care-grow"><strong>{g.title}</strong><p className="care-muted">{g.category} · {g.steps.length} steps</p></div>
          <span className={'care-status ' + (g.published ? 'completed' : 'submitted')}>{g.published ? 'Published' : 'Draft'}</span>
          <button className="care-btn ghost" onClick={() => setForm({...g,steps:g.steps.join('\n'),video_url:g.video_url || ''})}><Pencil size={15}/> Edit</button>
        </div>)}
        {!guides.length && <div className="care-empty"><BookOpen size={28}/><strong>No guides yet</strong><p>Create your first guide using the form.</p></div>}
      </section>
    </div>
  </div>;
}
