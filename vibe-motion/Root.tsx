import React from 'react';
import {Composition, AbsoluteFill, Sequence, Audio, staticFile, Easing, useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';

const FONT = '"Noto Sans CJK SC","Noto Sans SC",sans-serif';
const ICE = '#38bdf8', CYAN = '#22d3ee', WHITE = '#f4fbff', DEEP = '#04101f';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const rand = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const usePop = (delay = 0, damping = 11) => {
  const frame = useCurrentFrame(); const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config: {damping, mass: 0.55, stiffness: 180}});
};

/* ---------- persistent background: grid, glow, particles, marquee ---------- */
const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const gx = (frame * 2.2) % 90, gy = (frame * 1.1) % 90;
  return (
    <AbsoluteFill style={{background: `radial-gradient(1100px 800px at ${50 + Math.sin(frame / 40) * 18}% 30%, #0d3a63 0%, #071c33 45%, ${DEEP} 100%)`, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: -100, backgroundImage: 'linear-gradient(rgba(56,189,248,.14) 2px,transparent 2px),linear-gradient(90deg,rgba(56,189,248,.14) 2px,transparent 2px)', backgroundSize: '90px 90px', transform: `translate(${gx}px,${gy}px) rotate(-4deg) scale(1.2)`}} />
      <div style={{position: 'absolute', width: 900, height: 900, borderRadius: '50%', background: 'radial-gradient(circle,rgba(34,211,238,.35),transparent 65%)', left: -260 + Math.sin(frame / 30) * 60, top: 900 + Math.cos(frame / 36) * 80}} />
      <div style={{position: 'absolute', width: 700, height: 700, borderRadius: '50%', background: 'radial-gradient(circle,rgba(59,130,246,.4),transparent 65%)', right: -220, top: -160 + Math.sin(frame / 26) * 50}} />
      {Array.from({length: 46}).map((_, i) => {
        const x = rand(i) * 1080, sp = 1.5 + rand(i + 99) * 4;
        const y = ((rand(i + 50) * 2100 - frame * sp) % 2100 + 2100) % 2100 - 90;
        const s = 3 + rand(i + 7) * 7;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s * (2 + rand(i) * 3), borderRadius: 99, background: i % 3 ? 'rgba(125,211,252,.75)' : 'rgba(255,255,255,.9)', opacity: 0.25 + rand(i + 3) * 0.6}} />;
      })}
      {/* top marquee */}
      <div style={{position: 'absolute', top: 54, left: 0, width: '200%', display: 'flex', gap: 0, transform: `translateX(${-(frame * 4) % 1080}px)`, color: 'rgba(186,230,253,.55)', fontFamily: FONT, fontWeight: 900, fontSize: 34, letterSpacing: 8, whiteSpace: 'nowrap'}}>
        {[0, 1].map(k => <span key={k} style={{width: 1080}}>VIBE MOTION ✦ PROMPTS → CODE → MOTION ✦&nbsp;</span>)}
      </div>
      {/* bottom beat bars */}
      <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: 110, display: 'flex', alignItems: 'flex-end', gap: 6, padding: '0 24px'}}>
        {Array.from({length: 36}).map((_, i) => {
          const h = 14 + Math.abs(Math.sin(frame / 3.2 + i * 0.9)) * (26 + rand(i) * 62);
          return <div key={i} style={{flex: 1, height: h, background: `linear-gradient(180deg,${CYAN},rgba(37,99,235,.25))`, borderRadius: '6px 6px 0 0', opacity: 0.85}} />;
        })}
      </div>
      <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 260px rgba(0,0,0,.75)'}} />
    </AbsoluteFill>
  );
};

const Big: React.FC<{children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties}> = ({children, size = 200, color = WHITE, style}) => (
  <div style={{fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.04, color, letterSpacing: 2, transform: 'skewX(-6deg)', textShadow: `6px 6px 0 rgba(2,132,199,.9), -4px -3px 0 rgba(34,211,238,.55), 0 18px 44px rgba(0,0,0,.65)`, ...style}}>{children}</div>
);

const Tag: React.FC<{children: React.ReactNode; delay?: number; bg?: string}> = ({children, delay = 0, bg = ICE}) => {
  const p = usePop(delay, 13);
  return <div style={{display: 'inline-block', fontFamily: FONT, fontWeight: 900, fontSize: 44, color: '#03263f', background: bg, padding: '10px 34px', borderRadius: 999, transform: `scale(${interpolate(p, [0, 1], [0.3, 1])}) rotate(-2deg)`, opacity: interpolate(p, [0, 0.4], [0, 1], clamp), boxShadow: '0 14px 34px rgba(56,189,248,.45)'}}>{children}</div>;
};

