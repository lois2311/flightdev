'use client';

import { useEffect, useState } from 'react';

// Vendi, Vendra's character. Ported from vendra-content/brand/vendi/app/react/Vendi.jsx (keep both in sync).
// <Vendi expresion="celebra" />   icon   ·   <Vendi cuerpo pose="saluda" />   full body   ·   <Vendi animacion="saludo" />

const INK = '#0A1A30';
export const PRODUCTOS = { pos: ['#B4E854', '#7FB52E'], stock: ['#2F8CFF', '#1C63C4'], pedidos: ['#FFB547', '#D98A14'], pagos: ['#FF7A66', '#D9503C'], tienda: ['#A98BFF', '#7A5CE0'] } as const;

type Expr = { l: string; r: string; w: number; m: string; mw: number; label: string; speed?: boolean; fill?: boolean; spark?: boolean; mark?: string; load?: boolean };
const EXPR = {
  listo: { l: 'M96 99 L96 109', r: 'M144 99 L144 109', w: 12, m: 'M108 130 Q120 140 132 130', mw: 5, label: 'Vendi listo' },
  cobrando: { l: 'M89 106 L103 106', r: 'M137 106 L151 106', w: 9, m: 'M110 132 Q120 137 130 132', mw: 5, speed: true, label: 'Vendi cobrando' },
  celebra: { l: 'M86 108 Q96 97 106 108', r: 'M134 108 Q144 97 154 108', w: 6, m: 'M106 127 L134 127 Q134 144 120 144 Q106 144 106 127 Z', mw: 4, fill: true, spark: true, label: 'Vendi celebrando' },
  atencion: { l: 'M96 103 L96 103.01', r: 'M144 103 L144 103.01', w: 18, m: 'M120 135 L120 135.01', mw: 9, mark: '#FFB547', label: 'Vendi en alerta' },
  error: { l: 'M89 106 L103 106', r: 'M137 106 L151 106', w: 5, m: 'M110 136 L130 136', mw: 5, mark: '#FF7A66', label: 'Vendi avisando un error' },
  pensando: { l: 'M102 95 L102 102', r: 'M150 95 L150 102', w: 11, m: 'M114 135 L127 132', mw: 5, load: true, label: 'Vendi cargando' },
} satisfies Record<string, Expr>;
export type Expresion = keyof typeof EXPR;

type Pt = [number, number];
type Pose = { bob: number; fx: number; aL: Pt[]; aR: Pt[]; lL: Pt[]; sL: Pt[]; lR: Pt[]; sR: Pt[] };
const ARMS = { aL: [[38, 110], [22, 150], [26, 186]] as Pt[], aR: [[202, 110], [218, 150], [214, 186]] as Pt[] };
const LEGS = { lL: [[106, 186], [102, 236], [100, 282]] as Pt[], sL: [[86, 286], [104, 286]] as Pt[], lR: [[134, 186], [138, 236], [140, 282]] as Pt[], sR: [[136, 286], [154, 286]] as Pt[] };
const pose = (o: Partial<Pose>): Pose => ({ bob: 0, fx: 0, ...ARMS, ...LEGS, ...o });

const POSES = {
  parado: pose({}),
  saluda: pose({ aR: [[202, 110], [236, 78], [238, 36]] }),
  'saluda-b': pose({ aR: [[202, 110], [246, 88], [266, 52]] }),
  senala: pose({ fx: 6, aL: [[38, 110], [14, 140], [40, 166]], aR: [[202, 110], [240, 104], [276, 96]] }),
  celebra: pose({ bob: -14, aL: [[38, 110], [10, 70], [14, 28]], aR: [[202, 110], [230, 70], [226, 28]], lL: [[106, 186], [92, 222], [100, 262]], sL: [[86, 266], [104, 266]], lR: [[134, 186], [148, 222], [140, 262]], sR: [[136, 266], [154, 266]] }),
  'paso-1': pose({ fx: 8, aL: [[38, 110], [34, 150], [54, 176]], aR: [[202, 110], [204, 150], [190, 176]], lL: [[106, 186], [90, 236], [72, 278]], sL: [[64, 280], [80, 288]], lR: [[134, 186], [156, 232], [172, 280]], sR: [[168, 286], [188, 286]] }),
  'paso-2': pose({ bob: -8, fx: 8, aL: [[38, 110], [28, 150], [32, 184]], aR: [[202, 110], [212, 150], [208, 184]], lL: [[106, 186], [116, 222], [104, 254]], sL: [[98, 258], [116, 258]], lR: [[134, 186], [136, 232], [132, 282]], sR: [[124, 286], [144, 286]] }),
  'paso-3': pose({ fx: 8, aL: [[38, 110], [26, 150], [12, 174]], aR: [[202, 110], [226, 146], [246, 170]], lL: [[106, 186], [128, 232], [146, 280]], sL: [[142, 286], [162, 286]], lR: [[134, 186], [118, 236], [100, 278]], sR: [[92, 280], [108, 288]] }),
  'paso-4': pose({ bob: -8, fx: 8, aL: [[38, 110], [28, 150], [32, 184]], aR: [[202, 110], [212, 150], [208, 184]], lL: [[106, 186], [108, 232], [110, 282]], sL: [[102, 286], [122, 286]], lR: [[134, 186], [146, 222], [134, 254]], sR: [[130, 258], [148, 258]] }),
};
export type PoseName = keyof typeof POSES;
const ANIMACIONES = { caminata: { poses: ['paso-1', 'paso-2', 'paso-3', 'paso-4'], ms: 150 }, saludo: { poses: ['saluda', 'saluda-b'], ms: 200 } } satisfies Record<string, { poses: PoseName[]; ms: number }>;

