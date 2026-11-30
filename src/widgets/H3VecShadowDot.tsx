"use client";
/**
 * 내적 = 그림자 곱하기(고3 기하, 벡터의 내적).
 * 파란 화살표 a의 직선에 수직으로 빛을 비추면 주황 화살표 b의 그림자(초록)가 생긴다.
 * a·b = |a| × (그림자의 부호 있는 길이) = |a||b|cos θ. 그림자가 a와 반대쪽이면 음수, 수직이면 0.
 *
 * params
 * - a, b: 처음 벡터(정수 성분). 기본 [4, 0], [2, 3]
 * - showComp: 성분으로 계산한 값(a₁b₁ + a₂b₂)을 보일지. 기본 false
 * - showAngle: 사잇각 θ를 보일지. 기본 true
 * - showShadow: 그림자를 보일지. 기본 true
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-5, 6, -4, 5]
 * - lock: true | ["a", "b"]
 *
 * onState: { a, b, dot, angle(도, 반올림 전), shadow(부호 있는 그림자 길이), perpendicular }
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  AngleMark,
  DragPoint,
  Label,
  Line,
  Point,
  Readout,
  Segment,
  Stage,
  Tex,
  Toggle,
  Vector,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtNum,
  isLocked,
  texParen,
  useReportState,
  useStage,
  withDefaults,
  type Tone,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "내적은 그림자 곱하기",
  description: "파란 화살표에 수직으로 빛을 비춰 주황 화살표의 그림자를 만들고, 그 길이와 파란 화살표의 길이를 곱해 내적을 구해요.",
  strand: "geometry",
  lab: true,
};

export interface H3VecShadowDotState {
  a: Vec2;
  b: Vec2;
  dot: number;
  angle: number;
  shadow: number;
  perpendicular: boolean;
}

const A_TONE: Tone = "function";
const B_TONE: Tone = "gold";
const S_TONE: Tone = "geometry";

const vec = (v: unknown, d: Vec2): Vec2 => (Array.isArray(v) && v.length === 2 && v.every((x) => typeof x === "number" && Number.isFinite(x)) ? [Math.round(v[0]), Math.round(v[1])] : d);
const tc = (p: Vec2) => `(${p[0]}, ${p[1]})`.replace(/-/g, "−");
function sqrtTex(s: number): string {
  const r = Math.round(Math.sqrt(s));
  return r * r === s ? String(r) : `\\sqrt{${s}}`;
}

export default function H3VecShadowDot({ params, onState }: WidgetProps<Record<string, unknown>, H3VecShadowDotState>) {
  const p = withDefaults(params, {
    a: [4, 0] as number[],
    b: [2, 3] as number[],
    showComp: false,
    showAngle: true,
    showShadow: true,
    view: [-5, 6, -4, 5] as number[],
    lock: false as boolean | string[],
  });
  const [xMin, xMax, yMin, yMax] = p.view.length === 4 && p.view[1] > p.view[0] && p.view[3] > p.view[2] ? p.view : [-5, 6, -4, 5];
  const fit = (v: Vec2): Vec2 => [clamp(Math.round(v[0]), Math.ceil(xMin), Math.floor(xMax)), clamp(Math.round(v[1]), Math.ceil(yMin), Math.floor(yMax))];
  const lk = (k: string) => isLocked(p.lock, k);
  const [a, setA] = useState<Vec2>(() => fit(vec(p.a, [4, 0])));
  const [b, setB] = useState<Vec2>(() => fit(vec(p.b, [2, 3])));
  const [comp, setComp] = useState(p.showComp);

  const dot = a[0] * b[0] + a[1] * b[1];
  const la2 = a[0] * a[0] + a[1] * a[1];
  const lb2 = b[0] * b[0] + b[1] * b[1];
  const la = Math.sqrt(la2);
  const lb = Math.sqrt(lb2);
  const zero = la2 === 0 || lb2 === 0;
  const cos = zero ? 0 : clamp(dot / (la * lb), -1, 1);
  const angle = zero ? 0 : (Math.acos(cos) * 180) / Math.PI;
  const shadow = la2 === 0 ? 0 : cleanFloat(dot / la);
  const foot: Vec2 = la2 === 0 ? [0, 0] : [(dot / la2) * a[0], (dot / la2) * a[1]];
  const perpendicular = !zero && dot === 0;
  useReportState(onState, { a, b, dot, angle: cleanFloat(angle), shadow, perpendicular });

  const O: Vec2 = [0, 0];
  const sign = shadow > 1e-9 ? "+" : shadow < -1e-9 ? "−" : "0";
  // 그림자 길이: 소수 둘째 자리에서 끝나면 그대로, 아니면 둘째 자리까지 잘라 "⋯"(값 표시줄 글과 TeX가 같은 수를 보이게)
  const exactSh = Math.abs(shadow * 100 - Math.round(shadow * 100)) < 1e-9;
  const shT = exactSh ? Math.round(shadow * 100) / 100 : Math.trunc(shadow * 100) / 100;
  const shAbsText = `${fmtNum(Math.abs(shT))}${exactSh ? "" : "…"}`;
  const shTex = `${shT < 0 ? "(" : ""}${shT}${exactSh ? "" : "\\cdots"}${shT < 0 ? ")" : ""}`;
  const degText = Math.abs(angle - Math.round(angle)) < 1e-6 ? `${Math.round(angle)}°` : `약 ${Math.round(angle)}°`;

  const readout = (
    <>
      {p.showAngle && !zero && (
        <Readout label="사잇각 θ" tone="ink">
          {degText}
        </Readout>
      )}
      {p.showShadow && (
        <Readout label="초록 그림자" tone={S_TONE}>
          {perpendicular ? "길이 0(그림자가 점이 돼요)" : sign === "−" ? `파란 화살표와 반대쪽으로 ${shAbsText}` : `파란 화살표 쪽으로 ${shAbsText}`}
        </Readout>
      )}
      <Readout label={<Tex>{"\\vec{a}\\cdot\\vec{b} = \\textcolor{#2563eb}{|\\vec{a}|} \\times \\textcolor{#059669}{(\\text{그림자})}"}</Tex>} tone={S_TONE} emphasis>
        <Tex>{`${sqrtTex(la2)} \\times ${shTex} = ${dot}`}</Tex>
      </Readout>
      {comp && (
        <Readout label="성분으로" tone="algebra" emphasis>
          <Tex>{`${texParen(a[0])}\\times${texParen(b[0])} + ${texParen(a[1])}\\times${texParen(b[1])} = ${dot}`}</Tex>
        </Readout>
      )}
      {perpendicular && (
        <Readout tone="good" emphasis>
          두 화살표가 수직이에요! 내적이 0이에요.
        </Readout>
      )}
    </>
  );

  return (
    <WidgetFrame
      hint={`${lk("a") ? "주황 끝점을" : "주황 끝점(과 파란 끝점)을"} 끌어 보세요. 초록 그림자의 길이와 내적이 어떻게 바뀌나요?`}
      readout={readout}
      controls={<Toggle label="성분으로 계산해 보기" checked={comp} onChange={setComp} tone="algebra" />}
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid={{ step: 1 }} axes maxHeight={440} label="두 벡터와 그림자">
        {la2 > 0 && <Line from={O} to={a} tone="faint" weight={1.25} dashed />}
        {p.showShadow && la2 > 0 && lb2 > 0 && (
          <>
            <Segment from={b} to={foot} tone="soft" weight={1.5} dashed />
            <Point x={foot[0]} y={foot[1]} tone={S_TONE} radius={4.5} />
            {!perpendicular && Math.hypot(b[0] - foot[0], b[1] - foot[1]) > 0.6 && <AngleMark vertex={foot} a={b} b={O} radius={10} tone="soft" right />}
          </>
        )}
        {p.showAngle && !zero && !(Math.abs(cos) > 0.9999) && <AngleMark vertex={O} a={a} b={b} radius={26} tone="ink" tex="\theta" />}
        <Vector from={O} to={a} tone={A_TONE} weight={4.5} headSize={14} />
        <Vector from={O} to={b} tone={B_TONE} weight={4.5} headSize={14} />
        {p.showShadow && la2 > 0 && lb2 > 0 && !perpendicular && <Segment from={O} to={foot} tone={S_TONE} weight={8} opacity={0.8} />}
        <TipLabel v={a} other={b} tone={A_TONE} tex={`\\vec{a}${tc(a).replace(/−/g, "-")}`} />
        <TipLabel v={b} other={a} tone={B_TONE} tex={`\\vec{b}${tc(b).replace(/−/g, "-")}`} />
        {lk("a") ? <Point x={a[0]} y={a[1]} tone={A_TONE} /> : <DragPoint x={a[0]} y={a[1]} snap={1} label="파란 화살표 a의 끝점" tone={A_TONE} valueText={() => `a${tc(a)}`} onChange={(v) => setA(fit(v))} />}
        {lk("b") ? <Point x={b[0]} y={b[1]} tone={B_TONE} /> : <DragPoint x={b[0]} y={b[1]} snap={1} label="주황 화살표 b의 끝점" tone={B_TONE} valueText={() => `b${tc(b)}`} onChange={(v) => setB(fit(v))} />}
      </Stage>
    </WidgetFrame>
  );
}

/**
 * 화살표 끝의 이름표. 끝점 둘레의 여러 자리 가운데 화살표·끝점·눈금 숫자·축 이름(x, y)과 겹치지 않는 곳을 고른다.
 * 겹치지 않는 자리가 여럿이면 끝점 너머(화살표가 뻗는 쪽)에서 다른 화살표의 반대편으로 조금 비킨 자리에 가장 가까운 곳.
 * 글자 가운데를 직접 정한다(place "c").
 */
