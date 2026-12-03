import { useState } from 'react';
import Modal from './Modal.jsx';
import { today } from '../utils.js';

export default function MadeForm({ video, onSave, onClose }) {
  const [uploadLink, setLink] = useState('');
  const [uploadDate, setDate] = useState(today());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await onSave({ status: 'done', uploadLink, uploadDate });
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <Modal title="Mark as made" onClose={onClose}>
      <form className="mb" onSubmit={submit}>
        <p className="muted">{video.title || video.prompt.slice(0, 100)}</p>
        <label className="f">
          <span>
            Uploaded link <small>Optional</small>
          </span>
          <input className="in" type="url" value={uploadLink} onChange={(e) => setLink(e.target.value)} placeholder="https://…" autoFocus />
        </label>
        <label className="f">
          Upload date
          <input className="in" type="date" value={uploadDate} onChange={(e) => setDate(e.target.value)} required />
        </label>
        {error && <p className="err">{error}</p>}
        <div className="foot">
          <button type="button" className="btn ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn ok" disabled={busy}>
            {busy ? 'Saving…' : '✓ Move to Made'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