/* ---------- S1 hook: timeline explodes ---------- */
const S1: React.FC = () => {
  const frame = useCurrentFrame();
  const p = usePop(2, 10);
  const shake = frame < 16 ? Math.sin(frame * 2.4) * (16 - frame) * 0.9 : 0;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', transform: `translateX(${shake}px)`}}>
      {Array.from({length: 26}).map((_, i) => {
        const row = i % 6, col = Math.floor(i / 6);
        const fly = interpolate(frame, [10, 30], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
        const dx = (rand(i + 200) - 0.5) * 1500 * fly, dy = (rand(i + 300) - 0.5) * 1500 * fly;
        const rot = (rand(i + 400) - 0.5) * 160 * fly;
        const colors = ['#38bdf8', '#2563eb', '#22d3ee', '#f59e0b', '#818cf8'];
        return <div key={i} style={{position: 'absolute', left: 90 + col * 215, top: 1180 + row * 62, width: 150 + rand(i) * 90, height: 40, borderRadius: 10, background: colors[i % 5], opacity: 0.92 - fly * 0.35, transform: `translate(${dx}px,${dy}px) rotate(${rot}deg)`, boxShadow: '0 10px 26px rgba(0,0,0,.5)'}} />;
      })}
      <div style={{textAlign: 'center', transform: `scale(${interpolate(p, [0, 1], [2.6, 1])})`, opacity: interpolate(frame, [0, 5], [0, 1], clamp)}}>
        <Big size={196}>别再</Big>
        <Big size={216} color={CYAN}>手动剪了</Big>
      </div>
      <div style={{marginTop: 56}}><Tag delay={14}>几十条轨道 · 剪到崩溃？</Tag></div>
    </AbsoluteFill>
  );
};

