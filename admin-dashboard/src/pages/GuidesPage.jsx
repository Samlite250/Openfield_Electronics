import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { supabase } from '../services/supabase';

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
  return <div>
    <div className="page-header"><div><h2 className="page-title">Learning guides</h2><p className="page-subtitle">Publish practical product tutorials</p></div></div>
    {error && <p role="alert">{error}</p>}
    <form className="card" style={{padding:20,display:'grid',gap:12}} onSubmit={save}>
      <h3>{form.id ? 'Edit guide' : 'New guide'}</h3>
      {['title','category'].map(k => <label key={k}>{k}<input className="input" required value={form[k]} onChange={e => setForm({...form,[k]:e.target.value})} /></label>)}
      <label>Steps, one per line<textarea className="input" required rows={5} value={form.steps} onChange={e => setForm({...form,steps:e.target.value})} /></label>
      <label>Video URL (optional)<input className="input" type="url" value={form.video_url || ''} onChange={e => setForm({...form,video_url:e.target.value})} /></label>
      <label><input type="checkbox" checked={form.published} onChange={e => setForm({...form,published:e.target.checked})} /> Published</label>
      <button className="btn btn-primary" disabled={busy}>Save guide</button>
      {form.id && <button type="button" className="btn btn-secondary" onClick={() => setForm(empty)}>Cancel edit</button>}
    </form>
    <div className="card" style={{padding:20,marginTop:16}}>{guides.map(g => <p key={g.id}>{g.title} · {g.category} · {g.published ? 'Published' : 'Draft'} <button className="btn btn-secondary" onClick={() => setForm({...g,steps:g.steps.join('\n'),video_url:g.video_url || ''})}>Edit</button></p>)}</div>
  </div>;
}
