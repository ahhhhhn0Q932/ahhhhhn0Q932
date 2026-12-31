// 自动同步脚本（构建前自动运行）：
// 1. 扫描 public/music/ 下的音频文件，用 music-metadata 读取歌名/歌手/封面 -> 生成 src/data/playlist.json
// 2. 若仓库里还没放音乐，生成两段无版权的合成纯音乐示例，方便立即试听播放器
// 3. 自动把 public/photos/ 里新出现的照片追加到 src/data/photos.json（保留你写好的文案）
// 4. 把 KaTeX 的 CSS 与字体复制到 public/katex/（自托管，不走外部 CDN）
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(root);

const ghRepo = (process.env.GITHUB_REPOSITORY || '').toLowerCase();
const isUserSiteRepo = ghRepo.endsWith('.github.io');
// Cloudflare Pages 构建环境（CF_PAGES=1）：站点在域名根路径，不需要 /ahhhhhn0Q932 前缀
const isCloudflarePages = process.env.CF_PAGES === '1' || Boolean(process.env.CF_PAGES_BRANCH);
const base = (process.env.SITE_BASE || (isUserSiteRepo || isCloudflarePages ? '' : '/ahhhhhn0Q932')).replace(/\/+$/, '');

// ---------- 1. 音乐歌单与封面 ----------
const musicDir = path.join(root, 'public', 'music');
fs.mkdirSync(musicDir, { recursive: true });
fs.mkdirSync(path.join(musicDir, 'covers'), { recursive: true });
const audioExts = new Set(['.mp3', '.flac', '.ogg', '.wav', '.m4a', '.aac']);

function writeDemoWav(filename, freqs, seconds = 28, baseNote = 220) {
  // 简单的柔和叠加正弦波和弦 + 慢包络，纯代码合成、无版权问题
  const sampleRate = 22050;
  const count = Math.floor(sampleRate * seconds);
  const dataSize = count * 2;
  const buf = Buffer.alloc(44 + dataSize);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);
  const chords = [
    freqs.map((f) => f),
    freqs.map((f, i) => f * (i === 0 ? 0.84 : 1.0)),
    freqs.map((f, i) => f * (i === 1 ? 0.89 : 1.12)),
    freqs.map((f, i) => f * (i === 0 ? 1.0 : 0.94)),
  ];
  for (let i = 0; i < count; i++) {
    const t = i / sampleRate;
    const prog = Math.floor((t / (seconds / 4))) % 4;
    const localT = t % (seconds / 4);
    const env = Math.min(1, localT / 1.5) * Math.min(1, (seconds / 4 - localT) / 1.5);
    let s = 0;
    chords[prog].forEach((f, idx) => {
      const harm = Math.sin(2 * Math.PI * f * t) * 0.55 + Math.sin(2 * Math.PI * f * 2 * t) * 0.18 + Math.sin(2 * Math.PI * f * 3 * t) * 0.07;
      const pulse = 0.7 + 0.3 * Math.sin(2 * Math.PI * 0.25 * t + idx);
      s += harm * pulse;
    });
    const sample = Math.max(-1, Math.min(1, (s * env) / chords[prog].length)) * 0.42;
    buf.writeInt16LE(Math.round(sample * 32767), 44 + i * 2);
  }
  fs.writeFileSync(path.join(musicDir, filename), buf);
}

let userTracks = fs.readdirSync(musicDir).filter((f) => audioExts.has(path.extname(f).toLowerCase()) && !f.startsWith('_demo-'));

if (userTracks.length === 0) {
  const d1 = '_demo-sky-pad.wav';
  const d2 = '_demo-night-calm.wav';
  writeDemoWav(d1, [220, 277.18, 329.63, 440], 24);
  writeDemoWav(d2, [196, 246.94, 293.66, 392], 24);
  // 生成对应封面 SVG -> PNG
  try {
    const sharp = (await import('sharp')).default;
    const svg1 = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4f8ff7"/><stop offset="1" stop-color="#1b2d5c"/></linearGradient></defs><rect width="600" height="600" fill="url(#g)"/><circle cx="420" cy="180" r="70" fill="#ffdca8" opacity=".9"/><path d="M0 420 Q180 300 320 390 T600 360 V600 H0Z" fill="#16244a" opacity=".85"/><text x="60" y="510" font-family="sans-serif" font-size="40" fill="#ffffff" opacity=".92">Sky Pad · Demo</text></svg>`;
    const svg2 = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#162238"/><stop offset="1" stop-color="#3c2f5d"/></linearGradient></defs><rect width="600" height="600" fill="url(#g)"/><circle cx="180" cy="190" r="55" fill="#e9efff" opacity=".85"/><circle cx="405" cy="370" r="90" fill="none" stroke="#9db8ff" stroke-width="2" opacity=".45"/><circle cx="405" cy="370" r="130" fill="none" stroke="#9db8ff" stroke-width="1.5" opacity=".25"/><text x="60" y="510" font-family="sans-serif" font-size="40" fill="#e9efff" opacity=".92">Night Calm · Demo</text></svg>`;
    await sharp(Buffer.from(svg1)).png().toFile(path.join(musicDir, 'covers', '_demo-1.png'));
    await sharp(Buffer.from(svg2)).png().toFile(path.join(musicDir, 'covers', '_demo-2.png'));
  } catch {}
}

