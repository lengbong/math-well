/**
 * 중1 다각형의 내각과 외각 — 삼각형의 외각 문제의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * A는 위, B는 왼쪽 아래, C는 오른쪽 아래. 각 A, B(도)의 실제 크기로 그리고, ext 꼭짓점에서 변 BC를 늘여(점선) 외각을 보인다.
 * - ask "ext": 각 A, 각 B를 적고 C의 외각에 물음표. - ask "C": 각 A와 B의 외각을 적고 각 C에 물음표.
 * 풀이에서 거치는 각(외각과 이웃한 내각)은 표시하지 않는다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Line, MathLabel, alpha, arcPath, polar, pts, type Pt } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "변 BC를 늘여 한 외각을 나타낸 삼각형 ABC. 주어진 두 각과 묻는 각이 표시된 그림",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 232],
};

interface Params {
  /** 각 A, 각 B의 크기(도). 그림을 그리는 데 쓴다 */
  A?: number;
  B?: number;
  /** 묻는 것: C의 외각 또는 각 C */
  ask?: "ext" | "C";
}

const RAD = Math.PI / 180;
const FLOOR = 190;
const EXT = 78; // 변을 늘인 길이
const GIVEN = C.geometry; // 주어진 각
const ASK = C.brand; // 묻는 각
const okAngle = (v: unknown, fallback: number) => (typeof v === "number" && Number.isFinite(v) && v >= 20 && v <= 100 ? v : fallback);

/** 각 표시: 꼭짓점 v, 시작·끝 방향(도, 반시계 +) */
function Wedge({ v, from, to, r, text }: { v: Pt; from: number; to: number; r: number; text: string }) {
  const color = text === "?" ? ASK : GIVEN;
  const at = polar(v, r + 20, ((from + to) / 2) * RAD);
  return (
    <g>
      <path d={arcPath(v, r, from * RAD, to * RAD, true)} style={{ fill: alpha(color, 0.2), stroke: color, strokeWidth: 2 }} />
      <MathLabel tex={text === "?" ? "?" : `${text}^\\circ`} x={at[0]} y={at[1]} size={text === "?" ? 24 : 19} valign="middle" color={text === "?" ? color : C.ink} />
    </g>
  );
}

export default function M1FigTriangleExterior({ params }: AnimProps<Params>) {
  let a = okAngle(params?.A, 45);
  let b = okAngle(params?.B, 70);
  if (a + b > 160) [a, b] = [45, 70];
  const c = 180 - a - b;
  const askExt = params?.ask !== "C"; // 외각은 askExt면 C에서, 아니면 B에서
  // BC = 1일 때의 높이로 크기를 정한다
  const h1 = (Math.sin(b * RAD) * Math.sin(c * RAD)) / Math.sin(a * RAD);
  const base = Math.min(212, 146 / h1);
  const x0 = 180 - (base + EXT) / 2 + (askExt ? 0 : EXT);
  const B: Pt = [x0, FLOOR];
  const PC: Pt = [x0 + base, FLOOR];
  const A: Pt = [x0 + (base * h1) / Math.tan(b * RAD), FLOOR - base * h1];
  const v = askExt ? PC : B;
  const end: Pt = [v[0] + (askExt ? EXT : -EXT), FLOOR];
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <Wedge v={A} from={180 + b} to={360 - c} r={27} text={String(a)} />
      {askExt ? (
        <>
          <Wedge v={B} from={0} to={b} r={24} text={String(b)} />
          <Wedge v={PC} from={0} to={180 - c} r={26} text="?" />
        </>
      ) : (
        <>
          <Wedge v={B} from={b} to={180} r={26} text={String(180 - b)} />
          <Wedge v={PC} from={180 - c} to={180} r={28} text="?" />
        </>
      )}
      <Line from={v} to={end} color={C.inkSoft} width={2.2} dashed />
      <polygon points={pts([A, B, PC])} fill="none" style={{ stroke: C.ink, strokeWidth: 2.5 }} />
      {[A, B, PC].map((p, i) => (
        <Dot key={i} at={p} r={4.5} />
      ))}
      <MathLabel tex="A" x={A[0]} y={A[1] - 18} size={21} valign="middle" />
      <MathLabel tex="B" x={B[0]} y={FLOOR + 20} size={21} valign="middle" />
      <MathLabel tex="C" x={PC[0]} y={FLOOR + 20} size={21} valign="middle" />
    </g>
  );
}
