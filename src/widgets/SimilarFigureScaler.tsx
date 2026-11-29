"use client";
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  Label,
  Polygon,
  Readout,
  Slider,
  Stage,
  Toggle,
  WidgetFrame,
  angleDeg,
  dist,
  fmtNum,
  inBox,
  isLocked,
  toFraction,
  useReportState,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "늘이고 줄여 닮은 도형 만들기",
  description: "도형을 가로와 세로로 늘이거나 줄여 봐요. 어떻게 늘여야 모양이 그대로일까요? 대응변의 길이의 비와 대응각을 비교해요.",
  strand: "geometry",
  lab: true,
};

/**
 * 왼쪽 원래 도형을 가로 sx배, 세로 sy배 한 도형을 오른쪽에 그린다.
 * params
 * - shape: "quad"(사각형, 기본) | "tri"(삼각형) | "L"(ㄴ자 육각형) | "rect"(직사각형)
 * - sx, sy: 처음 가로·세로 배율(0.5~2, 0.25 간격). 기본 1.5, 1.5
 * - link: 가로·세로를 함께 움직일지. 기본 true
 * - lock: true | ["link", "shape", "scale"] — link: 함께/따로 토글 숨김, shape: 꼭짓점 고정, scale: 배율 고정
 *
 * onState: { sx, sy, link, similar, ratio, sideRatios }
 *   similar = 두 도형이 닮음인지(대응 순서를 바꿔 봐도), ratio = 닮음비 [원래, 바뀐](가장 간단한 자연수의 비) 또는 null
 */
type Shape = "quad" | "tri" | "L" | "rect";
type Params = { shape?: Shape; sx?: number; sy?: number; link?: boolean; lock?: boolean | string[] };
export type SimilarFigureScalerState = {
  sx: number;
  sy: number;
  link: boolean;
  similar: boolean;
  ratio: [number, number] | null;
  sideRatios: number[];
};

const O: Vec2 = [0.5, 0.5];
const O2: Vec2 = [7, 0.5];
const SHAPES: Record<Shape, Vec2[]> = {
  quad: [[0.5, 0.5], [4.5, 0.5], [3.5, 3.5], [1, 2.5]],
  tri: [[0.5, 0.5], [4.5, 0.5], [1.5, 3.5]],
  L: [[0.5, 0.5], [4.5, 0.5], [4.5, 2], [2, 2], [2, 4], [0.5, 4]],
  rect: [[0.5, 0.5], [4.5, 0.5], [4.5, 2.5], [0.5, 2.5]],
};
const NAMES = ["A", "B", "C", "D", "E", "F"];

const sides = (P: Vec2[]) => P.map((p, i) => dist(p, P[(i + 1) % P.length]));
const angles = (P: Vec2[]) => P.map((p, i) => angleDeg(p, P[(i + P.length - 1) % P.length], P[(i + 1) % P.length]));

/** 꼭짓점 순서를 돌리거나 뒤집어 대응시켰을 때 닮음이면 그 배율(Q ÷ P), 아니면 null */
function similarity(P: Vec2[], Q: Vec2[]): number | null {
  const n = P.length;
  const sp = sides(P), ap = angles(P);
  for (const rev of [false, true]) {
    const R = rev ? [...Q].reverse() : Q;
    const sq = sides(R), aq = angles(R);
    for (let k = 0; k < n; k++) {
      const r = sq[k] / sp[0];
      let ok = true;
      for (let i = 0; i < n && ok; i++) {
        if (Math.abs(sq[(i + k) % n] - r * sp[i]) > 1e-6 || Math.abs(aq[(i + k) % n] - ap[i]) > 1e-4) ok = false;
      }
      if (ok) return r;
    }
  }
  return null;
}

