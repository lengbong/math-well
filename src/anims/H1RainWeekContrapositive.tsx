/**
 * 고1 역과 대우 — '비 온 날이면 땅이 젖은 날'을 한 주 7일로 본다.
 * 비 온 날 P = {화, 목}(보라), 땅이 젖은 날 Q = {화, 목, 토}(파랑, 토는 물청소). P ⊂ Q라 명제는 참.
 * 역(젖은 날 → 비 온 날)은 토요일이 반례라 거짓.
 * 대우(안 젖은 날 → 비 안 온 날): 파란 원 바깥(빗금)이 보라 원 바깥(보라 바탕) 안에 쏙 → 참.
 * 마지막: P ⊂ Q이면 Qᶜ ⊂ Pᶜ — 명제가 참이면 대우도 참.
 * 색은 레슨 위젯(SetLogicIncludeMap)과 같다: P 보라, Q 파랑, 보라 바탕 = p가 아닌 곳, 파란 빗금 = q가 아닌 곳, 반례 빨강.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, MathLabel, alpha, ease, lerp, mix, pulse, r2, seg } from "@/anims/kit";
import type { Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { sort: 0, converse: 3.5, contra: 7.5, rule: 12, end: 16 };

export const meta: AnimMeta = {
  title: "작은 원이 큰 원 안에 있으면 큰 원 밖은 저절로 작은 원 밖이라, 명제가 참이면 대우도 참이에요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.sort, caption: "비 온 날(화·목)은 모두 땅이 젖은 날(화·목·토) 안에 있어요. 명제는 참이에요." },
    { at: T.converse, caption: "역 '젖은 날이면 비 온 날'은 거짓이에요. 토요일은 물청소로 젖었어요." },
    { at: T.contra, caption: "대우를 봐요. 안 젖은 날(빗금)은 모두 비 안 온 날(보라 바탕) 위에 있어 참이에요." },
    { at: T.rule, caption: "작은 원이 큰 원 안이면 큰 원 밖은 작은 원 밖이에요. 명제가 참이면 대우도 참이에요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const BOX = { x0: 14, y0: 44, x1: 274, y1: 286 };
const Q = { cx: 140, cy: 162, r: 82 };
const P = { cx: 124, cy: 174, r: 48 };
const MR = 15;

const DAYS = ["월", "화", "수", "목", "금", "토", "일"];
const HOME: Pt[] = [
  [36, 66], // 월
  [106, 188], // 화
  [252, 66], // 수
  [142, 188], // 목
  [36, 264], // 금
  [190, 128], // 토
  [252, 264], // 일
];
const RAIN = [1, 3];
const WET = [1, 3, 5];
const DRY = [0, 2, 4, 6];
const START = (i: number): Pt => [40 + 34 * i, 20];

/* 오른쪽 문장 */
const TX = 290;
const TR = 470;
const ROWS = [
  { title: "명제", text: "비 온 날 → 젖은 날", y: 60 },
  { title: "역", text: "젖은 날 → 비 온 날", y: 126 },
  { title: "대우", text: "안 젖은 날 →", y: 210 },
];

/** 파란 원 바깥의 빗금(45°): 상자 안, 원 밖 선분 */
type Seg = { a: Pt; b: Pt; c: number };
const HATCH: Seg[] = (() => {
  const out: Seg[] = [];
  const { x0, y0, x1, y1 } = BOX;
  for (let c = x0 + y0 + 8; c < x1 + y1; c += 11) {
    // x + y = c
    const xs = Math.max(x0, c - y1);
    const xe = Math.min(x1, c - y0);
    if (xe - xs < 1) continue;
    // 원과 만나는 x: 2x² − 2x(cx + c − cy) + cx² + (c − cy)² − r² = 0
    const A = 2;
    const B = -2 * (Q.cx + c - Q.cy);
    const Cc = Q.cx * Q.cx + (c - Q.cy) ** 2 - Q.r * Q.r;
    const D = B * B - 4 * A * Cc;
    const pieces: [number, number][] = [];
    if (D <= 0) pieces.push([xs, xe]);
    else {
      const xa = (-B - Math.sqrt(D)) / (2 * A);
      const xb = (-B + Math.sqrt(D)) / (2 * A);
      if (xa > xs) pieces.push([xs, Math.min(xa, xe)]);
      if (xb < xe) pieces.push([Math.max(xb, xs), xe]);
    }
    for (const [u, v] of pieces) if (v - u > 1) out.push({ a: [u, c - u], b: [v, c - v], c });
  }
  return out;
})();
const C_MIN = BOX.x0 + BOX.y0;
const C_MAX = BOX.x1 + BOX.y1;

