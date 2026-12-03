import { useState } from 'react';
import Modal from './Modal.jsx';
import PlatformMark from './PlatformMark.jsx';
import { plat } from '../utils.js';

export default function PagesManager({ pages, videos, onCreate, onUpdate, onDelete, onClose }) {
  const [name, setName] = useState('');
  const [platform, setPlatform] = useState('facebook');
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const count = (id) => videos.filter((v) => v.page === id).length;

  function reset() {
    setEditing(null);
    setName('');
    setPlatform('facebook');
  }

  async function run(fn) {
    setBusy(true);
    setError('');
    try {
      await fn();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function submit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    run(async () => {
      if (editing) await onUpdate(editing._id, { name: name.trim(), platform });
      else await onCreate({ name: name.trim(), platform });
      reset();
    });
  }

  return (
    <Modal title="Your pages & channels" onClose={onClose}>
      <form className="mb" onSubmit={submit}>
        <div className="plist">
          {pages.length === 0 && <p className="muted">No pages yet. Add your first Facebook page or YouTube channel below.</p>}
          {pages.map((p) => {
            const n = count(p._id);
            return (
              <div className="prow" key={p._id}>
                <PlatformMark platform={p.platform} />
                <b>{p.name}</b>
                <small>
                  {n} prompt{n === 1 ? '' : 's'}
                </small>
                <button
                  type="button"
                  className="btn sm ghost"
                  onClick={() => {
                    setEditing(p);
                    setName(p.name);
                    setPlatform(plat(p.platform));
                  }}
                >
                  Rename
                </button>
                <button type="button" className="btn sm ghost danger" onClick={() => setToDelete(p)}>
                  Delete
                </button>
              </div>
            );
          })}
        </div>

        {toDelete && (
          <div className="confirm">
            Delete <b>{toDelete.name}</b>
            {count(toDelete._id) > 0 && ` and its ${count(toDelete._id)} prompt${count(toDelete._id) === 1 ? '' : 's'}`}? This can't
            be undone.{' '}
            <button
              type="button"
              className="btn sm danger"
              disabled={busy}
              onClick={() =>
                run(async () => {
                  await onDelete(toDelete._id);
                  if (editing?._id === toDelete._id) reset();
                  setToDelete(null);
                })
              }
            >
              Yes, delete
            </button>{' '}
            <button type="button" className="btn sm ghost" onClick={() => setToDelete(null)}>
              Keep it
            </button>
          </div>
        )}

        <label className="f">
          {editing ? 'Rename page' : 'Add a new page'}
          <input
            className="in"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Page or channel name"
            maxLength={80}
            required
          />
        </label>
        <div className="radios" role="radiogroup" aria-label="Platform">
          {[
            ['facebook', 'Facebook'],
            ['youtube', 'YouTube'],
            ['other', 'Other'],
          ].map(([v, l]) => (
            <label key={v}>
              <input type="radio" name="platform" value={v} checked={platform === v} onChange={() => setPlatform(v)} /> {l}
            </label>
          ))}
        </div>
        {error && <p className="err">{error}</p>}
        <div className="foot">
          {editing && (
            <button type="button" className="btn ghost left" onClick={reset}>
              Cancel edit
            </button>
          )}
          <button className="btn pri" disabled={busy}>
            {editing ? 'Save changes' : '+ Add page'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
