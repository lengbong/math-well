"use client";
/**
 * 뿔에 물 붓기(중1 뿔의 부피): 밑면과 높이가 같은 원뿔(사각뿔)에 물을 가득 담아 원기둥(사각기둥)에 부으면
 * 세 번 만에 가득 찬다 → 뿔의 부피는 기둥의 1/3.
 * 원뿔의 높이를 바꾸면 한 번 부을 때 오르는 물 높이도 바뀐다(원뿔 높이의 1/3).
 *
 * params
 * - shape: "cone" | "pyramid" (기본 "cone"), shapes: 고를 수 있는 것(기본 둘 다)
 * - coneHeight: 뿔의 높이 cm (2~18, 2의 배수, 기본 6). 기둥은 밑면이 같고 높이 6 cm로 고정
 * - lockHeight: 뿔 높이 고정(기본 false)
 * - showFormula: 부피 식을 값 표시줄에 보일지(기본 false)
 *
 * onState: { shape, coneHeight, prismHeight, pours, level, full, overflow, pouring }
 *   level = 기둥 물 높이(cm), full = 넘치지 않고 정확히 가득, overflow = 넘친 적 있음
 */
import { useRef, useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  KitButton,
  Readout,
  Segmented,
  Slider,
  Stage,
  Tex,
  WidgetFrame,
  clamp,
  fmtNum,
  texFrac,
  useAnimation,
  useReportState,
  useStage,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";
import { ConvexMesh, circlePts, prismMesh, pyramidMesh, toCam, type View3 } from "@/widgets/PolyhedronTurntable";

export const meta: WidgetMeta = {
  title: "뿔에 물 붓기",
  description: "밑면과 높이가 같은 뿔에 물을 담아 기둥에 부어 보며 뿔의 부피가 기둥의 몇 분의 몇인지 알아봐요.",
  strand: "geometry",
  lab: true,
};

type Shape = "cone" | "pyramid";
type Params = { shape?: Shape; shapes?: Shape[]; coneHeight?: number; lockHeight?: boolean; showFormula?: boolean };

export interface ConeWaterState {
  shape: Shape;
  coneHeight: number;
  prismHeight: number;
  pours: number;
  level: number;
  full: boolean;
  overflow: boolean;
  pouring: boolean;
}

const R = 3; // 밑면 반지름(사각형이면 한 변의 절반) cm
const H = 6; // 기둥 높이 cm
const POUR_TIME = 1.6;
const VIEW: View3 = { yaw: 0, pitch: 16 };

export default function ConeWaterPour({ params, onState }: WidgetProps<Params, ConeWaterState>) {
  const p = withDefaults(params, { shape: "cone" as string, shapes: ["cone", "pyramid"] as string[], coneHeight: 6, lockHeight: false, showFormula: false });
  const shapes = (p.shapes as Shape[]).filter((s) => s === "cone" || s === "pyramid");
  const [shape, setShape] = useState<Shape>(p.shape === "pyramid" ? "pyramid" : "cone");
  const [hc, setHc] = useState(clamp(Math.round(p.coneHeight / 2) * 2, 2, 18));
  const [pours, setPours] = useState(0);
  const [level, setLevel] = useState(0); // 붓기 전 물 높이
  const [overflow, setOverflow] = useState(false);
  const [phase, setPhase] = useState(0); // 붓는 중 0~1

  const rise = hc / 3; // 한 번 부을 때 오르는 높이
  // useAnimation은 끝난 뒤에도 한두 프레임 더 onFrame을 부를 수 있어서, 붓기 한 번은 한 번만 마무리한다
  const finished = useRef(true);
  const anim = useAnimation({
    duration: POUR_TIME,
    onFrame: (_dt, t) => {
      if (finished.current) return;
      const f = Math.min(1, t / POUR_TIME);
      setPhase(f);
      if (f >= 1) {
        finished.current = true;
        setPhase(0);
        setPours((n) => n + 1);
        setLevel((L) => {
          const nl = L + rise;
          if (nl > H + 1e-9) setOverflow(true);
          return Math.min(H, nl);
        });
      }
    },
  });
  const pouring = anim.playing && phase > 0 && phase < 1;
  const curLevel = Math.min(H, level + rise * phase);
  const spilling = level + rise * phase > H + 1e-9;
  const full = Math.abs(level - H) < 1e-9 && !overflow && !pouring;

  useReportState(onState, { shape, coneHeight: hc, prismHeight: H, pours, level, full, overflow, pouring });

  const pour = () => {
    if (anim.playing) return;
    finished.current = false;
    anim.reset();
    anim.play();
  };
  const empty = () => {
    finished.current = true;
    anim.reset();
    setPhase(0);
    setPours(0);
    setLevel(0);
    setOverflow(false);
  };
  const changeShape = (s: Shape) => {
    setShape(s);
    empty();
  };
  const changeHc = (v: number) => {
    setHc(v);
    empty();
  };

  // 그림: cm 단위 → 화면 맞춤
  const maxH = Math.max(H, hc);
  const scale = Math.min(9.2 / (4 * R + 4.5), 6.4 / (maxH * Math.cos(VIEW.pitch * (Math.PI / 180)) + 2 * R * 0.3));
  const base = shape === "cone" ? circlePts(R, 48) : ([[R, R], [-R, R], [-R, -R], [R, -R]] as Vec2[]);
  const smooth = shape === "cone";
  const cx = -(R + 1.4), px = R + 1.4; // 뿔, 기둥의 가운데 x(cm)
  const shift = (pts: Vec2[], dx: number) => pts.map(([x, z]) => [x + dx, z] as Vec2);
  const y0 = -maxH / 2;
  const coneRemain = 1 - phase; // 뿔에 남은 물의 비율
  const waterH = hc * Math.cbrt(coneRemain); // 꼭짓점에서 잰 물 높이
  const waterBase = shift(base.map(([x, z]) => [(x * waterH) / hc, (z * waterH) / hc] as Vec2), cx);

  const cone = pyramidMesh(shift(base, cx), y0 + hc, [cx, y0, 0]);
  const coneWater = waterH > 0.02 ? pyramidMesh(waterBase, y0 + waterH, [cx, y0, 0]) : null;
  const tank = prismMesh(shift(base, px), y0, y0 + H);
  const tankWater = curLevel > 0.02 ? prismMesh(shift(base, px), y0, y0 + curLevel) : null;
  const sideSmooth = (fi: number) => (smooth && fi >= 1 ? "side" : null);
  const tankSmooth = (fi: number) => (smooth && fi >= 2 ? "side" : null);

  const frac = level / H;
  const shapeName = shape === "cone" ? "원뿔" : "사각뿔";
  const prismName = shape === "cone" ? "원기둥" : "사각기둥";
  const status = overflow
    ? `물이 넘쳤어요! ${shapeName} 한 번에 ${fmtNum(rise)} cm씩 올라가요.`
    : full
      ? `${pours}번 부어서 ${prismName}이 꼭 맞게 가득 찼어요.`
      : pouring
        ? "붓는 중이에요…"
        : pours === 0
        ? `${shapeName}에 물을 가득 담았어요. ${prismName}에 부어 보세요.`
        : `지금 ${prismName}의 ${texFracText(frac)}만큼 찼어요.`;

  return (
    <WidgetFrame
      hint={`${shapeName}과 ${prismName}은 밑면이 똑같아요`}
      readout={
        <>
          <Readout label="부은 횟수" tone="brand" emphasis>
            {pours}번
          </Readout>
          <Readout label={`${prismName}의 물 높이`}>
            {fmtNum(curLevel)} cm / {H} cm
          </Readout>
          <Readout label="찬 정도" tone="geometry">
            <Tex>{texFrac(frac, { maxDen: 9 })}</Tex>
          </Readout>
          {p.showFormula && (
            <Readout label={`${shapeName}의 부피`}>
              <Tex>{`\\tfrac{1}{3}\\times(\\text{밑넓이})\\times ${hc}`}</Tex>
            </Readout>
          )}
        </>
      }
      controls={
        <>
          <KitButton variant="primary" tone="brand" onClick={pour} disabled={anim.playing}>
            {pouring ? "붓는 중…" : `${shapeName} 물 붓기`}
          </KitButton>
          <KitButton onClick={empty}>{prismName} 비우기</KitButton>
          {shapes.length > 1 && (
            <Segmented
              label="모양"
              value={shape}
              onChange={changeShape}
              tone="geometry"
              options={[
                { value: "cone", label: "원뿔 · 원기둥" },
                { value: "pyramid", label: "사각뿔 · 사각기둥" },
              ]}
            />
          )}
          {!p.lockHeight && (
            <Slider label={`${shapeName}의 높이`} value={hc} onChange={changeHc} min={2} max={18} step={2} unit="cm" tone="geometry" />
          )}
        </>
      }
      footer={
        <p className={overflow ? "text-bad" : "text-ink"} aria-live="polite">
          {status}
        </p>
      }
    >
      <Stage xMin={-5} xMax={5} yMin={-3.6} yMax={3.6} maxHeight={340} label={`${shapeName}과 ${prismName}에 담긴 물`}>
        {/* 뿔(꼭짓점이 아래) */}
        {coneWater && <ConvexMesh {...coneWater} view={VIEW} scale={scale} faceColor={() => "--color-brand"} smooth={sideSmooth} hidden="none" edgeWeight={0.8} strength={1.5} />}
        <ConvexMesh {...cone} view={VIEW} scale={scale} glass smooth={sideSmooth} hidden="dashed" edgeWeight={1.5} />
        {/* 기둥 */}
        {tankWater && <ConvexMesh {...tankWater} view={VIEW} scale={scale} faceColor={() => "--color-brand"} smooth={tankSmooth} hidden="none" edgeWeight={0.8} strength={1.5} />}
        <ConvexMesh {...tank} view={VIEW} scale={scale} glass smooth={tankSmooth} hidden="dashed" edgeWeight={1.5} />
        <Thirds x={px + R} y0={y0} scale={scale} />
        {pouring && <Stream from={[cx + R * 0.6, y0 + hc]} to={[px - R * 0.4, y0 + curLevel]} scale={scale} spilling={spilling} />}
      </Stage>
    </WidgetFrame>
  );
}

const texFracText = (v: number) => {
  const t = texFrac(v, { maxDen: 9 });
  const m = /\\frac\{(\d+)\}\{(\d+)\}/.exec(t);
  return m ? `${m[2]}분의 ${m[1]}` : t;
};

/** 기둥 오른쪽에 1/3, 2/3, 가득 눈금 */
function Thirds({ x, y0, scale }: { x: number; y0: number; scale: number }) {
  const s = useStage();
  const ticks = [1, 2, 3];
  return (
    <g pointerEvents="none">
      {ticks.map((k) => {
        const c = toCam([x, y0 + (H * k) / 3, 0], VIEW);
        const [px, py] = s.toSvg([c[0] * scale, c[1] * scale]);
        return (
          <g key={k}>
            <line x1={px} y1={py} x2={px + 10} y2={py} className="stroke-ink-soft" strokeWidth={1.5} />
            <text x={px + 14} y={py + 4} fontSize={12} className="fill-ink-soft">
              {k === 3 ? "가득" : `${k}/3`}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function Stream({ from, to, scale, spilling }: { from: Vec2; to: Vec2; scale: number; spilling: boolean }) {
  const s = useStage();
  const a = toCam([from[0], from[1], 0], VIEW);
  const b = toCam([to[0], to[1], 0], VIEW);
  const [x1, y1] = s.toSvg([a[0] * scale, a[1] * scale]);
  const [x2, y2] = s.toSvg([b[0] * scale, b[1] * scale]);
  const top = Math.min(y1, y2) - 40;
  return (
    <g pointerEvents="none">
      <path d={`M${x1} ${y1} Q${(x1 + x2) / 2} ${top} ${x2} ${y2}`} className="fill-none stroke-brand" strokeWidth={5} strokeLinecap="round" opacity={0.75} />
      {spilling && (
        <text x={x2} y={y2 - 12} textAnchor="middle" fontSize={13} fontWeight={600} className="fill-bad stroke-surface" strokeWidth={3.5} paintOrder="stroke">
          넘쳐요!
        </text>
      )}
    </g>
  );
}
