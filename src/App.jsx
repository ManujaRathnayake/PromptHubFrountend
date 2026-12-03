import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, getToken, setToken } from './api.js';
import Login from './components/Login.jsx';
import VideoCard from './components/VideoCard.jsx';
import VideoForm from './components/VideoForm.jsx';
import MadeForm from './components/MadeForm.jsx';
import PagesManager from './components/PagesManager.jsx';
import PlatformMark from './components/PlatformMark.jsx';

export default function App() {
  const [authed, setAuthed] = useState(() => Boolean(getToken()));
  const [pages, setPages] = useState([]);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [pageFilter, setPageFilter] = useState('all');
  const [tab, setTab] = useState('todo');
  const [q, setQ] = useState('');

  const [modal, setModal] = useState(null); // {type:'video'|'made'|'pages', video?}
  const [busyId, setBusyId] = useState(null);

  const logout = useCallback(() => {
    setToken(null);
    setAuthed(false);
    setPages([]);
    setVideos([]);
  }, []);

  // Any 401 from the API means the login expired
  const guard = useCallback(
    async (fn) => {
      try {
        return await fn();
      } catch (err) {
        if (err.status === 401) logout();
        throw err;
      }
    },
    [logout]
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [p, v] = await guard(() => Promise.all([api.getPages(), api.getVideos()]));
      setPages(p);
      setVideos(v);
    } catch (err) {
      if (err.status !== 401) setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [guard]);

  useEffect(() => {
    if (authed) load();
  }, [authed, load]);

  /* ---------- actions ---------- */
  const createPage = async (body) => {
    const p = await guard(() => api.createPage(body));
    setPages((ps) => [...ps, p]);
  };
  const updatePage = async (id, body) => {
    const p = await guard(() => api.updatePage(id, body));
    setPages((ps) => ps.map((x) => (x._id === id ? p : x)));
  };
  const deletePage = async (id) => {
    await guard(() => api.deletePage(id));
    setPages((ps) => ps.filter((x) => x._id !== id));
    setVideos((vs) => vs.filter((v) => v.page !== id));
    if (pageFilter === id) setPageFilter('all');
  };

  const saveVideo = async (id, body) => {
    const v = await guard(() => (id ? api.updateVideo(id, body) : api.createVideo(body)));
    setVideos((vs) => (id ? vs.map((x) => (x._id === id ? v : x)) : [v, ...vs]));
  };
  const deleteVideo = async (id) => {
    await guard(() => api.deleteVideo(id));
    setVideos((vs) => vs.filter((x) => x._id !== id));
  };
  const undoMade = async (v) => {
    setBusyId(v._id);
    try {
      await saveVideo(v._id, { status: 'todo' });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  /* ---------- derived ---------- */
  const pageById = useMemo(() => Object.fromEntries(pages.map((p) => [p._id, p])), [pages]);
  const inPage = (v) => pageFilter === 'all' || v.page === pageFilter;
  const todoAll = videos.filter((v) => v.status !== 'done');
  const doneAll = videos.filter((v) => v.status === 'done');

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return videos
      .filter((v) => (tab === 'done') === (v.status === 'done'))
      .filter((v) => pageFilter === 'all' || v.page === pageFilter)
      .filter(
        (v) => !term || [v.prompt, v.title, v.description, (v.tags || []).join(' ')].join(' ').toLowerCase().includes(term)
      )
      .sort((a, b) =>
        tab === 'done'
          ? String(b.uploadDate || '').localeCompare(String(a.uploadDate || '')) ||
            String(b.doneAt || '').localeCompare(String(a.doneAt || ''))
          : String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
      );
  }, [videos, tab, pageFilter, q]);

  if (!authed) return <Login onLogin={() => setAuthed(true)} />;

  const openNew = () => setModal(pages.length ? { type: 'video' } : { type: 'pages' });

  return (
    <>
      <header>
        <div className="stripes" aria-hidden="true" />
        <div className="wrap top">
          <div className="brand">
            <div className="dot" aria-hidden="true" />
            <div>
              <h1>Prompt Vault</h1>
              <p>Save every video idea. Never forget a winner.</p>
            </div>
          </div>
          <div className="stats">
            <div className="stat r">
              <b>{todoAll.length}</b>
              <span>To make</span>
            </div>
            <div className="stat g">
              <b>{doneAll.length}</b>
              <span>Made</span>
            </div>
            <div className="stat">
              <b>{pages.length}</b>
              <span>Pages</span>
            </div>
            <button className="btn ghost logout" onClick={logout}>
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="wrap">
        <nav className="pagesbar" aria-label="Pages">
          <button className="chip" aria-pressed={pageFilter === 'all'} onClick={() => setPageFilter('all')}>
            All pages {todoAll.length > 0 && <span className="n">{todoAll.length}</span>}
          </button>
          {pages.map((p) => {
            const n = todoAll.filter((v) => v.page === p._id).length;
            return (
              <button key={p._id} className="chip" aria-pressed={pageFilter === p._id} onClick={() => setPageFilter(p._id)}>
                <PlatformMark platform={p.platform} />
                {p.name}
                {n > 0 && <span className="n">{n}</span>}
              </button>
            );
          })}
        </nav>

        <div className="toolbar">
          <div className="tabs" role="tablist">
            <button className="tab" role="tab" aria-selected={tab === 'todo'} onClick={() => setTab('todo')}>
              To make ({todoAll.filter(inPage).length})
            </button>
            <button className="tab" role="tab" aria-selected={tab === 'done'} onClick={() => setTab('done')}>
              Made ({doneAll.filter(inPage).length})
            </button>
          </div>
          <div className="tools">
            <input
              className="search"
              type="search"
              placeholder="Search prompts, titles, tags…"
              aria-label="Search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <button className="btn" onClick={() => setModal({ type: 'pages' })}>
              Manage pages
            </button>
            <button className="btn pri" onClick={openNew}>
              + New prompt
            </button>
          </div>
        </div>

        {error && (
          <p className="note warn">
            {error}{' '}
            <button className="linkbtn" onClick={load}>
              Try again
            </button>
          </p>
        )}

        <section className="grid" aria-live="polite">
          {loading ? (
            <div className="empty">
              <div className="spinner" aria-hidden="true" />
              <h2>Loading your vault…</h2>
              <p>If the server was asleep this can take up to a minute.</p>
            </div>
          ) : pages.length === 0 ? (
            <div className="empty">
              <h2>Start by adding your pages</h2>
              <p>Add your Facebook pages and YouTube channels, then save video prompts for each one.</p>
              <button className="btn pri" onClick={() => setModal({ type: 'pages' })}>
                + Add your first page
              </button>
            </div>
          ) : list.length === 0 ? (
            <div className="empty">
              <h2>{q ? `Nothing matches “${q}”` : tab === 'todo' ? 'No prompts waiting' : 'Nothing made yet'}</h2>
              <p>
                {tab === 'todo'
                  ? "Found a great video? Save its prompt here so you don't forget it."
                  : 'Prompts you mark as made will show up here.'}
              </p>
              {tab === 'todo' && !q && (
                <button className="btn pri" onClick={openNew}>
                  + New prompt
                </button>
              )}
            </div>
          ) : (
            list.map((v) => (
              <VideoCard
                key={v._id}
                video={v}
                page={pageById[v.page]}
                busy={busyId === v._id}
                onEdit={() => setModal({ type: 'video', video: v })}
                onMade={() => setModal({ type: 'made', video: v })}
                onUndo={() => undoMade(v)}
              />
            ))
          )}
        </section>
      </main>

      {modal?.type === 'video' && (
        <VideoForm
          video={modal.video}
          pages={pages}
          defaultPage={pageFilter !== 'all' ? pageFilter : ''}
          onSave={(body) => saveVideo(modal.video?._id, body)}
          onDelete={() => deleteVideo(modal.video._id)}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.type === 'made' && (
        <MadeForm video={modal.video} onSave={(body) => saveVideo(modal.video._id, body)} onClose={() => setModal(null)} />
      )}
      {modal?.type === 'pages' && (
        <PagesManager
          pages={pages}
          videos={videos}
          onCreate={createPage}
          onUpdate={updatePage}
          onDelete={deletePage}
          onClose={() => setModal(null)}
        />
      )}
    </>
  );
}
