// Official CNTV EPG schedule client (CORS-enabled public endpoint api.cntv.cn)

const cache = new Map();
const inflight = new Map();

const beijingDateFmt = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
});

const beijingTimeFmt = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false
});

const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

export function beijingDateKey(offsetDays = 0) {
  const target = new Date(Date.now() + offsetDays * 86400000);
  return beijingDateFmt.format(target).replace(/-/g, '');
}

export function dateTabMeta(offsetDays) {
  const target = new Date(Date.now() + offsetDays * 86400000);
  const key = beijingDateKey(offsetDays);
  const mmdd = `${key.slice(4, 6)}-${key.slice(6, 8)}`;
  if (offsetDays === -1) return { key, label: `昨天 ${mmdd}` };
  if (offsetDays === 0) return { key, label: `今天 ${mmdd}` };
  if (offsetDays === 1) return { key, label: `明天 ${mmdd}` };
  const cnDay = new Date(`${key.slice(0, 4)}-${key.slice(4, 6)}-${key.slice(6, 8)}T12:00:00+08:00`).getDay();
  return { key, label: `${WEEKDAYS[cnDay]} ${mmdd}` };
}

export function formatHHMM(epochSec) {
  if (!Number.isFinite(epochSec) || epochSec <= 0) return '--:--';
  return beijingTimeFmt.format(new Date(epochSec * 1000));
}

export async function fetchEpg(code, dateKey = beijingDateKey(0)) {
  if (!code) return null;
  const cacheKey = `${code}|${dateKey}`;
  if (cache.has(cacheKey)) return cache.get(cacheKey);
  if (inflight.has(cacheKey)) return inflight.get(cacheKey);

  const task = (async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const url = `https://api.cntv.cn/epg/getEpgInfoByChannelNew?c=${encodeURIComponent(code)}&serviceId=tvcctv&d=${encodeURIComponent(dateKey)}`;
      const res = await fetch(url, { signal: controller.signal, mode: 'cors' });
      if (!res.ok) return null;
      const json = await res.json();
      const ch = json?.data?.[code];
      if (!ch) return null;
      const list = Array.isArray(ch.list) ? ch.list : [];
      const programs = list.map(item => ({
        title: item.title && item.title !== 'null' ? String(item.title) : '',
        start: Number(item.startTime) || 0,
        end: Number(item.endTime) || 0,
        showTime: item.showTime && item.showTime !== 'null' ? String(item.showTime) : ''
      })).filter(p => p.title);
      const result = {
        code,
        date: dateKey,
        isLive: ch.isLive && ch.isLive !== 'null' ? String(ch.isLive) : '',
        channelName: ch.channelName || '',
        programs
      };
      if (programs.length || result.isLive) {
        cache.set(cacheKey, result);
      }
      return result;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
      inflight.delete(cacheKey);
    }
  })();

  inflight.set(cacheKey, task);
  return task;
}

export function getLiveSnapshot(epg) {
  if (!epg) return null;
  const now = Math.floor(Date.now() / 1000);
  const programs = epg.programs || [];
  let currentIdx = -1;
  for (let i = 0; i < programs.length; i++) {
    if (programs[i].start <= now && now < programs[i].end) {
      currentIdx = i;
      break;
    }
  }
  const current = currentIdx >= 0 ? programs[currentIdx] : null;
  let next = null;
  if (currentIdx >= 0 && currentIdx + 1 < programs.length) {
    next = programs[currentIdx + 1];
  } else {
    next = programs.find(p => p.start > now) || null;
  }
  const progress = current && current.end > current.start
    ? Math.max(0, Math.min(1, (now - current.start) / (current.end - current.start)))
    : 0;
  const remainMin = current ? Math.max(1, Math.ceil((current.end - now) / 60)) : 0;
  return {
    title: current?.title || epg.isLive || '直播信号同步中',
    startText: current ? (current.showTime || formatHHMM(current.start)) : '',
    endText: current ? formatHHMM(current.end) : '',
    progress,
    remainMin,
    nextTitle: next ? `${next.showTime || formatHHMM(next.start)} ${next.title}` : '',
    currentIdx
  };
}
