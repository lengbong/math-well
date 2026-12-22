/**
 * 초6 원주 · 원의 넓이 — 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 원을 하나 또는 여럿 **실제 크기 비율로** 놓고, 주어진 지름 · 반지름은 초록 선, 묻는 것은 brand 색과 물음표로 표시한다.
 *   ask "edge" = 원주(둘레를 굵게), "area" = 원의 넓이(안을 칠), "corners" = 원 밖에 꼭 맞는 정사각형의 네 귀퉁이(square와 함께).
 * 지름만 주어진 문제에 반지름을, 반지름만 주어진 문제에 지름을 긋지 않는다(학생이 할 일).
 * 쓰는 문제: e6-circumference use-pi.3 · c-from-r · double-d, e6-circle-area use-formula.2 · area-d8 · square-minus-circle · pizza.
 * 두 레슨의 도입 만화 마지막 컷도 같은 그림을 소품으로 쓴다(text로 글자를 키운다).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dim, Dot, Label, Line, alpha, labelWidth, mix } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "지름이나 반지름이 표시된 원",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [360, 190],
};

interface CircleSpec {
  /** 지름(여러 원의 크기는 이 수의 비대로) */
  d: number;
  /** 그어 둘 선: 지름 "d" · 반지름 "r" */
  line?: "d" | "r";
  /** 선 위에 적을 길이 */
  label?: string;
}
interface Params {
  /** 나란히 놓을 묶음. 묶음 이름은 아래에 적는다(예: ㉮, 한 판) */
  groups?: { name?: string; circles: CircleSpec[] }[];
  ask?: "edge" | "area" | "corners";
  /** 원 옆 물음(기본 "?") */
  askText?: string;
  /** 원 밖에 꼭 맞는 정사각형의 한 변에 적을 길이 */
  square?: string;
  /** 묶음 이름과 원주 옆 물음의 글자 크기(기본 20, 만화 소품에서는 크게) */
  text?: number;
}

const [W, H] = [360, 190];
const PAD = 14;
const GAP_IN = 8; // 묶음 안의 틈
const GAP_OUT = 34; // 묶음 사이

const GIVEN = C.geometry;
const ASK = C.brand;

export default function E6FigCircle({ params }: AnimProps<Params>) {
  const groups = (params?.groups ?? [{ circles: [{ d: 10, line: "d" }] }]).filter((g) => g.circles?.some((c) => c.d > 0));
  const { ask, askText = "?", square, text = 20 } = params ?? {};
  const all = groups.flatMap((g) => g.circles.filter((c) => c.d > 0));
  if (!all.length) return <g />;

  const named = groups.some((g) => g.name);
  const askSize = text * 1.2;
  const askW = ask === "edge" ? labelWidth(askText, askSize) + 12 : ask === "corners" ? 96 : 0;
  const gaps = groups.reduce((s, g, i) => s + (i ? GAP_OUT : 0) + GAP_IN * (g.circles.length - 1), 0);
  const roomH = H - 2 * PAD - (named ? text + 8 : 0) - (square ? 30 : 0);
  const k = Math.min((W - 2 * PAD - gaps - askW) / all.reduce((s, c) => s + c.d, 0), roomH / Math.max(...all.map((c) => c.d)));
  const cy = PAD + roomH / 2;
  const used = k * all.reduce((s, c) => s + c.d, 0) + gaps + askW;

  // 왼쪽부터 자리 잡기
  const cells: { c: CircleSpec; cx: number; R: number }[] = [];
  const names: { name: string; x: number }[] = [];
  let x = (W - used) / 2;
  groups.forEach((g, i) => {
    if (i) x += GAP_OUT;
    const x0 = x;
    g.circles.forEach((c, j) => {
      if (j) x += GAP_IN;
      const R = (k * c.d) / 2;
      cells.push({ c, cx: x + R, R });
      x += 2 * R;
    });
    if (g.name) names.push({ name: g.name, x: (x0 + x) / 2 });
  });
  const last = cells[cells.length - 1];

  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {square && (
        <rect
          x={last.cx - last.R}
          y={cy - last.R}
          width={2 * last.R}
          height={2 * last.R}
          style={{ fill: ask === "corners" ? alpha(ASK, 0.28) : "none", stroke: C.ink, strokeWidth: 2.5 }}
        />
      )}
      {cells.map(({ c, cx, R }, i) => {
        const asked = ask === "area" || (ask === "edge" && i === cells.length - 1);
        return (
          <g key={i}>
            <circle
              cx={cx}
              cy={cy}
              r={R}
              style={{
                fill: ask === "area" ? alpha(ASK, 0.16) : square ? C.paper : mix(C.surface, C.geometry, 0.1),
                stroke: ask === "edge" && asked ? ASK : C.ink,
                strokeWidth: ask === "edge" && asked ? 5 : 2.5,
              }}
            />
            {c.line && (
              <>
                <Line from={[c.line === "d" ? cx - R : cx, cy]} to={[cx + R, cy]} color={GIVEN} width={3.2} />
                <Dot at={[cx, cy]} r={4} ring={false} />
              </>
            )}
            {c.label && (
              <Label x={c.line === "r" ? cx + R / 2 : cx} y={cy - 15} size={20} halo={false}>
                {c.label}
              </Label>
            )}
            {ask === "area" && (
              <Label x={cx} y={cy + R * 0.5} size={26} weight="bold" color={ASK} halo={false}>
                ?
              </Label>
            )}
          </g>
        );
      })}

      {ask === "edge" && (
        <Label x={last.cx + last.R * 0.82 + 14} y={cy - last.R * 0.72} size={askSize} weight="bold" anchor="start" color={ASK}>
          {askText}
        </Label>
      )}
      {square && <Dim from={[last.cx - last.R, cy + last.R]} to={[last.cx + last.R, cy + last.R]} offset={20} label={square} size={20} color={GIVEN} />}
      {ask === "corners" && (
        <g>
          <rect x={last.cx + last.R + 26} y={cy - 13} width={26} height={26} rx={4} style={{ fill: alpha(ASK, 0.28), stroke: C.ink, strokeWidth: 1.5 }} />
          <Label x={last.cx + last.R + 62} y={cy} size={20} weight="bold" anchor="start" color={ASK}>
            넓이 ?
          </Label>
        </g>
      )}
      {names.map((n) => (
        <Label key={n.name} x={n.x} y={H - PAD - text / 2 + 2} size={text}>
          {n.name}
        </Label>
      ))}
    </g>
  );
}