const circlePath = (cx: number, cy: number, r: number, sweep: 0 | 1) =>
  `M ${cx - r} ${cy} a ${r} ${r} 0 1 ${sweep} ${2 * r} 0 a ${r} ${r} 0 1 ${sweep} ${-2 * r} 0 Z`;
const NOT_P = `M ${BOX.x0} ${BOX.y0} H ${BOX.x1} V ${BOX.y1} H ${BOX.x0} Z ${circlePath(P.cx, P.cy, P.r, 0)}`;

export default function H1RainWeekContrapositive({ t }: AnimProps) {
  // 1. 나눠 놓기
  const moved = DAYS.map((_, i) => seg(t, 0.3 + 0.2 * i, 1.3 + 0.2 * i, ease.inOut));
  const row0 = seg(t, 2.5, 2.8);
  const yes0 = seg(t, 2.8, 3.1);

  // 2. 역: 젖은 날을 하나씩
  const row1 = seg(t, T.converse + 0.2, T.converse + 0.5);
  const conv = WET.map((_, k) => T.converse + 0.8 + 0.5 * k);
  const red = seg(t, conv[2] + 0.1, conv[2] + 0.4);
  const no1 = seg(t, conv[2] + 0.7, conv[2] + 1.0);
  const why = seg(t, conv[2] + 0.9, conv[2] + 1.2);

  // 3. 대우: 보라 바탕(비 안 온 날), 빗금(안 젖은 날), 안 젖은 날을 하나씩
  const row2 = seg(t, T.contra + 0.2, T.contra + 0.5);
  const notP = seg(t, T.contra + 0.6, T.contra + 1.1);
  const hatch = seg(t, T.contra + 1.3, T.contra + 2.1);
  const dry = DRY.map((_, k) => T.contra + 2.3 + 0.38 * k);
  const yes2 = seg(t, T.contra + 3.85, T.contra + 4.1);

  // 4. 규칙
  const tie = seg(t, T.rule + 0.2, T.rule + 0.7, ease.inOut);
  const rule = seg(t, T.rule + 0.9, T.rule + 1.4);

  const hatchUpTo = lerp(C_MIN, C_MAX, hatch);

  const glow = (i: number) => {
    let g = 0;
    WET.forEach((d, k) => {
      if (d === i) g += pulse(t, conv[k], 0.45);
    });
    DRY.forEach((d, k) => {
      if (d === i) g += pulse(t, dry[k], 0.38);
    });
    return g;
  };

  const verdict = (y: number, ok: boolean, show: number) => (
    <Label x={TR} y={y} size={20} weight="bold" color={ok ? C.good : C.bad} anchor="end" opacity={show}>
      {ok ? "참" : "거짓"}
    </Label>
  );

  return (
    <g>
      {/* 한 주 */}
      <rect x={BOX.x0} y={BOX.y0} width={BOX.x1 - BOX.x0} height={BOX.y1 - BOX.y0} rx={10} style={{ fill: C.surface, stroke: C.line, strokeWidth: 1.5 }} />

      {/* 원 */}
      <circle cx={Q.cx} cy={Q.cy} r={Q.r} style={{ fill: alpha(C.functionSoft, 0.6) }} />
      <circle cx={P.cx} cy={P.cy} r={P.r} style={{ fill: alpha(C.algebraSoft, 0.9 * (1 - notP)) }} />
      <Fade show={notP}>
        <path d={NOT_P} style={{ fill: alpha(C.algebra, 0.16), fillRule: "evenodd" }} />
      </Fade>
      {hatch > 0.001 && (
        <g>
          {HATCH.filter((h) => h.c <= hatchUpTo).map((h, k) => (
            <line key={k} x1={r2(h.a[0])} y1={r2(h.a[1])} x2={r2(h.b[0])} y2={r2(h.b[1])} style={{ stroke: alpha(C.function, 0.55), strokeWidth: 1.5 }} />
          ))}
        </g>
      )}
      <circle cx={Q.cx} cy={Q.cy} r={Q.r} style={{ fill: "none", stroke: C.function, strokeWidth: 2.5 + 1.5 * tie }} />
      <circle cx={P.cx} cy={P.cy} r={P.r} style={{ fill: "none", stroke: C.algebra, strokeWidth: 2.5 + 1.5 * tie }} />
      <Label x={Q.cx} y={Q.cy - Q.r - 14} size={18} weight="bold" color={C.function} halo>
        땅이 젖은 날
      </Label>
      <Label x={P.cx} y={P.cy - 22} size={18} weight="bold" color={C.algebra}>
        비 온 날
      </Label>

      {/* 요일 */}
      {DAYS.map((d, i) => {
        const p = moved[i];
        const s = START(i);
        const h = HOME[i];
        const at: Pt = [lerp(s[0], h[0], p), lerp(s[1], h[1], p) - 24 * Math.sin(Math.PI * p)];
        const g = glow(i);
        const isRed = i === 5 ? red : 0;
        const ring = RAIN.includes(i) ? C.algebra : WET.includes(i) ? mix(C.function, C.bad, isRed) : C.line;
        return (
          <g key={d}>
            {g > 0.001 && <circle cx={r2(at[0])} cy={r2(at[1])} r={MR + 5 + 4 * g} style={{ fill: alpha(C.gold, 0.4 * Math.min(1, g)) }} />}
            <circle
              cx={r2(at[0])}
              cy={r2(at[1])}
              r={MR}
              style={{ fill: isRed > 0.001 ? mix(C.surface, C.badSoft, isRed) : C.surface, stroke: p > 0.5 ? ring : C.line, strokeWidth: p > 0.5 && ring !== C.line ? 2.5 : 1.5 }}
            />
            <Label x={at[0]} y={at[1]} size={18} weight="bold" color={C.ink}>
              {d}
            </Label>
          </g>
        );
      })}

      {/* 오른쪽 문장 */}
      {ROWS.map((r, k) => (
        <Fade key={k} show={[row0, row1, row2][k]}>
          <Label x={TX} y={r.y} size={18} color={C.inkSoft} anchor="start">
            {r.title}
          </Label>
          <Label x={TX} y={r.y + 26} size={18} color={C.ink} anchor="start">
            {r.text}
          </Label>
          {k === 2 && (
            <Label x={TX} y={r.y + 50} size={18} color={C.ink} anchor="start">
              비 안 온 날
            </Label>
          )}
        </Fade>
      ))}
      {verdict(ROWS[0].y, true, yes0)}
      {verdict(ROWS[1].y, false, no1)}
      <Fade show={why}>
        <Label x={TX} y={ROWS[1].y + 52} size={18} color={C.bad} anchor="start">
          반례: 토(물청소)
        </Label>
      </Fade>
      {verdict(ROWS[2].y, true, yes2)}

      {/* 명제와 대우: 둘 다 참 */}
      {[ROWS[0].y, ROWS[2].y].map((y, k) => {
        const p = k === 0 ? tie : seg(t, T.rule + 0.5, T.rule + 1.0, ease.inOut);
        return p > 0.001 ? (
          <rect key={k} x={TR - 30} y={y - 15} width={36} height={30} rx={8} style={{ fill: "none", stroke: C.gold, strokeWidth: 2.5, opacity: r2(p) }} />
        ) : null;
      })}

      {/* 규칙 */}
      <Fade show={rule}>
        <MathLabel tex="P \subset Q \implies Q^{C} \subset P^{C}" x={144} y={20} size={22} color={C.ink} />
      </Fade>
    </g>
  );
}
