import { useState } from 'react';
import PlatformMark from './PlatformMark.jsx';
import { copyText, fmtDate, fmtShort, safeLink } from '../utils.js';

function CopyBtn({ text, label = 'Copy', className = 'copy' }) {
  const [state, setState] = useState('');
  async function go() {
    const ok = await copyText(text);
    setState(ok ? 'ok' : 'fail');
    setTimeout(() => setState(''), 1400);
  }
  return (
    <button type="button" className={`${className}${state === 'ok' ? ' done' : ''}`} onClick={go}>
      {state === 'ok' ? 'Copied ✓' : state === 'fail' ? 'Copy failed' : label}
    </button>
  );
}

function Field({ label, text, prompt }) {
  if (!text) return null;
  return (
    <div className={`fld${prompt ? ' prompt' : ''}`}>
      <div className="lab">
        {label}
        <CopyBtn text={text} />
      </div>
      <div className="txt">{text}</div>
    </div>
  );
}

export default function VideoCard({ video, page, busy, onEdit, onMade, onUndo }) {
  const tags = (video.tags || []).filter(Boolean);
  const tagText = tags.map((t) => `#${t}`).join(' ');
  const allText = [video.title, video.description, tagText].filter(Boolean).join('\n\n');
  const link = safeLink(video.uploadLink);
  const done = video.status === 'done';

  return (
    <article className={`card${busy ? ' busy' : ''}`}>
      <div className="slate">
        <div className="who">
          <PlatformMark platform={page?.platform} />
          <span>{page?.name || 'Unknown page'}</span>
        </div>
        <time>{done ? `Made ${fmtDate(video.uploadDate)}` : `Saved ${fmtShort(video.createdAt)}`}</time>
      </div>
      <div className="cb">
        <h3 className={video.title ? '' : 'untitled'}>{video.title || 'Untitled idea'}</h3>
        <Field label="Video prompt" text={video.prompt} prompt />
        <Field label="Description" text={video.description} />
        {tags.length > 0 && (
          <div className="fld">
            <div className="lab">
              Tags
              <CopyBtn text={tagText} />
            </div>
            <div className="tags">
              {tags.map((t, i) => (
                <span className="tag" key={i}>
                  #{t}
                </span>
              ))}
            </div>
          </div>
        )}
        {done && (
          <div className="uploaded">
            <span>✓ Uploaded {fmtDate(video.uploadDate)}</span>
            {link ? (
              <a href={link} target="_blank" rel="noopener noreferrer">
                {link}
              </a>
            ) : (
              video.uploadLink && <span>{video.uploadLink}</span>
            )}
          </div>
        )}
        <div className="acts">
          {allText && <CopyBtn text={allText} label="Copy title + desc + tags" className="btn sm" />}
          <span className="grow" />
          <button type="button" className="btn sm ghost" onClick={onEdit}>
            Edit
          </button>
          {done ? (
            <button type="button" className="btn sm ghost" onClick={onUndo} disabled={busy}>
              Move back
            </button>
          ) : (
            <button type="button" className="btn sm ok" onClick={onMade}>
              ✓ Made
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
