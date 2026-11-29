import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

// Rolka „Zapłon”: 15 s, 11 ujęć cięte na bit 128 BPM.
// Klipy A/B/C wygenerowane w Canvie (bez tekstu i dźwięku), muzyka: scripts/zaplon_sfx.py.
// CUTS musi zgadzać się z CUTS w scripts/zaplon_sfx.py.
export const CUTS = [0, 28, 56, 98, 127, 155, 183, 211, 253, 309, 380, 450];
export const ZAPLON_FRAMES = CUTS[CUTS.length - 1];

const AMBER = '#FFB547';
const ORANGE = '#FF8A1F';
const TEAL = '#2FE0D0';
const BG = '#0B0C10';
const FONT = 'Inter, sans-serif';

type Clip = {src: string; from: number; rate: number; filter?: string; shake?: boolean};

// from = sekunda w klipie źródłowym
const CLIPS: Clip[] = [
  {src: 'zaplon/a.mp4', from: 0.1, rate: 1.3},
  {src: 'zaplon/a.mp4', from: 1.55, rate: 1, filter: 'grayscale(0.85) blur(11px) brightness(0.5)'},
  {src: 'zaplon/a.mp4', from: 3.0, rate: 1.4},
  {src: 'zaplon/b.mp4', from: 0.1, rate: 1.3},
  {src: 'zaplon/b.mp4', from: 1.4, rate: 1.1},
  {src: 'zaplon/b.mp4', from: 2.6, rate: 1.0},
  {src: 'zaplon/b.mp4', from: 3.9, rate: 1.25, shake: true},
  {src: 'zaplon/c.mp4', from: 0.3, rate: 0.9},
  {src: 'zaplon/c.mp4', from: 2.6, rate: 1.35},
];

