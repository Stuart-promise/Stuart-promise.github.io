export const levelNames = {junior: '初中', senior: '高中', both: '初高中'};

export function readFilters(params, sources) {
  const level = params.get('level'), source = params.get('source');
  return {
    level: ['junior','senior'].includes(level) ? level : 'all',
    source: Object.hasOwn(sources, source) ? source : 'all',
    query: (params.get('q') || '').slice(0,70)
  };
}
export function filterParams({level,source,query}) {
  const params = new URLSearchParams();
  if (level !== 'all') params.set('level',level);
  if (source !== 'all') params.set('source',source);
  if (query) params.set('q',query);
  return params;
}