// 合并手工歌单（可选）：public/music/playlist.json 可覆盖标题、歌手、歌词备注
const manualMetaPath = path.join(musicDir, 'playlist.json');
let manualMeta = {};
if (fs.existsSync(manualMetaPath)) {
  try {
    const arr = JSON.parse(fs.readFileSync(manualMetaPath, 'utf8'));
    for (const item of arr) if (item.file) manualMeta[item.file] = item;
  } catch {}
}

const playlist = [];
if (userTracks.length > 0) {
  const mm = await import('music-metadata');
  for (const file of userTracks.sort()) {
    const full = path.join(musicDir, file);
    const stat = fs.statSync(full);
    let meta = { title: file.replace(/\.[^.]+$/, ''), artist: '未知歌手', album: '' };
    let coverUrl = '';
    let embeddedLrc = '';
    try {
      const parsed = await mm.parseFile(full, { duration: true });
      if (parsed.common.title) meta.title = parsed.common.title;
      if (parsed.common.artist) meta.artist = parsed.common.artist;
      if (parsed.common.album) meta.album = parsed.common.album;
      meta.duration = parsed.format.duration || 0;
      const pic = parsed.common.picture?.[0];
      if (pic) {
        const ext = pic.format && pic.format.includes('png') ? 'png' : 'jpg';
        const hash = crypto.createHash('md5').update(file).digest('hex').slice(0, 10);
        const coverName = `${hash}.${ext}`;
        fs.writeFileSync(path.join(musicDir, 'covers', coverName), pic.data);
        coverUrl = `${base}/music/covers/${coverName}`;
      }
      // 提取内嵌歌词：优先 TXXX:USLT（标准带时间轴 LRC），其次 lyrics-eng，再退标准 USLT/common.lyrics
      const nativeTags = [
        ...(parsed.native['ID3v2.3'] || []),
        ...(parsed.native['ID3v2.4'] || []),
      ];
      const cleanLrcRaw = (s) => String(s || '').replace(/\r/g, '').split('\n').map((l) => l.trim()).filter(Boolean).join('\n');
      // music-metadata 对 TXXX 自定义标签生成的 id 形如 "TXXX:USLT"，value 直接为字符串
      const lrcCandidates = [];
      for (const t of nativeTags) {
        const tagId = String(t.id || '');
        const val = typeof t.value === 'string' ? t.value : (t.value?.text || '');
        if (!val || typeof val !== 'string') continue;
        if (tagId === 'TXXX:USLT' || tagId === 'USLT') lrcCandidates.unshift(val);
        else if (/^TXXX:(lyrics?|lrc|lyrics-eng)/i.test(tagId)) lrcCandidates.push(val);
      }
      // 取包含最多时间轴标签的候选（避免被多段碎片或纯制作名单误导）
      const scoreOf = (s) => (s.match(/\[\d+:\d+/g) || []).length * 1000 + s.length;
      lrcCandidates.sort((a, b) => scoreOf(b) - scoreOf(a));
      embeddedLrc = cleanLrcRaw(lrcCandidates[0] || parsed.common.lyrics?.[0]?.text || '');
      // 如果内嵌是纯文本没有时间标签，而外部的同名 .lrc 带时间轴，则优先外部时间轴
    } catch (err) {
      console.warn('[sync-assets] 读取音乐标签失败（不影响播放）:', file, err.message);
    }
    const override = manualMeta[file] || {};
    // 歌词优先级：playlist.json 指定 lrc > 同名 .lrc 文件（若带时间轴） > MP3 内嵌歌词
    let externalLrc = '';
    if (override.lrc) {
      externalLrc = override.lrc;
    } else {
      const lrcFile = override.lrcFile || file.replace(/\.[^.]+$/, '.lrc');
      const lrcPath = path.join(musicDir, lrcFile);
      if (fs.existsSync(lrcPath)) {
        try { externalLrc = fs.readFileSync(lrcPath, 'utf8'); } catch {}
      }
    }
    const hasTimed = (s) => /\[\d+:\d+/.test(s);
    let lrcText = externalLrc || embeddedLrc;
    if (!lrcText && (meta.title.includes('Minecraft') || ['Sweden','Haggstrom','Mice on Venus','Alpha','Taswell'].some(n=>meta.title.includes(n)))) {
      lrcText = '纯音乐 · 请欣赏\nC418 — Minecraft 原声音乐';
    }
    if (externalLrc && embeddedLrc && !hasTimed(externalLrc) && hasTimed(embeddedLrc)) {
      lrcText = embeddedLrc;
    }
    playlist.push({
      title: override.title || meta.title,
      artist: override.artist || meta.artist,
      album: override.album || meta.album || '',
      duration: meta.duration || 0,
      src: `${base}/music/${encodeURIComponent(file)}`,
      cover: override.cover ? `${base}${override.cover}` : coverUrl || `${base}/avatar.webp`,
      lrc: lrcText,
    });
  }
} else {
  playlist.push(
    {
      title: 'Sky Pad · 试听示例',
      artist: '网站合成示例（放入 mp3 后自动替换）',
      album: 'Demo',
      src: `${base}/music/_demo-sky-pad.wav`,
      cover: `${base}/music/covers/_demo-1.png`,
      lrc: '[00:00.00]Sky Pad · 试听示例（纯音乐）\n[00:04.00]放入 mp3 与同名 .lrc 文件后自动显示滚动歌词\n[00:08.00]点击左侧歌词或歌单可切换曲目',
    },
    {
      title: 'Night Calm · 试听示例',
      artist: '网站合成示例（放入 mp3 后自动替换）',
      album: 'Demo',
      src: `${base}/music/_demo-night-calm.wav`,
      cover: `${base}/music/covers/_demo-2.png`,
      lrc: '[00:00.00]Night Calm · 试听示例（纯音乐）\n[00:04.00]支持 .lrc 时间轴滚动歌词，也支持纯文本歌词',
    }
  );
}

fs.mkdirSync(path.join(root, 'src', 'data'), { recursive: true });
fs.writeFileSync(path.join(root, 'src', 'data', 'playlist.json'), JSON.stringify(playlist, null, 2) + '\n');
// 同时导出精简 JSON 供前端异步加载（避免歌单与歌词内联进每个页面的 HTML）
fs.mkdirSync(path.join(root, 'public', 'data'), { recursive: true });
fs.writeFileSync(path.join(root, 'public', 'data', 'playlist.json'), JSON.stringify(playlist) + '\n');

// ---------- 2. 精选图片（手动精选模式：只展示 photos.json 的 items 列表） ----------
const photosDir = path.join(root, 'public', 'photos');
fs.mkdirSync(photosDir, { recursive: true });
const photoCfgPath = path.join(root, 'src', 'data', 'photos.json');
const photoCfg = JSON.parse(fs.readFileSync(photoCfgPath, 'utf8'));
// 过滤掉文件已被删掉的条目，保持 items 顺序即展示顺序
photoCfg.items = (photoCfg.items || []).filter((i) => fs.existsSync(path.join(photosDir, i.file)));
photoCfg._hasReal = photoCfg.items.length > 0;
fs.writeFileSync(photoCfgPath, JSON.stringify(photoCfg, null, 2) + '\n');

// ---------- 3. 自托管 KaTeX ----------
try {
  const katexPkgDir = path.dirname(new URL(import.meta.resolve('katex/package.json')).pathname);
  const srcDist = path.join(katexPkgDir, 'dist');
  const dest = path.join(root, 'public', 'katex');
  fs.mkdirSync(dest, { recursive: true });
  fs.copyFileSync(path.join(srcDist, 'katex.min.css'), path.join(dest, 'katex.min.css'));
  const fontsDest = path.join(dest, 'fonts');
  if (!fs.existsSync(fontsDest)) {
    fs.cpSync(path.join(srcDist, 'fonts'), fontsDest, { recursive: true });
  }
} catch (err) {
  console.warn('[sync-assets] 未能复制 KaTeX 静态资源:', err.message);
}

console.log(`[sync-assets] 歌单 ${playlist.length} 首；照片 ${photoCfg.items.length} 张；同步完成。`);
