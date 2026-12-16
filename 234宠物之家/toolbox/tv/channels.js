// 41 official Chinese TV channels curated from Eanya-Tonic/CCTV_Viewer (v1.8.0)
// Primary URLs: tv.cctv.com (20 CCTV channels) & yangshipin.cn (21 provincial satellite channels)

export const CHANNELS = [
  { num: 1,  code: 'cctv1',       group: 'cctv',      short: 'CCTV-1',   name: 'CCTV-1 综合',          url: 'https://tv.cctv.com/live/cctv1/',          yspPid: '600001859', accent: '#d9483b' },
  { num: 2,  code: 'cctv2',       group: 'cctv',      short: 'CCTV-2',   name: 'CCTV-2 财经',          url: 'https://tv.cctv.com/live/cctv2/',          yspPid: '600001800', accent: '#d97706' },
  { num: 3,  code: 'cctv3',       group: 'cctv',      short: 'CCTV-3',   name: 'CCTV-3 综艺',          url: 'https://tv.cctv.com/live/cctv3/',          yspPid: '600001801', accent: '#db2777' },
  { num: 4,  code: 'cctv4',       group: 'cctv',      short: 'CCTV-4亚', name: 'CCTV-4 中文国际（亚）', url: 'https://tv.cctv.com/live/cctv4/',          yspPid: '600001814', accent: '#2563eb' },
  { num: 5,  code: 'cctv5',       group: 'cctv',      short: 'CCTV-5',   name: 'CCTV-5 体育',          url: 'https://tv.cctv.com/live/cctv5/',          yspPid: '600001818', accent: '#059669' },
  { num: 6,  code: 'cctv6',       group: 'cctv',      short: 'CCTV-6',   name: 'CCTV-6 电影',          url: 'https://tv.cctv.com/live/cctv6/',          yspPid: '600108442', accent: '#7c3aed' },
  { num: 7,  code: 'cctv7',       group: 'cctv',      short: 'CCTV-7',   name: 'CCTV-7 国防军事',      url: 'https://tv.cctv.com/live/cctv7/',          yspPid: '600004092', accent: '#4d7c0f' },
  { num: 8,  code: 'cctv8',       group: 'cctv',      short: 'CCTV-8',   name: 'CCTV-8 电视剧',        url: 'https://tv.cctv.com/live/cctv8/',          yspPid: '600001803', accent: '#c026d3' },
  { num: 9,  code: 'cctvjilu',    group: 'cctv',      short: 'CCTV-9',   name: 'CCTV-9 纪录',          url: 'https://tv.cctv.com/live/cctvjilu',        yspPid: '600004078', accent: '#0d9488' },
  { num: 10, code: 'cctv10',      group: 'cctv',      short: 'CCTV-10',  name: 'CCTV-10 科教',         url: 'https://tv.cctv.com/live/cctv10/',         yspPid: '600001805', accent: '#0284c7' },
  { num: 11, code: 'cctv11',      group: 'cctv',      short: 'CCTV-11',  name: 'CCTV-11 戏曲',         url: 'https://tv.cctv.com/live/cctv11/',         yspPid: '600001806', accent: '#b45309' },
  { num: 12, code: 'cctv12',      group: 'cctv',      short: 'CCTV-12',  name: 'CCTV-12 社会与法',     url: 'https://tv.cctv.com/live/cctv12/',         yspPid: '600001807', accent: '#4f46e5' },
  { num: 13, code: 'cctv13',      group: 'cctv',      short: 'CCTV-13',  name: 'CCTV-13 新闻',         url: 'https://tv.cctv.com/live/cctv13/',         yspPid: '600001811', accent: '#dc2626' },
  { num: 14, code: 'cctvchild',   group: 'cctv',      short: 'CCTV-14',  name: 'CCTV-14 少儿',         url: 'https://tv.cctv.com/live/cctvchild',       yspPid: '600001809', accent: '#ea580c' },
  { num: 15, code: 'cctv15',      group: 'cctv',      short: 'CCTV-15',  name: 'CCTV-15 音乐',         url: 'https://tv.cctv.com/live/cctv15/',         yspPid: '600001815', accent: '#9333ea' },
  { num: 16, code: 'cctv16',      group: 'cctv',      short: 'CCTV-16',  name: 'CCTV-16 奥林匹克',     url: 'https://tv.cctv.com/live/cctv16/',         yspPid: '600098637', accent: '#0891b2' },
  { num: 17, code: 'cctv17',      group: 'cctv',      short: 'CCTV-17',  name: 'CCTV-17 农业农村',     url: 'https://tv.cctv.com/live/cctv17/',         yspPid: '600001810', accent: '#16a34a' },
  { num: 18, code: 'cctv5plus',   group: 'cctv',      short: 'CCTV-5+',  name: 'CCTV-5+ 体育赛事',     url: 'https://tv.cctv.com/live/cctv5plus/',      yspPid: '600001817', accent: '#10b981' },
  { num: 19, code: 'cctveurope',  group: 'cctv',      short: 'CCTV-4欧', name: 'CCTV-4 中文国际（欧）', url: 'https://tv.cctv.com/live/cctveurope',      yspPid: null,        accent: '#3b82f6' },
  { num: 20, code: 'cctvamerica', group: 'cctv',      short: 'CCTV-4美', name: 'CCTV-4 中文国际（美）', url: 'https://tv.cctv.com/live/cctvamerica/',    yspPid: null,        accent: '#6366f1' },

  { num: 21, code: 'btv1',         group: 'satellite', short: '北京', name: '北京卫视',     url: 'https://www.yangshipin.cn/tv/home?pid=600002309', accent: '#e11d48' },
  { num: 22, code: 'jiangsu',      group: 'satellite', short: '江苏', name: '江苏卫视',     url: 'https://www.yangshipin.cn/tv/home?pid=600002521', accent: '#ea580c' },
  { num: 23, code: 'dongfang',     group: 'satellite', short: '东方', name: '东方卫视',     url: 'https://www.yangshipin.cn/tv/home?pid=600002483', accent: '#dc2626' },
  { num: 24, code: 'zhejiang',     group: 'satellite', short: '浙江', name: '浙江卫视',     url: 'https://www.yangshipin.cn/tv/home?pid=600002520', accent: '#0284c7' },
  { num: 25, code: 'hunan',        group: 'satellite', short: '湖南', name: '湖南卫视',     url: 'https://www.yangshipin.cn/tv/home?pid=600002475', accent: '#f97316' },
  { num: 26, code: 'hubei',        group: 'satellite', short: '湖北', name: '湖北卫视',     url: 'https://www.yangshipin.cn/tv/home?pid=600002508', accent: '#0ea5e9' },
  { num: 27, code: 'guangdong',    group: 'satellite', short: '广东', name: '广东卫视',     url: 'https://www.yangshipin.cn/tv/home?pid=600002485', accent: '#2563eb' },
  { num: 28, code: 'guangxi',      group: 'satellite', short: '广西', name: '广西卫视',     url: 'https://www.yangshipin.cn/tv/home?pid=600002509', accent: '#059669' },
  { num: 29, code: 'heilongjiang', group: 'satellite', short: '龙江', name: '黑龙江卫视',   url: 'https://www.yangshipin.cn/tv/home?pid=600002498', accent: '#0284c7' },
  { num: 30, code: 'travel',       group: 'satellite', short: '海南', name: '海南卫视',     url: 'https://www.yangshipin.cn/tv/home?pid=600002506', accent: '#0d9488' },
  { num: 31, code: 'chongqing',    group: 'satellite', short: '重庆', name: '重庆卫视',     url: 'https://www.yangshipin.cn/tv/home?pid=600002531', accent: '#e11d48' },
  { num: 32, code: 'shenzhen',     group: 'satellite', short: '深圳', name: '深圳卫视',     url: 'https://www.yangshipin.cn/tv/home?pid=600002481', accent: '#2563eb' },
  { num: 33, code: 'sichuan',      group: 'satellite', short: '四川', name: '四川卫视',     url: 'https://www.yangshipin.cn/tv/home?pid=600002516', accent: '#d97706' },
  { num: 34, code: 'henan',        group: 'satellite', short: '河南', name: '河南卫视',     url: 'https://www.yangshipin.cn/tv/home?pid=600002525', accent: '#b45309' },
  { num: 35, code: 'dongnan',      group: 'satellite', short: '东南', name: '福建东南卫视', url: 'https://www.yangshipin.cn/tv/home?pid=600002484', accent: '#0891b2' },
  { num: 36, code: 'guizhou',      group: 'satellite', short: '贵州', name: '贵州卫视',     url: 'https://www.yangshipin.cn/tv/home?pid=600002490', accent: '#16a34a' },
  { num: 37, code: 'jiangxi',      group: 'satellite', short: '江西', name: '江西卫视',     url: 'https://www.yangshipin.cn/tv/home?pid=600002503', accent: '#dc2626' },
  { num: 38, code: 'liaoning',     group: 'satellite', short: '辽宁', name: '辽宁卫视',     url: 'https://www.yangshipin.cn/tv/home?pid=600002505', accent: '#4f46e5' },
  { num: 39, code: 'anhui',        group: 'satellite', short: '安徽', name: '安徽卫视',     url: 'https://www.yangshipin.cn/tv/home?pid=600002532', accent: '#0d9488' },
  { num: 40, code: 'hebei',        group: 'satellite', short: '河北', name: '河北卫视',     url: 'https://www.yangshipin.cn/tv/home?pid=600002493', accent: '#0284c7' },
  { num: 41, code: 'shandong',     group: 'satellite', short: '山东', name: '山东卫视',     url: 'https://www.yangshipin.cn/tv/home?pid=600002513', accent: '#2563eb' }
];

export function channelPlayUrl(channel, preferYsp = false) {
  if (channel.group === 'cctv' && preferYsp && channel.yspPid) {
    return `https://www.yangshipin.cn/tv/home?pid=${channel.yspPid}`;
  }
  return channel.url;
}

export function channelSourceLabel(channel, preferYsp = false) {
  if (channel.group === 'satellite') return '央视频官方直播页';
  if (preferYsp && channel.yspPid) return '央视频官方备源';
  return '央视网官方直播页';
}
