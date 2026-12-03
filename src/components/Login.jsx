import { useEffect, useState } from 'react';
import { api, setToken } from '../api.js';

export default function Login({ onLogin }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [server, setServer] = useState('checking'); // checking | up | down

  // Render free servers sleep; ping early so it wakes while you type.
  useEffect(() => {
    let alive = true;
    api
      .health()
      .then(() => alive && setServer('up'))
      .catch(() => alive && setServer('down'));
    return () => {
      alive = false;
    };
  }, []);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { token } = await api.login(password);
      setToken(token);
      onLogin();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login">
      <div className="stripes" aria-hidden="true" />
      <form className="login-card" onSubmit={submit}>
        <div className="brand">
          <div className="dot" aria-hidden="true" />
          <div>
            <h1>Prompt Vault</h1>
            <p>Save every video idea. Never forget a winner.</p>
          </div>
        </div>
        <label className="f">
          Password
          <input
            className="in"
            type="password"
            autoFocus
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {error && <p className="err">{error}</p>}
        <button className="btn pri wide" disabled={busy}>
          {busy ? 'Opening…' : 'Open my vault'}
        </button>
        <p className={`srv ${server}`}>
          {server === 'checking' && 'Waking up the server… (first load can take up to a minute)'}
          {server === 'up' && 'Server is online'}
          {server === 'down' && 'Server not reachable yet — it may still be waking up.'}
        </p>
      </form>
    </div>
  );
}