/* ---------- S2 footage cards fly in ---------- */
const Card: React.FC<{i: number; label: string; hue: string}> = ({i, label, hue}) => {
  const p = usePop(i * 4, 12);
  const pos = [{x: 70, y: 300, r: -7}, {x: 520, y: 260, r: 6}, {x: 90, y: 760, r: 5}, {x: 540, y: 800, r: -6}, {x: 300, y: 540, r: -2}][i];
  return (
    <div style={{position: 'absolute', left: pos.x, top: pos.y, width: 470, height: 300, borderRadius: 26, overflow: 'hidden', border: '4px solid rgba(186,230,253,.85)', boxShadow: '0 30px 70px rgba(0,0,0,.6)', background: hue, transform: `translateY(${interpolate(p, [0, 1], [700, 0])}px) rotate(${pos.r + interpolate(p, [0, 1], [26, 0])}deg) scale(${interpolate(p, [0, 1], [0.6, 1])})`, opacity: interpolate(p, [0, 0.35], [0, 1], clamp)}}>
      <div style={{position: 'absolute', width: 190, height: 190, borderRadius: '50%', background: 'rgba(255,255,255,.85)', right: 36, top: 30}} />
      <div style={{position: 'absolute', left: -40, bottom: -70, width: 380, height: 240, background: 'rgba(2,20,40,.55)', transform: 'rotate(18deg)'}} />
      <div style={{position: 'absolute', left: 26, bottom: 20, fontFamily: FONT, fontWeight: 900, fontSize: 42, color: '#fff', textShadow: '0 4px 14px rgba(0,0,0,.7)'}}>{label}</div>
      <div style={{position: 'absolute', right: 22, top: 18, width: 0, height: 0, borderTop: '20px solid transparent', borderBottom: '20px solid transparent', borderLeft: '34px solid #fff'}} />
    </div>
  );
};
const S2: React.FC = () => {
  const p = usePop(16, 10);
  return (
    <AbsoluteFill>
      <Card i={0} label="原片 01" hue="linear-gradient(135deg,#0ea5e9,#1e3a8a)" />
      <Card i={1} label="原片 02" hue="linear-gradient(135deg,#6366f1,#0c4a6e)" />
      <Card i={2} label="原片 03" hue="linear-gradient(135deg,#0891b2,#172554)" />
      <Card i={3} label="原片 04" hue="linear-gradient(135deg,#2563eb,#082f49)" />
      <Card i={4} label="原片 05" hue="linear-gradient(135deg,#38bdf8,#312e81)" />
      <div style={{position: 'absolute', bottom: 250, width: '100%', textAlign: 'center', transform: `scale(${interpolate(p, [0, 1], [2.2, 1])})`, opacity: interpolate(p, [0, 0.4], [0, 1], clamp)}}>
        <Big size={126}>素材再多</Big>
        <Big size={126} color={CYAN}>一句话开剪</Big>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- S3 code ---------- */
const S3: React.FC = () => {
  const frame = useCurrentFrame();
  const p = usePop(0, 14);
  const lines = ["const prompt = '燃向混剪 · 卡点拉满';", 'code.render(prompt)', '  .beatSync(150)      // 踩准每一拍', '  .kineticType()      // 大字砸屏', '  .export(\'1080x1920\')'];
  const chars = Math.floor(interpolate(frame, [4, 34], [0, 150], clamp));
  let used = 0;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{width: 920, borderRadius: 34, background: 'rgba(3,17,34,.92)', border: '3px solid rgba(56,189,248,.7)', boxShadow: '0 40px 100px rgba(0,0,0,.65),0 0 70px rgba(56,189,248,.35)', padding: '44px 48px', transform: `translateY(${interpolate(p, [0, 1], [260, 0])}px) rotate(${interpolate(p, [0, 1], [4, -1])}deg) scale(${interpolate(p, [0, 1], [0.8, 1])})`, opacity: interpolate(p, [0, 0.4], [0, 1], clamp)}}>
        <div style={{display: 'flex', gap: 16, marginBottom: 34}}>
          {['#f87171', '#fbbf24', '#34d399'].map(c => <div key={c} style={{width: 26, height: 26, borderRadius: '50%', background: c}} />)}
          <span style={{marginLeft: 18, color: '#7dd3fc', fontFamily: 'monospace', fontSize: 34}}>vibe-motion.js</span>
        </div>
        {lines.map((ln, i) => {
          const show = Math.max(0, Math.min(ln.length, chars - used)); used += ln.length + 6;
          return <div key={i} style={{fontFamily: 'monospace', fontSize: 41, lineHeight: 1.75, color: i === 0 ? '#fde68a' : i === 1 ? '#7dd3fc' : '#bae6fd', whiteSpace: 'pre'}}>{ln.slice(0, show)}{show > 0 && show < ln.length ? '▌' : ''}</div>;
        })}
      </div>
      <div style={{marginTop: 70, textAlign: 'center'}}>
        <Tag delay={26}>PROMPTS → CODE → MOTION</Tag>
        <div style={{marginTop: 34}}><Big size={104}>幕后，是代码在剪</Big></div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- S4 beat words ---------- */
const BeatWord: React.FC<{word: string; sub: string; flip?: boolean}> = ({word, sub, flip}) => {
  const frame = useCurrentFrame();
  const p = usePop(0, 9);
  const zoom = interpolate(frame, [0, 22], [1, 1.14], clamp);
  const flash = interpolate(frame, [0, 4], [0.85, 0], clamp);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{position: 'absolute', inset: 0, background: '#bae6fd', opacity: flash}} />
      {[0, 1, 2].map(k => {
        const r = interpolate(frame, [0, 22], [120, 760 + k * 190], clamp);
        return <div key={k} style={{position: 'absolute', width: r * 2, height: r * 2, borderRadius: '50%', border: `${6 - k}px solid rgba(56,189,248,${0.75 - k * 0.2})`, opacity: interpolate(frame, [0, 22], [1, 0.15], clamp)}} />;
      })}
      <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, fontSize: 330, color: 'transparent', WebkitTextStroke: '3px rgba(125,211,252,.35)', transform: `translateX(${flip ? frame * 6 - 60 : 60 - frame * 6}px) rotate(-8deg)`, whiteSpace: 'nowrap'}}>{word} {word}</div>
      <div style={{textAlign: 'center', transform: `scale(${interpolate(p, [0, 1], [3.1, 1]) * zoom}) rotate(${interpolate(p, [0, 1], [flip ? 7 : -7, flip ? -2 : 2])}deg)`, opacity: interpolate(frame, [0, 3], [0, 1], clamp)}}>
        <Big size={word.length > 2 ? 210 : 300} color={flip ? CYAN : WHITE}>{word}</Big>
      </div>
      <div style={{marginTop: 48}}><Tag delay={5} bg={flip ? '#fde68a' : ICE}>{sub}</Tag></div>
    </AbsoluteFill>
  );
};

