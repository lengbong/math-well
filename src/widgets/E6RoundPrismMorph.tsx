"use client";
/**
 * 각기둥에서 원기둥으로: 밑면의 변 수를 늘려 가며 각기둥을 보고, 마지막에 원기둥과 견준다.
 * 꼭짓점(주황 점)·모서리(진한 선)·옆면 수를 세어 주고, 원기둥이 되면 꼭짓점과 모서리가 사라지는 것을 본다.
 *
 * 화면: 밑면은 바닥(xy 평면), 높이는 z. 평행 투영(위에서 비스듬히). 보이지 않는 뒤쪽 선은 점선.
 */
import { useId, useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Segmented, Stage, WidgetFrame, isLocked, tone, useReportState, useStage, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "각기둥과 원기둥",
  description: "밑면의 변을 늘려 가며 각기둥과 원기둥의 꼭짓점·모서리·옆면을 견줘 봐요.",
  strand: "geometry",
  lab: true,
};

export interface E6RoundPrismMorphParams {
  /** 밑면의 변 수(0 = 원, 곧 원기둥). 기본 6 */
  sides?: number;
  /** 고를 수 있는 변 수. 기본 [3, 4, 6, 8, 12, 20, 0] */
  choices?: number[];
  /** 잠금: "sides" */
  lock?: boolean | string[];
}

export interface E6RoundPrismMorphState {
  /** 0이면 원기둥 */
  sides: number;
  vertices: number;
  edges: number;
  /** 옆면의 수 */
  sideFaces: number;
  /** 옆면이 굽은 면인지 */
  curved: boolean;
}

const POLY: Record<number, string> = { 3: "삼각형", 4: "사각형", 5: "오각형", 6: "육각형", 7: "칠각형", 8: "팔각형", 9: "구각형", 10: "십각형", 12: "십이각형", 16: "십육각형", 20: "이십각형", 24: "이십사각형" };
const baseName = (n: number) => (n === 0 ? "원" : (POLY[n] ?? `${n}각형`));
const solidName = (n: number) => (n === 0 ? "원기둥" : `${baseName(n).replace(/형$/, "")}기둥`);

type V3 = [number, number, number];
const R = 2, H = 3;
const ELEV = (22 * Math.PI) / 180;
const proj = (p: V3): [number, number] => [p[0], p[2] * Math.cos(ELEV) + p[1] * Math.sin(ELEV)];

export default function E6RoundPrismMorph({ params, onState }: WidgetProps<E6RoundPrismMorphParams, E6RoundPrismMorphState>) {
  const p = withDefaults(params as Record<string, unknown> | undefined, {
    sides: 6,
    choices: [3, 4, 6, 8, 12, 20, 0] as number[],
    lock: false as boolean | string[],
  });
  const [n, setN] = useState(p.sides >= 3 || p.sides === 0 ? Math.round(p.sides) : 6);
  const cyl = n === 0;
  const vertices = cyl ? 0 : 2 * n, edges = cyl ? 0 : 3 * n, sideFaces = cyl ? 1 : n;
  useReportState(onState, { sides: n, vertices, edges, sideFaces, curved: cyl });

  return (
    <WidgetFrame
      hint="밑면의 모양을 바꿔 보세요. 마지막은 원이에요"
      readout={
        <>
          <Readout label="입체" tone="geometry" emphasis>
            {solidName(n)}
          </Readout>
          <Readout label="밑면" tone="function">
            {baseName(n)} 2개
          </Readout>
          <Readout label="옆면">{cyl ? "굽은 면 1개" : `평평한 직사각형 ${n}개`}</Readout>
          <Readout label="꼭짓점" tone="gold">
            {vertices}개
          </Readout>
          <Readout label="모서리">{edges}개</Readout>
        </>
      }
      controls={
        !isLocked(p.lock, "sides") && (
          <Segmented label="밑면의 모양" value={n} onChange={setN} tone="geometry" options={p.choices.map((v) => ({ value: v, label: baseName(v) }))} />
        )
      }
    >
      <Stage xMin={-R - 0.5} xMax={R + 0.5} yMin={-R * Math.sin(ELEV) - 0.5} yMax={H * Math.cos(ELEV) + R * Math.sin(ELEV) + 0.5} maxHeight={300} padding={6} label={`${solidName(n)}: 꼭짓점 ${vertices}개, 모서리 ${edges}개`}>
        {cyl ? <Cylinder /> : <Prism n={n} />}
      </Stage>
    </WidgetFrame>
  );
}

function usePath() {
  const s = useStage();
  return (pts: [number, number][], close = true) => pts.map((v, i) => `${i ? "L" : "M"}${s.sx(v[0])} ${s.sy(v[1])}`).join("") + (close ? "Z" : "");
}

