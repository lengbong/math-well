"use client";
/**
 * 돌려 만드는 입체: 직사각형·직각삼각형·반원 모양 종이를 한 변(지름)을 축으로 돌리면
 * 원기둥·원뿔·구가 된다. 돌린 만큼 지나간 자리가 면으로 남아, 한 바퀴를 다 돌면 입체가 완성된다.
 * 다 만든 입체에서 꼭짓점·모선·높이·밑면·반지름·구의 중심을 표시해 본다.
 *
 * 화면: z축(돌리는 축)이 위, 평행 투영(위에서 비스듬히). 모양 종이는 처음에 화면과 나란한 면(xz 평면)에 있다.
 */
import { useEffect, useRef, useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  KitButton,
  Readout,
  Segmented,
  Slider,
  Stage,
  Toggle,
  WidgetFrame,
  clamp,
  fmtNum,
  isLocked,
  tone,
  useReducedMotion,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "돌려 만드는 입체",
  description: "직사각형·직각삼각형·반원 종이를 한 바퀴 돌려 원기둥·원뿔·구를 만들고, 모선과 높이를 비교해요.",
  strand: "geometry",
  lab: true,
};

type Mode = "cylinder" | "cone" | "sphere";

export interface ConeSphereSpinnerParams {
  mode?: Mode;
  /** 고를 수 있는 모양(둘 이상이면 고르기 버튼). 기본 [mode] */
  modes?: Mode[];
  /** 반지름(cm). 기본 3 */
  radius?: number;
  /** 높이(cm, 구는 쓰지 않음). 기본 4 */
  height?: number;
  minRadius?: number;
  maxRadius?: number;
  maxHeight?: number;
  /** 처음 돌린 각(도). 기본 0 */
  angle?: number;
  /** 이름 표시 처음 켜기. 기본 true */
  names?: boolean;
  /** 원뿔: 종이의 빗변이 지나간 자리에 30°마다 모선을 선으로 남긴다. 기본 false */
  generators?: boolean;
  /** 잠금: "radius", "height", "angle", "mode" */
  lock?: boolean | string[];
}

export interface ConeSphereSpinnerState {
  mode: Mode;
  /** 돌린 각(도) 0..360 */
  angle: number;
  /** 한 바퀴 다 돌렸는지 */
  complete: boolean;
  radius: number;
  height: number;
  /** 원뿔의 모선 길이(cm, 아니면 null) */
  slant: number | null;
}

type V3 = [number, number, number];
const NAMES: Record<Mode, { solid: string; paper: string }> = {
  cylinder: { solid: "원기둥", paper: "직사각형" },
  cone: { solid: "원뿔", paper: "직각삼각형" },
  sphere: { solid: "구", paper: "반원" },
};

function projector(elev: number) {
  const ce = Math.cos(elev), se = Math.sin(elev);
  return (p: V3): V3 => [p[0], p[2] * ce + p[1] * se, p[1] * ce - p[2] * se];
}

