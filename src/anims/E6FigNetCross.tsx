/**
 * 초6 직육면체와 전개도 — 십자 모양 전개도의 문제 그림 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * params: { w, d, h(길이 — 가로·세로·높이), labels: { w, d, h }(변에 적을 글), ask(세로 방향 전체에 물음표, 기본 true), names(면 이름, 기본 true) }
 * 위젯(BoxNetFolder)의 십자 모양과 같다: 위에서부터 윗면, 뒷면, 아랫면, 앞면이 이어지고 아랫면의 양옆에 옆면이 붙는다. 길이는 받은 수의 비 그대로.
 * 가로·세로·높이는 한 군데씩만 적는다 — 세로로 이어진 네 변이 저마다 몇 cm인지(풀이의 중간값)는 적지 않는다.
 * 자른 변은 실선, 접는 변은 점선(교과서 약속). 만화 소품으로 쓸 때는 글을 모두 뺀다({ ask: false, names: false }).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dim, Label, Line, labelWidth, pts, r2, type Pt } from "@/anims/kit";

const W = 360;
const H = 268;

export const meta: AnimMeta = {
  title: "윗면, 뒷면, 아랫면, 앞면이 세로로 이어진 십자 모양의 직육면체 전개도",
  strand: "geometry",
  duration: 0,
  chapters: [],
  size: [W, H],
};

type Side = "w" | "d" | "h";
interface Params extends Partial<Record<Side, number>> {
  labels?: Partial<Record<Side, string>>;
  ask?: boolean;
  names?: boolean;
}

const len = (v: unknown, or: number) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : or);
const TEXT = 20;

export default function E6FigNetCross({ params }: AnimProps<Params>) {
  const p = params ?? {};
  const w = len(p.w, 4);
  const d = len(p.d, 3);
  const h = len(p.h, 2);
  const labels = p.labels ?? {};
  const ask = p.ask !== false;
  const names = p.names !== false;

  // 화면의 여백: 왼쪽 세로 글, 위 가로 글, 오른쪽 치수선
  const left = labels.d ? labelWidth(labels.d, TEXT) + 18 : 12;
  const right = ask ? 44 : 12;
  const top = labels.w ? 32 : 12;
  const bottom = 12;
  const wide = w + 2 * h;
  const high = 2 * (d + h);
  const s = Math.min((W - left - right) / wide, (H - top - bottom) / high);
  const ox = (W - left - right - wide * s) / 2 + left;
  const oy = (H - top - bottom - high * s) / 2 + top;
  /** 전개도 좌표(왼쪽 위가 0, 아래로 +) → 화면 */
  const P = (x: number, y: number): Pt => [ox + s * x, oy + s * y];
  const rect = (x: number, y: number, a: number, b: number): Pt[] => [P(x, y), P(x + a, y), P(x + a, y + b), P(x, y + b)];

  const mid = d + h; // 아랫면의 위 변
  const column = [
    { name: "윗면", q: rect(h, 0, w, d) },
    { name: "뒷면", q: rect(h, d, w, h) },
    { name: "아랫면", q: rect(h, mid, w, d) },
    { name: "앞면", q: rect(h, mid + d, w, h) },
  ];
  const wings = [rect(0, mid, h, d), rect(h + w, mid, h, d)];
  const outline = [P(h, 0), P(h + w, 0), P(h + w, mid), P(wide, mid), P(wide, mid + d), P(h + w, mid + d), P(h + w, high), P(h, high), P(h, mid + d), P(0, mid + d), P(0, mid), P(h, mid)];
  const folds: [Pt, Pt][] = [
    [P(h, d), P(h + w, d)],
    [P(h, mid), P(h + w, mid)],
    [P(h, mid + d), P(h + w, mid + d)],
    [P(h, mid), P(h, mid + d)],
    [P(h + w, mid), P(h + w, mid + d)],
  ];
  /** 길이를 적은 변(가로 = 윗면의 위, 세로 = 왼쪽 면의 왼쪽, 높이 = 왼쪽 면의 아래) */
  const marks: Record<Side, [Pt, Pt]> = { w: [P(h, 0), P(h + w, 0)], d: [P(0, mid), P(0, mid + d)], h: [P(0, mid + d), P(h, mid + d)] };

  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {[...column.map((f) => f.q), ...wings].map((q, i) => (
        <polygon key={i} points={pts(q)} style={{ fill: C.geometrySoft }} />
      ))}
      {folds.map(([a, b], i) => (
        <Line key={i} from={a} to={b} dashed color={C.inkSoft} width={1.8} />
      ))}
      <polygon points={pts(outline)} style={{ fill: "none", stroke: C.ink, strokeWidth: 2.4 }} />
      {(Object.keys(marks) as Side[]).map((k) => labels[k] && <Line key={k} from={marks[k][0]} to={marks[k][1]} color={C.geometry} width={3.8} />)}

      {names &&
        column.map((f) => (
          <Label key={f.name} x={r2((f.q[0][0] + f.q[1][0]) / 2)} y={r2((f.q[0][1] + f.q[2][1]) / 2)} size={18} color={C.inkSoft} halo={false}>
            {f.name}
          </Label>
        ))}
      {labels.w && (
        <Label x={r2(P(h + w / 2, 0)[0])} y={r2(oy - 17)} size={TEXT}>
          {labels.w}
        </Label>
      )}
      {labels.d && (
        <Label x={r2(ox - 9)} y={r2(P(0, mid + d / 2)[1])} size={TEXT} anchor="end">
          {labels.d}
        </Label>
      )}
      {labels.h && (
        <Label x={r2(P(h, 0)[0] - 10)} y={r2(P(0, mid + d)[1] + 18)} size={TEXT} anchor="end">
          {labels.h}
        </Label>
      )}
      {ask && <Dim from={P(h + w, high)} to={P(h + w, 0)} offset={h * s + 20} label="?" size={26} color={C.brand} width={2.4} />}
    </g>
  );
}