function Prism({ n }: { n: number }) {
  const s = useStage();
  const path = usePath();
  const fn = tone("function"), gold = tone("gold");
  // 꼭짓점: 앞쪽(−y)에 변이 오도록 반 칸 돌린다
  const off = -Math.PI / 2 + Math.PI / n + 0.35; // 조금 돌려서 옆면이 둘 이상 보이게
  const ang = Array.from({ length: n }, (_, i) => off + (2 * Math.PI * i) / n);
  const bot: V3[] = ang.map((a) => [R * Math.cos(a), R * Math.sin(a), 0]);
  const topV: V3[] = ang.map((a) => [R * Math.cos(a), R * Math.sin(a), H]);
  // 옆면 i(꼭짓점 i → i+1)의 바깥 방향 y 성분 < 0 이면 보인다
  const mids = ang.map((a) => a + Math.PI / n);
  const faceVis = mids.map((m) => Math.sin(m) < -1e-9);
  const vertVis = ang.map((_, i) => faceVis[i] || faceVis[(i - 1 + n) % n]);
  const P = (v: V3) => proj(v);
  const faces = mids.map((mid, i) => ({ i, mid })).filter((f) => faceVis[f.i]);
  return (
    <g>
      {/* 보이는 옆면 */}
      {faces.map(({ i, mid }) => {
        const j = (i + 1) % n;
        const shade = Math.round(30 + 30 * (0.5 + 0.5 * Math.cos(mid + Math.PI / 2 + 0.6)));
        return (
          <path
            key={`f${i}`}
            d={path([P(bot[i]), P(bot[j]), P(topV[j]), P(topV[i])])}
            style={{ fill: `color-mix(in oklab, var(--color-strand-geometry) ${shade}%, var(--color-surface))` }}
            className="stroke-ink"
            strokeWidth={1.5}
            strokeLinejoin="round"
          />
        );
      })}
      {/* 위 밑면 */}
      <path d={path(topV.map(P))} className={`${fn.fillSoft} stroke-ink`} strokeWidth={1.5} strokeLinejoin="round" />
      {/* 숨은 선(변이 많으면 어지러워서 생략) */}
      {ang.map((_, i) =>
        faceVis[i] || n > 8 ? null : <path key={`hb${i}`} d={path([P(bot[i]), P(bot[(i + 1) % n])], false)} className="stroke-ink-faint" strokeWidth={1.2} strokeDasharray="4 4" fill="none" />,
      )}
      {ang.map((_, i) => (vertVis[i] || n > 8 ? null : <path key={`hv${i}`} d={path([P(bot[i]), P(topV[i])], false)} className="stroke-ink-faint" strokeWidth={1.2} strokeDasharray="4 4" fill="none" />))}
      {/* 꼭짓점 */}
      {topV.map((v, i) => (
        <circle key={`t${i}`} cx={s.sx(P(v)[0])} cy={s.sy(P(v)[1])} r={n > 12 ? 2.5 : 4} className={gold.fill} />
      ))}
      {bot.map((v, i) =>
        vertVis[i] ? <circle key={`b${i}`} cx={s.sx(P(v)[0])} cy={s.sy(P(v)[1])} r={n > 12 ? 2.5 : 4} className={gold.fill} /> : <circle key={`b${i}`} cx={s.sx(P(v)[0])} cy={s.sy(P(v)[1])} r={n > 12 ? 2 : 3} className={`fill-surface ${gold.stroke}`} strokeWidth={1.2} />,
      )}
    </g>
  );
}

function Cylinder() {
  const path = usePath();
  const fn = tone("function");
  const gid = `e6round-cyl-${useId().replace(/:/g, "")}`;
  const N = 64;
  const e = (a: number, z: number): [number, number] => proj([R * Math.cos(a), R * Math.sin(a), z]);
  const front = Array.from({ length: N + 1 }, (_, i) => e(Math.PI + (Math.PI * i) / N, 0)); // 앞쪽 반(y < 0)
  const back = Array.from({ length: N + 1 }, (_, i) => e((Math.PI * i) / N, 0));
  const topRing = Array.from({ length: N }, (_, i) => e((2 * Math.PI * i) / N, H));
  const body = [...front, e(0, H), ...Array.from({ length: N + 1 }, (_, i) => e((Math.PI * i) / N, H)).slice(1)];
  return (
    <g>
      <path d={path(back, false)} className="stroke-ink-faint" strokeWidth={1.2} strokeDasharray="4 4" fill="none" />
      <defs>
        <linearGradient id={gid} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" style={{ stopColor: "color-mix(in oklab, var(--color-strand-geometry) 55%, var(--color-surface))" }} />
          <stop offset="45%" style={{ stopColor: "color-mix(in oklab, var(--color-strand-geometry) 25%, var(--color-surface))" }} />
          <stop offset="100%" style={{ stopColor: "color-mix(in oklab, var(--color-strand-geometry) 50%, var(--color-surface))" }} />
        </linearGradient>
      </defs>
      <path d={path(body)} fill={`url(#${gid})`} stroke="none" />
      {/* 옆 윤곽(모서리가 아님): 옅은 선 */}
      <path d={path([e(0, 0), e(0, H)], false)} className="stroke-ink-soft" strokeWidth={1} fill="none" />
      <path d={path([e(Math.PI, 0), e(Math.PI, H)], false)} className="stroke-ink-soft" strokeWidth={1} fill="none" />
      <path d={path(front, false)} className="stroke-ink-soft" strokeWidth={1.5} fill="none" />
      <path d={path(topRing)} className={`${fn.fillSoft} stroke-ink-soft`} strokeWidth={1.5} />
    </g>
  );
}