const VideoShot: React.FC<{clip: Clip; len: number}> = ({clip, len}) => {
  const f = useCurrentFrame();
  const punch = interpolate(f, [0, 7], [1.14, 1.03], {extrapolateRight: 'clamp'});
  const drift = interpolate(f, [0, len], [0, 0.04]);
  const sx = clip.shake ? Math.sin(f * 2.3) * interpolate(f, [0, 6, 24], [0, 26, 4], {extrapolateRight: 'clamp'}) : 0;
  const sy = clip.shake ? Math.cos(f * 3.1) * interpolate(f, [0, 6, 24], [0, 20, 3], {extrapolateRight: 'clamp'}) : 0;
  return (
    <AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) scale(${punch + drift})`}}>
      <OffthreadVideo
        src={staticFile(clip.src)}
        startFrom={Math.round(clip.from * 30)}
        playbackRate={clip.rate}
        muted
        style={{width: '100%', height: '100%', objectFit: 'cover', filter: clip.filter}}
      />
    </AbsoluteFill>
  );
};

// biały błysk na początku każdego cięcia
const Flash: React.FC<{strength?: number}> = ({strength = 0.55}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 3], [strength, 0], {extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: '#fff', opacity: o, mixBlendMode: 'screen'}} />;
};

const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.75) 100%)'}}
  />
);

// kinetyczny napis: linie wbijają się po kolei (slam)
const Slam: React.FC<{lines: string[]; accent?: number[]; top?: number; size?: number; stagger?: number}> = ({
  lines,
  accent = [],
  top = 560,
  size = 128,
  stagger = 4,
}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: top}}>
      {lines.map((l, i) => {
        const s = spring({frame: f - i * stagger, fps, config: {damping: 13, stiffness: 260}});
        const sc = interpolate(s, [0, 1], [1.7, 1]);
        return (
          <div
            key={i}
            style={{
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: size,
              lineHeight: 1.02,
              letterSpacing: -3,
              color: accent.includes(i) ? AMBER : '#fff',
              opacity: s,
              transform: `scale(${sc})`,
              textAlign: 'center',
              textShadow: '0 6px 30px rgba(0,0,0,0.75), 0 0 2px rgba(0,0,0,0.9)',
            }}
          >
            {l}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// pasek w stylu filmu referencyjnego
const Bar: React.FC<{text: string; top?: number}> = ({text, top = 1430}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 4], [0, 1], {extrapolateRight: 'clamp'});
  const y = interpolate(f, [0, 6], [20, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: top, opacity: o, transform: `translateY(${y}px)`}}>
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 54,
          color: '#fff',
          padding: '18px 44px',
          borderRadius: 16,
          background: 'rgba(7,8,11,0.74)',
          boxShadow: '0 0 40px rgba(7,8,11,0.6)',
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

const Question: React.FC = () => {
  const f = useCurrentFrame();
  const lines = ['A Ty', 'nie chcesz', 'napędzić', 'swojej', 'sprzedaży?'];
  const glow = interpolate(f, [0, 70], [0.15, 0.4]);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill
        style={{background: `radial-gradient(circle at 50% 55%, rgba(255,138,31,${glow}) 0%, rgba(0,0,0,0) 55%)`}}
      />
      <Slam lines={lines} accent={[2]} top={560} size={124} stagger={7} />
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  // neon zapala się z migotaniem
  const flick = [0, 3, 5, 8, 11].some((k) => f === k) ? 0.25 : 1;
  const logoO = interpolate(f, [0, 12], [0, 1], {extrapolateRight: 'clamp'}) * flick;
  const s = spring({frame: f - 14, fps, config: {damping: 14}});
  const s2 = spring({frame: f - 22, fps, config: {damping: 14}});
  const ring = interpolate(f, [40, 70], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: BG}}>
      <AbsoluteFill
        style={{background: 'radial-gradient(circle at 50% 46%, rgba(47,224,208,0.12) 0%, rgba(0,0,0,0) 45%)'}}
      />
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 700}}>
        <Img src={staticFile('zaplon/logo.png')} style={{width: 780, opacity: logoO, mixBlendMode: 'screen'}} />
        <div
          style={{
            marginTop: 40,
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: 52,
            color: '#fff',
            padding: '18px 44px',
            borderRadius: 16,
            background: 'rgba(20,22,28,0.9)',
            opacity: s,
            transform: `translateY(${(1 - s) * 30}px)`,
          }}
        >
          Napisz <span style={{color: AMBER}}>ENGINE</span> w komentarzu
        </div>
        <div
          style={{
            marginTop: 34,
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 64,
            letterSpacing: 1,
            color: '#fff',
            opacity: s2,
            transform: `translateY(${(1 - s2) * 30}px)`,
          }}
        >
          www.hazeo.pl
        </div>
      </AbsoluteFill>
      {/* pierścień = przycisk START z ujęcia 1, spina pętlę */}
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 1530}}>
        <div
          style={{
            width: 130,
            height: 130,
            borderRadius: '50%',
            border: `9px solid ${ORANGE}`,
            boxShadow: `0 0 ${30 + ring * 40}px ${ORANGE}, inset 0 0 20px ${ORANGE}`,
            opacity: ring,
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const OVERLAYS: (React.ReactNode | null)[] = [
  <Slam key="1" lines={['SPRZEDAŻ', 'STOI?']} accent={[1]} size={150} top={430} stagger={6} />,
  <>
    <Slam lines={['CISZA.']} size={160} top={500} />
    <Bar text="Zero odpowiedzi. Zero rozmów." />
  </>,
  <Slam key="3" lines={['HAZEO', 'JĄ NAPĘDZA.']} accent={[0]} top={380} size={130} stagger={8} />,
  <Bar key="4" text="Szuka firm, które pasują." />,
  <Slam key="5" lines={['PISZE.']} size={170} top={380} />,
  <>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 12%, rgba(0,0,0,0.78) 22%, rgba(0,0,0,0.78) 38%, rgba(0,0,0,0) 48%)'}} />
    <Slam lines={['PILNUJE', 'ODPOWIEDZI.']} accent={[0]} size={118} top={330} stagger={5} />
  </>,
  null,
  <Bar key="8" text="Ty tylko zatwierdzasz." />,
  <>
    <Slam lines={['HAZEO', 'NAPĘDZA', 'SPRZEDAŻ.']} accent={[0]} size={140} top={480} stagger={6} />
  </>,
];

export const Zaplon: React.FC = () => {
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {CLIPS.map((clip, i) => {
        const len = CUTS[i + 1] - CUTS[i];
        return (
          <Sequence key={i} from={CUTS[i]} durationInFrames={len}>
            <VideoShot clip={clip} len={len} />
            <Vignette />
            {i === 6 && <AbsoluteFill style={{background: ORANGE, opacity: 0.08, mixBlendMode: 'screen'}} />}
            {OVERLAYS[i]}
            {i > 0 && <Flash strength={i === 6 || i === 2 ? 0.85 : 0.45} />}
          </Sequence>
        );
      })}
      {/* błysk na wciśnięciu przycisku w ujęciu 1 */}
      <Sequence from={16} durationInFrames={6}>
        <Flash strength={0.8} />
      </Sequence>
      <Sequence from={CUTS[9]} durationInFrames={CUTS[10] - CUTS[9]}>
        <Question />
      </Sequence>
      <Sequence from={CUTS[10]} durationInFrames={CUTS[11] - CUTS[10]}>
        <EndCard />
        <Flash strength={0.4} />
      </Sequence>
      {/* cienka linia koloru marki na dole kadru: postęp rolki */}
      <ProgressLine />
      <Audio src={staticFile('zaplon/muzyka.wav')} />
    </AbsoluteFill>
  );
};

const ProgressLine: React.FC = () => {
  const f = useCurrentFrame();
  const w = interpolate(f, [0, ZAPLON_FRAMES], [0, 100]);
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end'}}>
      <div style={{height: 6, width: `${w}%`, background: `linear-gradient(90deg, ${TEAL}, ${AMBER})`, opacity: 0.7}} />
    </AbsoluteFill>
  );
};