const curve = (p: Pt[], dyFirst = 0, dyAll = 0) => `M${p[0][0]} ${p[0][1] + dyFirst + dyAll} Q${p[1][0]} ${p[1][1] + dyAll} ${p[2][0]} ${p[2][1] + dyAll}`;
const line = (p: Pt[]) => `M${p[0][0]} ${p[0][1]} L${p[1][0]} ${p[1][1]}`;
const dot = (q: Pt, dy: number) => `M${q[0]} ${q[1] + dy} L${q[0]} ${q[1] + dy + 0.01}`;
const stroke = (color: string, w: number) => ({ fill: 'none', stroke: color, strokeWidth: w, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const });

function useReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduce(mq.matches);
    const on = (e: MediaQueryListEvent) => setReduce(e.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduce;
}

export default function Vendi({
  expresion = 'listo', producto = 'pos', colores, tinta = INK, cuerpo = false, pose: poseName = 'parado', animacion = null, tamano = 160, decorative = false, className, style,
}: {
  expresion?: Expresion; producto?: keyof typeof PRODUCTOS; colores?: readonly [string, string]; tinta?: string; cuerpo?: boolean; pose?: PoseName;
  animacion?: keyof typeof ANIMACIONES | null; tamano?: number; decorative?: boolean; className?: string; style?: React.CSSProperties;
}) {
  const [body, deep] = colores ?? PRODUCTOS[producto];
  const reduce = useReducedMotion();
  const anim = animacion ? ANIMACIONES[animacion] : null;
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (!anim || reduce) return;
    const t = setInterval(() => setFrame(f => f + 1), anim.ms);
    return () => clearInterval(t);
  }, [anim, reduce]);

  const showBody = cuerpo || !!anim;
  const p = showBody ? POSES[anim ? anim.poses[frame % anim.poses.length] : poseName] : null;
  const e: Expr = EXPR[expresion];
  const bob = p?.bob ?? 0;
  const fx = p?.fx ?? 0;
  const vb = showBody ? '-24 -4 328 304' : '-8 -8 256 256';
  const height = showBody ? Math.round((tamano * 304) / 328) : tamano;
  const a11y = decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': e.label };

  return (
    <svg viewBox={vb} width={tamano} height={height} {...a11y} className={className} style={{ display: 'block', ...style }}>
      {p && (
        <g>
          <path d={curve(p.lL, bob)} {...stroke(deep, 11)} />
          <path d={curve(p.lR, bob)} {...stroke(deep, 11)} />
          <path d={line(p.sL)} {...stroke(deep, 16)} />
          <path d={line(p.sR)} {...stroke(deep, 16)} />
          <path d={curve(p.aL, 0, bob)} {...stroke(deep, 11)} />
          <path d={curve(p.aR, 0, bob)} {...stroke(deep, 11)} />
        </g>
      )}
      <g transform={`translate(0 ${bob})`}>
        {e.speed && (
          <g>
            <path d="M8 92 L26 92" {...stroke(deep, 6)} />
            <path d="M0 112 L20 112" {...stroke(deep, 6)} />
            <path d="M8 132 L26 132" {...stroke(deep, 6)} />
          </g>
        )}
        <polygon points="120,20 120,200 30,110" fill={body} stroke={body} strokeWidth={8} strokeLinejoin="round" />
        <polygon points="120,20 210,110 120,200" fill={deep} stroke={deep} strokeWidth={8} strokeLinejoin="round" />
        <g transform={`translate(${fx} 0)`}>
          <path d={e.l} {...stroke(tinta, e.w)} />
          <path d={e.r} {...stroke(tinta, e.w)} />
          <path d={e.m} {...stroke(tinta, e.mw)} fill={e.fill ? tinta : 'none'} />
        </g>
        {e.spark && (
          <g>
            <polygon points="34,22 42,32 34,42 26,32" fill={body} />
            <polygon points="206,30 216,42 206,54 196,42" fill={body} />
            <polygon points="224,150 230,158 224,166 218,158" fill={deep} />
          </g>
        )}
        {e.mark && <polygon points="204,24 218,38 204,52 190,38" fill={e.mark} />}
        {e.load && (
          <g>
            <path d="M83 225 L157 225" {...stroke(deep, 6)} />
            <path d="M83 225 L121 225" {...stroke(body, 6)} />
          </g>
        )}
      </g>
      {p && (
        <g>
          <path d={dot(p.aL[2], bob)} {...stroke(body, 20)} />
          <path d={dot(p.aR[2], bob)} {...stroke(body, 20)} />
        </g>
      )}
    </svg>
  );
}
