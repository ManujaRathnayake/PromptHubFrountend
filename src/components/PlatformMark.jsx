import { PLATFORM, plat } from '../utils.js';

export default function PlatformMark({ platform }) {
  const p = plat(platform);
  return (
    <span className={`pf ${p}`} title={PLATFORM[p].label} aria-hidden="true">
      {PLATFORM[p].mark}
    </span>
  );
}
