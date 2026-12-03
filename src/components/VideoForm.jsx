import { useState } from 'react';
import Modal from './Modal.jsx';
import { PLATFORM, plat, today } from '../utils.js';

export default function VideoForm({ video, pages, defaultPage, onSave, onDelete, onClose }) {
  const [form, setForm] = useState(() => ({
    page: video?.page || defaultPage || pages[0]?._id || '',
    prompt: video?.prompt || '',
    title: video?.title || '',
    description: video?.description || '',
    tags: (video?.tags || []).join(', '),
    status: video?.status || 'todo',
    uploadLink: video?.uploadLink || '',
    uploadDate: video?.uploadDate || today(),
  }));
  const [confirmDel, setConfirmDel] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const body = {
      ...form,
      tags: form.tags.split(',').map((t) => t.trim().replace(/^#/, '')).filter(Boolean),
    };
    if (body.status === 'todo') {
      body.uploadLink = '';
      body.uploadDate = '';
    }
    try {
      await onSave(body);
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  async function del() {
    setBusy(true);
    try {
      await onDelete();
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <Modal title={video ? 'Edit prompt' : 'New prompt'} onClose={onClose}>
      <form className="mb" onSubmit={submit}>
        <label className="f">
          Page
          <select className="in" value={form.page} onChange={set('page')} required>
            {pages.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name} ({PLATFORM[plat(p.platform)].label})
              </option>
            ))}
          </select>
        </label>
        <label className="f">
          <span>
            Video prompt <small>Paste the AI prompt you found</small>
          </span>
          <textarea className="in" rows={5} value={form.prompt} onChange={set('prompt')} required autoFocus />
        </label>
        <label className="f">
          Title
          <input className="in" value={form.title} onChange={set('title')} maxLength={300} />
        </label>
        <label className="f">
          Description
          <textarea className="in" rows={4} value={form.description} onChange={set('description')} />
        </label>
        <label className="f">
          <span>
            Tags <small>Separate with commas</small>
          </span>
          <input className="in" value={form.tags} onChange={set('tags')} placeholder="ai video, funny cats, shorts" />
        </label>
        <div className="radios" role="radiogroup" aria-label="Status">
          <label>
            <input type="radio" name="status" value="todo" checked={form.status === 'todo'} onChange={set('status')} /> Not
            made yet
          </label>
          <label>
            <input type="radio" name="status" value="done" checked={form.status === 'done'} onChange={set('status')} /> Made
            &amp; uploaded
          </label>
        </div>
        {form.status === 'done' && (
          <div className="row2">
            <label className="f">
              Uploaded link
              <input className="in" type="url" value={form.uploadLink} onChange={set('uploadLink')} placeholder="https://…" />
            </label>
            <label className="f">
              Upload date
              <input className="in" type="date" value={form.uploadDate} onChange={set('uploadDate')} />
            </label>
          </div>
        )}
        {error && <p className="err">{error}</p>}
        {confirmDel && (
          <div className="confirm">
            Delete this prompt for good?{' '}
            <button type="button" className="btn sm danger" onClick={del} disabled={busy}>
              Yes, delete
            </button>{' '}
            <button type="button" className="btn sm ghost" onClick={() => setConfirmDel(false)}>
              Keep it
            </button>
          </div>
        )}
        <div className="foot">
          {video && (
            <button type="button" className="btn ghost danger left" onClick={() => setConfirmDel(true)}>
              Delete
            </button>
          )}
          <button type="button" className="btn ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn pri" disabled={busy}>
            {busy ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