export default function SimilarFigureScaler({ params, onState }: WidgetProps<Params, SimilarFigureScalerState>) {
  const p = withDefaults(params, { shape: "quad" as string, sx: 1.5, sy: 1.5, link: true, lock: false as boolean | string[] });
  const shape: Shape = p.shape in SHAPES ? (p.shape as Shape) : "quad";
  const [P, setP] = useState<Vec2[]>(SHAPES[shape]);
  const [sx, setSx] = useState(p.sx);
  const [sy, setSy] = useState(p.sy);
  const [link, setLink] = useState(p.link);

  const Q: Vec2[] = P.map(([x, y]) => [O2[0] + sx * (x - O[0]), O2[1] + sy * (y - O[1])]);
  const n = P.length;
  const sp = sides(P), sq = sides(Q), ap = angles(P), aq = angles(Q);
  const sideRatios = sp.map((l, i) => sq[i] / l);
  const k = similarity(P, Q);
  const similar = k !== null;
  const fr = similar ? toFraction(k, 100) : null;
  const ratio: [number, number] | null = fr && fr.exact ? [fr.d, fr.n] : null;
  useReportState(onState, { sx, sy, link, similar, ratio, sideRatios: sideRatios.map((r) => Math.round(r * 1000) / 1000) });

  const fixedShape = isLocked(p.lock, "shape");
  const fixedScale = isLocked(p.lock, "scale");
  const names = NAMES.slice(0, n);
  const center = (R: Vec2[]): Vec2 => [R.reduce((s, q) => s + q[0], 0) / R.length, R.reduce((s, q) => s + q[1], 0) / R.length];
  const cP = center(P), cQ = center(Q);
  const placeOf = (q: Vec2, c: Vec2) => (q[1] >= c[1] ? (q[0] >= c[0] ? "ne" : "nw") : q[0] >= c[0] ? "se" : "sw");
  const sameAngles = ap.every((a, i) => Math.abs(a - aq[i]) < 1e-4);
  const sameRatios = sideRatios.every((r) => Math.abs(r - sideRatios[0]) < 1e-6);

  const turned = similar && !(sameRatios && sameAngles); // 이름 붙인 순서로는 아니지만 돌리면 닮음
  const setBoth = (v: number) => {
    setSx(v);
    setSy(v);
  };

  return (
    <WidgetFrame
      hint={fixedShape ? "배율을 바꿔 보세요" : "배율을 바꾸고, 왼쪽 도형의 꼭짓점도 끌어 보세요"}
      readout={
        <>
          <Readout tone={similar ? "good" : "bad"} emphasis>
            {!similar ? "닮음이 아니에요" : turned ? "돌리거나 뒤집어 대응시키면 닮음이에요" : k === 1 ? "합동이에요 (닮음비 1 : 1)" : `닮음이에요${ratio ? ` · 닮음비 ${ratio[0]} : ${ratio[1]}` : ""}`}
          </Readout>
          {!turned && (
            <>
              <Readout label="대응변의 길이의 비" tone={sameRatios ? "good" : "bad"}>
                {sameRatios ? "모두 같아요" : "서로 달라요"}
              </Readout>
              <Readout label="대응각의 크기" tone={sameAngles ? "good" : "bad"}>
                {sameAngles ? "모두 같아요" : "달라졌어요"}
              </Readout>
            </>
          )}
        </>
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          {!fixedScale && (
            <div className="flex flex-wrap gap-x-6 gap-y-1">
              {link ? (
                <Slider label="가로·세로 배율" value={sx} onChange={setBoth} min={0.5} max={2} step={0.25} unit="배" tone="geometry" />
              ) : (
                <>
                  <Slider label="가로 배율" value={sx} onChange={setSx} min={0.5} max={2} step={0.25} unit="배" tone="geometry" />
                  <Slider label="세로 배율" value={sy} onChange={setSy} min={0.5} max={2} step={0.25} unit="배" tone="algebra" />
                </>
              )}
            </div>
          )}
          {!fixedScale && !isLocked(p.lock, "link") && (
            <Toggle
              label="가로와 세로를 같은 배율로"
              checked={link}
              onChange={(v) => {
                setLink(v);
                if (v) setSy(sx);
              }}
              tone="geometry"
            />
          )}
        </div>
      }
      footer={
        <div className="flex flex-col gap-1.5">
          <p>
            <span className="text-ink-faint">변의 길이(바뀐 것 ÷ 원래) </span>
            {names.map((nm, i) => {
              const nx = names[(i + 1) % n];
              return (
                <span key={nm} className="mr-3 inline-block whitespace-nowrap" style={{ fontVariantNumeric: "tabular-nums" }}>
                  {nm}′{nx}′ ÷ {nm}
                  {nx} = {fmtNum(sq[i])} ÷ {fmtNum(sp[i])} = <b className={sameRatios ? "text-good" : "text-ink"}>{fmtNum(sideRatios[i])}</b>
                </span>
              );
            })}
          </p>
          <p>
            <span className="text-ink-faint">각의 크기 </span>
            {names.map((nm, i) => (
              <span key={nm} className="mr-3 inline-block whitespace-nowrap" style={{ fontVariantNumeric: "tabular-nums" }}>
                ∠{nm} {Math.round(ap[i])}° → ∠{nm}′ <b className={Math.abs(ap[i] - aq[i]) < 1e-4 ? "text-good" : "text-bad"}>{Math.round(aq[i])}°</b>
              </span>
            ))}
          </p>
        </div>
      }
    >
      <Stage xMin={0} xMax={15.5} yMin={0} yMax={8.2} grid={{ step: 1 }} maxHeight={400} label={`원래 도형과 가로 ${fmtNum(sx)}배, 세로 ${fmtNum(sy)}배 한 도형. ${similar ? "닮음" : "닮음이 아님"}`}>
        <Polygon points={P} tone="ink" weight={2.5} fillOpacity={0.07} />
        <Polygon points={Q} tone={similar ? "good" : "geometry"} weight={2.5} fillOpacity={0.14} />
        {P.map((q, i) => (
          <Label key={i} x={q[0]} y={q[1]} place={placeOf(q, cP)} weight="bold" gap={fixedShape ? 6 : 10}>
            {names[i]}
          </Label>
        ))}
        {Q.map((q, i) => (
          <Label key={i} x={q[0]} y={q[1]} place={placeOf(q, cQ)} weight="bold" tone={similar ? "good" : "geometry"} gap={6}>
            {`${names[i]}′`}
          </Label>
        ))}
        {!fixedShape &&
          P.map((q, i) => (
            <DragPoint
              key={i}
              x={q[0]}
              y={q[1]}
              label={`꼭짓점 ${names[i]}`}
              snap={0.5}
              constrain={inBox(0.5, 4.5, 0.5, 4)}
              tone="ink"
              radius={6}
              onChange={(v) => setP((old) => (old.some((o, j) => j !== i && dist(o, v) < 1e-9) ? old : old.map((o, j) => (j === i ? v : o))))}
            />
          ))}
      </Stage>
    </WidgetFrame>
  );
}