/* ---------- S5 before / after ---------- */
const S5: React.FC = () => {
  const frame = useCurrentFrame();
  const wipe = interpolate(frame, [8, 34], [8, 92], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const p = usePop(36, 10);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{position: 'relative', width: 920, height: 1080, borderRadius: 36, overflow: 'hidden', border: '4px solid rgba(186,230,253,.8)', boxShadow: '0 40px 100px rgba(0,0,0,.65)'}}>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(160deg,#334155,#0f172a)', filter: 'saturate(.35)'}}>
          <div style={{position: 'absolute', left: 50, top: 46, fontFamily: FONT, fontWeight: 900, fontSize: 58, color: '#cbd5e1'}}>原片</div>
          <div style={{position: 'absolute', left: 50, top: 130, fontFamily: FONT, fontSize: 40, color: '#94a3b8'}}>平 · 慢 · 没人看完</div>
          <div style={{position: 'absolute', width: 300, height: 300, borderRadius: '50%', background: 'rgba(148,163,184,.5)', right: 70, top: 330}} />
          <div style={{position: 'absolute', left: -60, bottom: -90, width: 700, height: 380, background: 'rgba(15,23,42,.8)', transform: 'rotate(14deg)'}} />
        </div>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(160deg,#0284c7,#1e1b4b)', clipPath: `inset(0 ${100 - wipe}% 0 0)`}}>
          <div style={{position: 'absolute', left: 50, top: 46, fontFamily: FONT, fontWeight: 900, fontSize: 58, color: '#fff'}}>成片</div>
          <div style={{position: 'absolute', left: 50, top: 130, fontFamily: FONT, fontWeight: 700, fontSize: 40, color: '#bae6fd'}}>卡点 · 大字 · 燃</div>
          <div style={{position: 'absolute', width: 340, height: 340, borderRadius: '50%', background: 'radial-gradient(circle,#fef9c3,#f59e0b)', right: 60, top: 310, boxShadow: '0 0 90px rgba(245,158,11,.8)'}} />
          <div style={{position: 'absolute', left: -60, bottom: -90, width: 760, height: 420, background: 'linear-gradient(90deg,rgba(2,20,40,.9),rgba(37,99,235,.55))', transform: 'rotate(14deg)'}} />
          {Array.from({length: 18}).map((_, i) => <div key={i} style={{position: 'absolute', left: 60 + i * 48, bottom: 90, width: 26, height: 40 + Math.abs(Math.sin(frame / 2.6 + i)) * 130, background: CYAN, borderRadius: 8}} />)}
        </div>
        <div style={{position: 'absolute', top: 0, bottom: 0, left: `${wipe}%`, width: 8, background: '#fff', boxShadow: '0 0 34px #38bdf8'}} />
      </div>
      <div style={{marginTop: 58, transform: `scale(${interpolate(p, [0, 1], [2, 1])})`, opacity: interpolate(p, [0, 0.4], [0, 1], clamp)}}>
        <Big size={118}>同一份素材，两种命运</Big>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- S6 pricing tickets ---------- */
const Ticket: React.FC<{i: number; name: string; price: number; unit: string; note: string; hot?: boolean}> = ({i, name, price, unit, note, hot}) => {
  const frame = useCurrentFrame();
  const p = usePop(i * 16, 10);
  const count = Math.round(interpolate(frame, [i * 16 + 2, i * 16 + 20], [0, price], {...clamp, easing: Easing.out(Easing.cubic)}));
  return (
    <div style={{width: 900, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '36px 52px', borderRadius: 30, background: hot ? 'linear-gradient(90deg,#0284c7,#2563eb)' : 'rgba(6,32,56,.92)', border: `4px solid ${hot ? '#7dd3fc' : 'rgba(56,189,248,.55)'}`, boxShadow: '0 30px 70px rgba(0,0,0,.55)', transform: `translateX(${interpolate(p, [0, 1], [i % 2 ? 1100 : -1100, 0])}px) rotate(${interpolate(p, [0, 1], [i % 2 ? 6 : -6, i % 2 ? 1 : -1])}deg) scale(${interpolate(p, [0, 1], [0.85, 1])})`, opacity: interpolate(p, [0, 0.3], [0, 1], clamp)}}>
      <div>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 64, color: '#fff'}}>{name}{hot ? ' 🔥' : ''}</div>
        <div style={{fontFamily: FONT, fontSize: 38, color: '#bae6fd', marginTop: 8}}>{note}</div>
      </div>
      <div style={{textAlign: 'right'}}>
        <span style={{fontFamily: FONT, fontWeight: 900, fontSize: 128, color: hot ? '#fef08a' : CYAN, lineHeight: 1}}>{count}</span>
        <span style={{fontFamily: FONT, fontWeight: 700, fontSize: 40, color: '#e0f2fe'}}> 元/{unit}</span>
      </div>
    </div>
  );
};
const S6: React.FC = () => (
  <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', gap: 40}}>
    <div style={{marginBottom: 18}}><Tag delay={0} bg="#fde68a">先看价 · 不玩虚的</Tag></div>
    <Ticket i={0} name="混剪基础" price={59} unit="条" note="50% 定金 · 含 2 次小改" />
    <Ticket i={1} name="剧情短剧" price={99} unit="条" note="50% 定金 · 含 2 次小改" hot />
    <Ticket i={2} name="包月 8 条" price={699} unit="月" note="24-48 小时交付" />
  </AbsoluteFill>
);

/* ---------- S7 end card ---------- */
const S7: React.FC = () => {
  const frame = useCurrentFrame();
  const p = usePop(2, 11);
  const cta = usePop(26, 9);
  const pulse = 1 + Math.sin(Math.max(0, frame - 40) / 5) * 0.035;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, fontSize: 300, color: 'transparent', WebkitTextStroke: '3px rgba(125,211,252,.28)', transform: `translateX(${120 - frame * 3}px) rotate(-7deg)`, whiteSpace: 'nowrap'}}>YUTOU EDIT</div>
      <Tag delay={0}>混剪 · 剧情短剧 · 卡点大字</Tag>
      <div style={{marginTop: 52, textAlign: 'center', transform: `scale(${interpolate(p, [0, 1], [2.4, 1])})`, opacity: interpolate(frame, [0, 5], [0, 1], clamp)}}>
        <Big size={224}>鱼头剪辑</Big>
      </div>
      <div style={{marginTop: 44, fontFamily: FONT, fontWeight: 700, fontSize: 52, color: '#bae6fd', letterSpacing: 6}}>每一帧，踩在鼓点上</div>
      <div style={{marginTop: 76, fontFamily: FONT, fontWeight: 900, fontSize: 64, color: '#03263f', background: `linear-gradient(90deg,${CYAN},#7dd3fc)`, padding: '26px 84px', borderRadius: 999, boxShadow: '0 24px 60px rgba(56,189,248,.55)', transform: `scale(${interpolate(cta, [0, 1], [0.3, 1]) * pulse})`, opacity: interpolate(cta, [0, 0.4], [0, 1], clamp)}}>私信下单 →</div>
      <div style={{marginTop: 48, fontFamily: 'monospace', fontSize: 38, color: 'rgba(186,230,253,.85)'}}>merry-malabi-ab184d.netlify.app</div>
    </AbsoluteFill>
  );
};