export default function ConeSphereSpinner({ params, onState }: WidgetProps<ConeSphereSpinnerParams, ConeSphereSpinnerState>) {
  const p = withDefaults(params as Record<string, unknown> | undefined, {
    mode: "cone" as string,
    modes: undefined as Mode[] | undefined,
    radius: 3,
    height: 4,
    minRadius: 1,
    maxRadius: 4,
    maxHeight: 6,
    angle: 0,
    names: true,
    generators: false,
    lock: false as boolean | string[],
  });
  const ok = (m: unknown): m is Mode => m === "cylinder" || m === "cone" || m === "sphere";
  const modeList = (p.modes ?? [p.mode as Mode]).filter(ok);
  const [mode, setModeRaw] = useState<Mode>(ok(p.mode) ? p.mode : "cone");
  const [r, setR] = useState(clamp(p.radius, p.minRadius, p.maxRadius));
  const [h, setH] = useState(clamp(p.height, 1, p.maxHeight));
  const [ang, setAng] = useState(clamp(p.angle, 0, 360));
  const [names, setNames] = useState(p.names);
  const reduced = useReducedMotion();
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const H = mode === "sphere" ? 2 * r : h;
  const slant = mode === "cone" ? Math.hypot(r, h) : null;
  const complete = ang >= 360 - 1e-9;

  useReportState(onState, {
    mode,
    angle: Math.round(ang * 100) / 100,
    complete,
    radius: r,
    height: mode === "sphere" ? 2 * r : h,
    slant: slant == null ? null : Math.round(slant * 1000) / 1000,
  });

  const stop = () => cancelAnimationFrame(raf.current);
  const spinTo = (target: number) => {
    stop();
    if (reduced) return setAng(target);
    const from = ang;
    const t0 = performance.now();
    const dur = 2200 * (Math.abs(target - from) / 360) + 1;
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / dur);
      setAng(k >= 1 ? target : from + (target - from) * (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2));
      if (k < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  const setMode = (m: Mode) => {
    stop();
    setModeRaw(m);
    setAng(0);
  };
  const L = (k: string) => isLocked(p.lock, k);
  const slantText = slant == null ? "" : Math.abs(slant - Math.round(slant)) < 1e-9 ? `${Math.round(slant)} cm` : `약 ${fmtNum(slant, { digits: 1 })} cm`;
  const xr = r + 2.2;

  return (
    <WidgetFrame
      hint={`${NAMES[mode].paper} 종이를 축에 붙여 돌려 보세요`}
      readout={
        <>
          <Readout tone={complete ? "good" : "soft"} emphasis={complete}>
            {complete ? `${NAMES[mode].solid}${mode === "sphere" ? "가" : "이"} 되었어요` : `${Math.round(ang)}° 돌렸어요`}
          </Readout>
          {mode === "sphere" ? (
            <>
              <Readout label="반지름">{fmtNum(r)} cm</Readout>
              <Readout label="지름">{fmtNum(2 * r)} cm</Readout>
            </>
          ) : (
            <>
              <Readout label="밑면의 반지름">{fmtNum(r)} cm</Readout>
              <Readout label="높이">{fmtNum(h)} cm</Readout>
              {mode === "cone" && (
                <Readout label="모선의 길이" tone="gold">
                  {slantText}
                </Readout>
              )}
            </>
          )}
        </>
      }
      controls={
        <>
          {modeList.length > 1 && !L("mode") && (
            <Segmented label="종이 모양" value={mode} onChange={setMode} tone="geometry" options={modeList.map((m) => ({ value: m, label: NAMES[m].paper }))} />
          )}
          {!L("angle") && (
            <div className="flex w-full flex-wrap items-end gap-3">
              <Slider label="돌리기" value={ang} onChange={(v) => (stop(), setAng(v))} min={0} max={360} step={5} unit="°" tone="gold" />
              <KitButton onClick={() => spinTo(complete ? 0 : 360)}>{complete ? "처음으로" : "한 바퀴 돌리기"}</KitButton>
            </div>
          )}
          {(!L("radius") || (!L("height") && mode !== "sphere")) && (
            <div className="grid w-full gap-x-6 sm:grid-cols-2">
              {!L("radius") && <Slider label="반지름" value={r} onChange={setR} min={p.minRadius} max={p.maxRadius} step={1} unit="cm" tone="function" />}
              {!L("height") && mode !== "sphere" && <Slider label="높이" value={h} onChange={setH} min={1} max={p.maxHeight} step={1} unit="cm" tone="geometry" />}
            </div>
          )}
          <Toggle label="이름 보기" checked={names} onChange={setNames} tone="brand" />
        </>
      }
    >
      <Stage xMin={-xr} xMax={xr} yMin={-r * 0.45 - 0.9} yMax={H * 0.95 + r * 0.45 + 0.9} maxHeight={360} padding={6} label={`${NAMES[mode].paper}을 ${Math.round(ang)}도 돌린 모양`}>
        <Drawing mode={mode} r={r} h={H} ang={ang} names={names} generators={p.generators && mode === "cone"} />
      </Stage>
    </WidgetFrame>
  );
}

/** 모양 종이의 테두리(ρ = 축에서 거리, z = 높이) */
function profile(mode: Mode, r: number, h: number): [number, number][] {
  if (mode === "cylinder") return [[0, 0], [r, 0], [r, h], [0, h]];
  if (mode === "cone") return [[0, 0], [r, 0], [0, h]];
  const n = 16;
  return Array.from({ length: n + 1 }, (_, k) => {
    const u = (Math.PI * k) / n; // 아래(0)에서 위(π)로
    return [r * Math.sin(u), r - r * Math.cos(u)] as [number, number];
  });
}

function Drawing({ mode, r, h, ang, names, generators }: { mode: Mode; r: number; h: number; ang: number; names: boolean; generators: boolean }) {
  const s = useStage();
  const elev = (18 * Math.PI) / 180;
  const proj = projector(elev);
  const at = (rho: number, z: number, phi: number): V3 => [rho * Math.cos(phi), rho * Math.sin(phi), z];
  const prof = profile(mode, r, h);
  // 지나간 자리(면): 바깥 테두리 선분만 돌린다(축 위 선분은 넓이가 없다)
  const segs: [[number, number], [number, number]][] = [];
  for (let i = 0; i < prof.length - (mode === "sphere" ? 1 : 0); i++) {
    const a = prof[i], b = prof[(i + 1) % prof.length];
    if (a[0] === 0 && b[0] === 0) continue;
    segs.push([a, b]);
  }
  const phiEnd = (ang * Math.PI) / 180;
  const nA = Math.max(1, Math.ceil(ang / 7.5));
  type Q = { pp: V3[]; depth: number; shade: number; kind: "surf" | "paper" | "gen" };
  const quads: Q[] = [];
  for (let k = 0; k < nA; k++) {
    const f0 = (phiEnd * k) / nA, f1 = (phiEnd * (k + 1)) / nA;
    for (const [a, b] of segs) {
      const pts = [at(a[0], a[1], f0), at(b[0], b[1], f0), at(b[0], b[1], f1), at(a[0], a[1], f1)].map(proj);
      // 밝기: 바깥 법선 방향(대략 가운데 각)이 화면 쪽(−y)일수록 밝게
      const fm = (f0 + f1) / 2;
      const flat = a[1] === b[1]; // 밑면·윗면
      const shade = flat ? (a[1] > 0 ? 0.9 : 0.35) : 0.55 - 0.4 * Math.sin(fm) + 0.15 * Math.cos(fm);
      quads.push({ pp: pts, depth: pts.reduce((x, v) => x + v[2], 0) / 4, shade, kind: "surf" });
    }
  }
  // 모양 종이(지금 각도)
  const paperPts = prof.map(([rho, z]) => proj(at(rho, z, phiEnd)));
  quads.push({ pp: paperPts, depth: paperPts.reduce((x, v) => x + v[2], 0) / paperPts.length, shade: 1, kind: "paper" });
  // 지나간 자리의 모선(30°마다). 옆면 조각보다 조금 앞에 그려 면에 묻히지 않게 한다
  if (generators) {
    for (let deg = 0; deg <= Math.min(ang, 330) + 1e-9; deg += 30) {
      const f = (deg * Math.PI) / 180;
      const pp = [proj(at(r, 0, f)), proj(at(0, h, f))];
      quads.push({ pp, depth: (pp[0][2] + pp[1][2]) / 2 - 0.35, shade: 1, kind: "gen" });
    }
  }
  quads.sort((u, v) => v.depth - u.depth);

  const path = (pp: V3[], close = true) => pp.map((v, i) => `${i ? "L" : "M"}${s.sx(v[0])} ${s.sy(v[1])}`).join("") + (close ? "Z" : "");
  const gold = tone("gold"), bad = tone("bad");
  const P = (rho: number, z: number, phi = phiEnd) => proj(at(rho, z, phi));
  const top = mode === "sphere" ? 2 * r : h;
  const axisTop = P(0, top + 0.7), axisBot = P(0, -0.6);
  const complete = ang >= 360 - 1e-9;

  const label = (v: V3, text: string, dx = 8, dy = 4, anchor: "start" | "end" | "middle" = "start", cls = "fill-ink") => (
    <text x={s.sx(v[0]) + dx} y={s.sy(v[1]) + dy} textAnchor={anchor} fontSize={12} fontWeight={600} className={`${cls} stroke-surface`} strokeWidth={3} paintOrder="stroke" pointerEvents="none">
      {text}
    </text>
  );
  // 이름표 자리: 종이가 돈 방향과 상관없이 늘 같은 자리(앞쪽 φ = 0)를 쓴다
  const F = 0;

  return (
    <g>
      {/* 돌리는 축 */}
      <line x1={s.sx(axisBot[0])} y1={s.sy(axisBot[1])} x2={s.sx(axisTop[0])} y2={s.sy(axisTop[1])} className="stroke-ink-soft" strokeWidth={1.5} strokeDasharray="6 4" />
      {quads.map((q, i) =>
        q.kind === "gen" ? (
          <path key={i} d={path(q.pp, false)} className={`fill-none ${gold.stroke}`} strokeWidth={2} strokeLinecap="round" />
        ) : q.kind === "paper" ? (
          <path key={i} d={path(q.pp)} className={`${gold.fill} ${gold.stroke}`} fillOpacity={complete ? 0.25 : 0.55} strokeWidth={2} strokeLinejoin="round" />
        ) : (
          <path
            key={i}
            d={path(q.pp)}
            style={{ fill: `color-mix(in oklab, var(--color-strand-geometry) ${Math.round(18 + 42 * clamp(q.shade, 0, 1))}%, var(--color-surface))` }}
            className="stroke-strand-geometry"
            strokeOpacity={0.25}
            strokeWidth={0.6}
            fillOpacity={complete ? 0.9 : 0.75}
          />
        ),
      )}
      {/* 이름 */}
      {names && complete && mode === "cone" && (
        <g pointerEvents="none">
          <line x1={s.sx(P(0, h, F)[0])} y1={s.sy(P(0, h, F)[1])} x2={s.sx(P(0, 0, F)[0])} y2={s.sy(P(0, 0, F)[1])} className={bad.stroke} strokeWidth={2} strokeDasharray="5 3" />
          <line x1={s.sx(P(0, 0, F)[0])} y1={s.sy(P(0, 0, F)[1])} x2={s.sx(P(r, 0, F)[0])} y2={s.sy(P(r, 0, F)[1])} className="stroke-strand-function" strokeWidth={2} />
          <line x1={s.sx(P(r, 0, F)[0])} y1={s.sy(P(r, 0, F)[1])} x2={s.sx(P(0, h, F)[0])} y2={s.sy(P(0, h, F)[1])} className={gold.stroke} strokeWidth={3} />
          <circle cx={s.sx(P(0, h, F)[0])} cy={s.sy(P(0, h, F)[1])} r={4} className="fill-ink" />
          {label(P(0, h, F), "원뿔의 꼭짓점", 8, -6)}
          {label(P(0, h / 2, F), "높이", -6, 4, "end", "fill-bad")}
          {label(P(r / 2, h / 2, F), "모선", 10, 0, "start", "fill-gold")}
          {label(P(r / 2, 0, F), "반지름", 0, 16, "middle", "fill-strand-function")}
          {label(P(-r * 0.75, 0, F), "밑면", 0, -2, "middle", "fill-ink-soft")}
        </g>
      )}
      {names && complete && mode === "cylinder" && (
        <g pointerEvents="none">
          <line x1={s.sx(P(r, 0, F)[0])} y1={s.sy(P(r, 0, F)[1])} x2={s.sx(P(r, h, F)[0])} y2={s.sy(P(r, h, F)[1])} className={bad.stroke} strokeWidth={2.5} />
          <line x1={s.sx(P(0, h, F)[0])} y1={s.sy(P(0, h, F)[1])} x2={s.sx(P(r, h, F)[0])} y2={s.sy(P(r, h, F)[1])} className="stroke-strand-function" strokeWidth={2} />
          {label(P(r, h / 2, F), "높이", 8, 4, "start", "fill-bad")}
          {label(P(r / 2, h, F), "반지름", 0, -8, "middle", "fill-strand-function")}
          {label(P(-r * 0.6, h, F), "밑면", 0, 4, "middle", "fill-ink-soft")}
          {label(P(-r * 0.75, h / 2, F), "옆면", 0, 4, "middle", "fill-ink-soft")}
        </g>
      )}
      {names && complete && mode === "sphere" && (
        <g pointerEvents="none">
          <line x1={s.sx(P(0, r, F)[0])} y1={s.sy(P(0, r, F)[1])} x2={s.sx(P(r, r, F)[0])} y2={s.sy(P(r, r, F)[1])} className="stroke-strand-function" strokeWidth={2.5} />
          <circle cx={s.sx(P(0, r, F)[0])} cy={s.sy(P(0, r, F)[1])} r={4} className="fill-ink" />
          {label(P(0, r, F), "구의 중심", -8, 18, "end")}
          {label(P(r / 2, r, F), "구의 반지름", 0, -8, "middle", "fill-strand-function")}
        </g>
      )}
    </g>
  );
}