function TipLabel({ v, other, tone, tex }: { v: Vec2; other: Vec2; tone: Tone; tex: string }) {
  const s = useStage();
  const HW = 4 + 3.8 * tex.replace(/\\vec\{(.)\}/, "$1").length, HH = 11; // 글자 상자의 반폭·반높이(px) 어림
  const len = Math.hypot(v[0], v[1]);
  // 화면 방향(y는 아래가 +)
  const vx = len > 0 ? v[0] / len : 1;
  const vy = len > 0 ? -v[1] / len : 0;
  // 다른 화살표가 있는 쪽의 반대로 비킨다(없으면 위쪽). 화면에서 v의 시계 방향 수직은 (−vy, vx)
  const cross = v[0] * other[1] - v[1] * other[0]; // > 0: other가 반시계 쪽
  const side = cross > 0 ? 1 : cross < 0 ? -1 : vy > 0 ? 1 : -1;
  const want = Math.atan2(vy + 0.7 * side * vx, vx + 0.7 * side * -vy);
  const ox = s.sx(0), oy = s.sy(0);
  const tx = s.sx(v[0]), ty = s.sy(v[1]);
  const qx = s.sx(other[0]), qy = s.sy(other[1]);
  type Box = [number, number, number, number]; // 왼쪽, 위, 오른쪽, 아래
  const hitBox = (b: Box, c: Box) => b[0] < c[2] && c[0] < b[2] && b[1] < c[3] && c[1] < b[3];
  /** 선분이 상자를 지나는지(선분을 잘게 나눠 본다) */
  const hitSeg = (b: Box, x1: number, y1: number, x2: number, y2: number) => {
    const n = Math.max(2, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 4));
    for (let i = 0; i <= n; i++) {
      const x = x1 + ((x2 - x1) * i) / n, y = y1 + ((y2 - y1) * i) / n;
      if (x > b[0] && x < b[2] && y > b[1] && y < b[3]) return true;
    }
    return false;
  };
  let best: [number, number] = [tx, ty - HH - 16];
  let bestCost = Infinity;
  // 끝점에서 가까운 고리(12px)를 먼저, 자리가 없으면 조금 먼 고리(22px)
  for (let k = 0; k < 48; k++) {
    const far = k >= 24;
    const ang = want + (k * Math.PI) / 12;
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const d = HW * Math.abs(ux) + HH * Math.abs(uy) + (far ? 22 : 12);
    const cx = tx + ux * d, cy = ty + uy * d;
    const box: Box = [cx - HW, cy - HH, cx + HW, cy + HH];
    const wide: Box = [box[0] - 4, box[1] - 4, box[2] + 4, box[3] + 4];
    let cost = Math.min(k % 24, 24 - (k % 24)) * 1.5 + (far ? 8 : 0); // 바라는 방향에서 벗어난 만큼
    if (box[0] < 2 || box[2] > s.width - 2 || box[1] < 2 || box[3] > s.height - 2) cost += 1000;
    if (hitSeg(wide, ox, oy, tx, ty)) cost += 100; // 제 화살표
    if (hitSeg(wide, ox, oy, qx, qy)) cost += 100; // 다른 화살표
    if (hitBox(wide, [qx - 8, qy - 8, qx + 8, qy + 8])) cost += 100; // 다른 끝점
    if (hitBox(box, [ox - 26, 0, ox + 1, s.height])) cost += 40; // y축 눈금 숫자
    if (hitBox(box, [0, oy - 1, s.width, oy + 20])) cost += 40; // x축 눈금 숫자
    if (hitBox(box, [s.width - 22, oy - 26, s.width, oy])) cost += 60; // 축 이름 x
    if (hitBox(box, [ox, 0, ox + 26, 22])) cost += 60; // 축 이름 y
    if (cost < bestCost) {
      bestCost = cost;
      best = [cx, cy];
    }
  }
  const cx = clamp(best[0], HW + 2, s.width - HW - 2);
  const cy = clamp(best[1], HH + 2, s.height - HH - 2);
  return <Label x={s.mx(cx)} y={s.my(cy)} place="c" tone={tone} tex={tex} />;
}