const Main: React.FC = () => (
  <AbsoluteFill style={{background: DEEP}}>
    <Audio src={staticFile('beat.wav')} />
    <Background />
    <Sequence from={0} durationInFrames={36}><S1 /></Sequence>
    <Sequence from={36} durationInFrames={36}><S2 /></Sequence>
    <Sequence from={72} durationInFrames={42}><S3 /></Sequence>
    <Sequence from={114} durationInFrames={24}><BeatWord word="卡点" sub="每一拍都不浪费" /></Sequence>
    <Sequence from={138} durationInFrames={24}><BeatWord word="燃向" sub="情绪直接拉满" flip /></Sequence>
    <Sequence from={162} durationInFrames={24}><BeatWord word="混剪" sub="素材重组 · 故事重讲" /></Sequence>
    <Sequence from={186} durationInFrames={24}><BeatWord word="剧情短剧" sub="节奏 · 反转 · 留钩子" flip /></Sequence>
    <Sequence from={210} durationInFrames={54}><S5 /></Sequence>
    <Sequence from={264} durationInFrames={72}><S6 /></Sequence>
    <Sequence from={336} durationInFrames={84}><S7 /></Sequence>
  </AbsoluteFill>
);

export const Root: React.FC = () => (
  <Composition id="VibeV2" component={Main} durationInFrames={420} fps={30} width={1080} height={1920} />
);
