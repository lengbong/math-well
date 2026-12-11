/**
 * 중1 소인수분해 — 어떻게 쪼개도 결과는 하나(unique).
 * 72를 왼쪽 나무는 8 × 9로, 오른쪽 나무는 2 × 36으로 쪼개기 시작해 잎이 모두 소수가 될 때까지 가지를 친다.
 *   왼쪽: 8 → 2 × 4, 4 → 2 × 2, 9 → 3 × 3        오른쪽: 36 → 6 × 6, 6 → 2 × 3 (두 번)
 * 잎을 아래 바구니에 그대로 모으면 왼쪽은 2, 2, 2, 3, 3, 오른쪽은 2, 2, 3, 2, 3 —
 * 작은 수부터 늘어놓으면(오른쪽의 3이 2를 넘어간다) 두 바구니 모두 2, 2, 2, 3, 3이고 72 = 2³ × 3²이다.
 * 모양은 위젯(FactorTreeBuilder)과 같게: 쪼갠 수는 회색 상자, 아직 쪼갤 합성수는 주황 테두리 상자, 소수 잎은 주황 동그라미.
 * 자리도 위젯처럼 잎을 왼쪽부터 같은 간격으로 늘어놓고, 쪼갠 수는 두 갈래의 가운데에 둔다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Appear, C, Fade, Label, Line, MathLabel, ease, lerp, lerpPoint, mix, pulse, r2, seg, stagger, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, grow: 2.5, drop: 8, sort: 11, same: 13.5, end: 18 };

export const meta: AnimMeta = {
  title: "72를 다르게 쪼개도 잎은 늘 2, 2, 2, 3, 3이에요",
  strand: "number",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "72를 한 번은 $8 \\times 9$로, 한 번은 $2 \\times 36$으로 쪼갰어요." },
    { at: T.grow, caption: "합성수는 또 쪼개요. 잎이 모두 소수(주황 동그라미)가 되면 멈춰요." },
    { at: T.drop, caption: "잎을 아래 바구니에 모아요. 나무 모양이 달라서 늘어선 순서도 달라요." },
    { at: T.sort, caption: "작은 수부터 늘어놓으면 두 바구니 모두 2, 2, 2, 3, 3이에요." },
    { at: T.same, caption: "어떻게 쪼개도 잎은 같아요. 72의 소인수분해는 하나뿐이에요." },
  ],
  still: T.end,
};

/* ───── 자리와 크기 ───── */

const LEVEL_Y = [26, 72, 118, 164]; // 나무의 층(위에서부터)
const TRAY_Y = 226; // 바구니 줄의 높이
const R = 15; // 소수 잎(동그라미)의 반지름
const BOX_H = 30; // 수 상자의 높이
const GROW = 0.7; // 갈래가 뻗어 나가는 시간
const RING = 6.3; // 잎이 모두 소수가 된 뒤 반짝이는 시각
const DROP = { at: 8.4, gap: 0.15, dur: 0.6 }; // 잎이 바구니로 떨어지는 때(왼쪽 잎부터)
const SWAP = { at: 11.3, dur: 0.8, lift: 32, dip: 4 }; // 오른쪽 바구니에서 3이 2를 넘어가는 때·높이(2는 살짝 낮게 지나간다)
const SAME = { eq: 13.7, formula: 14.2 }; // 두 바구니가 같다는 표시·식

/** 수 하나. parent의 split 시각에 parent 자리에서 뻗어 나와 x로 간다. split이 있으면 그때 두 수로 쪼개진다 */
type TreeNode = { v: number; x: number; level: number; parent?: number; split?: number };
type Tree = {
  nodes: TreeNode[];
  /** 잎(나무 번호)을 바구니에 처음 떨어지는 차례(왼쪽부터)대로 */
  leaves: number[];
  /** 작은 수부터 늘어놓은 뒤의 차례(leaves의 번호) — 없으면 처음 차례 그대로 */
  sorted?: number[];
};

// 잎은 같은 간격(38)으로 왼쪽부터 놓고, 쪼갠 수는 두 갈래의 가운데에 둔다.
const TREES: Tree[] = [
  {
    // 72 = 8 × 9 → (2 × 4) × (3 × 3) → 4 = 2 × 2
    nodes: [
      { v: 72, x: 116.75, level: 0, split: -1 },
      { v: 8, x: 64.5, level: 1, parent: 0, split: 2.8 },
      { v: 9, x: 169, level: 1, parent: 0, split: 3.1 },
      { v: 2, x: 36, level: 2, parent: 1 },
      { v: 4, x: 93, level: 2, parent: 1, split: 4.8 },
      { v: 3, x: 150, level: 2, parent: 2 },
      { v: 3, x: 188, level: 2, parent: 2 },
      { v: 2, x: 74, level: 3, parent: 4 },
      { v: 2, x: 112, level: 3, parent: 4 },
    ],
    leaves: [3, 7, 8, 5, 6],
  },
  {
    // 72 = 2 × 36 → 36 = 6 × 6 → 6 = 2 × 3 (두 번)
    nodes: [
      { v: 72, x: 339.5, level: 0, split: -1 },
      { v: 2, x: 292, level: 1, parent: 0 },
      { v: 36, x: 387, level: 1, parent: 0, split: 3.4 },
      { v: 6, x: 349, level: 2, parent: 2, split: 5.1 },
      { v: 6, x: 425, level: 2, parent: 2, split: 5.4 },
      { v: 2, x: 330, level: 3, parent: 3 },
      { v: 3, x: 368, level: 3, parent: 3 },
      { v: 2, x: 406, level: 3, parent: 4 },
      { v: 3, x: 444, level: 3, parent: 4 },
    ],
    leaves: [1, 5, 6, 7, 8],
    // 2, 2, 3, 2, 3 → 2, 2, 2, 3, 3 (셋째와 넷째가 자리를 바꾼다)
    sorted: [0, 1, 3, 2, 4],
  },
];

const home = (n: TreeNode): Pt => [n.x, LEVEL_Y[n.level]];
const isPrime = (v: number) => v > 1 && Array.from({ length: v - 2 }, (_, i) => i + 2).every((d) => v % d !== 0);
/** 상자 너비(자릿수에 맞게) */
const boxW = (v: number) => 18 + 12 * String(v).length;

/** 바구니 칸의 가로 자리 = 그 차례의 잎이 있던 세로줄 */
const slotX = (tree: Tree, k: number) => tree.nodes[tree.leaves[k]].x;

/** 수 하나가 지금 있는 곳과 보이는 정도 */
function placeOf(tree: Tree, i: number, t: number): { p: Pt; show: number } {
  const n = tree.nodes[i];
  if (n.parent == null) return { p: home(n), show: 1 };
  const born = tree.nodes[n.parent].split ?? Infinity;
  const go = seg(t, born, born + GROW, ease.out);
  return { p: lerpPoint(home(tree.nodes[n.parent]), home(n), go), show: seg(t, born, born + 0.25) };
}

function NumNode({ v, at, show, done, ring }: { v: number; at: Pt; show: number; done: number; ring: number }) {
  if (isPrime(v)) {
    return (
      <Fade show={show}>
        {ring > 0.001 && <circle cx={r2(at[0])} cy={r2(at[1])} r={r2(R + 3 + 4 * ring)} opacity={r2(ring)} style={{ fill: "none", stroke: C.gold, strokeWidth: 2 }} />}
        <circle cx={r2(at[0])} cy={r2(at[1])} r={R} style={{ fill: C.goldSoft, stroke: C.gold, strokeWidth: 2.5 }} />
        <Label x={at[0]} y={at[1]} weight="bold" halo={false}>
          {v}
        </Label>
      </Fade>
    );
  }
  // 아직 쪼갤 합성수(주황 테두리) → 쪼갠 수(회색)
  const w = boxW(v);
  return (
    <Fade show={show}>
      <rect
        x={r2(at[0] - w / 2)}
        y={r2(at[1] - BOX_H / 2)}
        width={w}
        height={BOX_H}
        rx={8}
        style={{ fill: mix(C.surface, C.sunken, done), stroke: mix(C.number, C.line, done), strokeWidth: r2(lerp(2, 1.5, done)) }}
      />
      <Label x={at[0]} y={at[1]} color={mix(C.ink, C.inkSoft, done)} halo={false}>
        {v}
      </Label>
    </Fade>
  );
}

function TreeView({ tree, t }: { tree: Tree; t: number }) {
  const places = tree.nodes.map((_, i) => placeOf(tree, i, t));
  const ring = pulse(t, RING, 0.8);
  return (
    <g>
      {/* 갈래 */}
      {tree.nodes.map((n, i) =>
        n.parent == null ? null : (
          <Line key={i} from={home(tree.nodes[n.parent])} to={places[i].p} color={mix(C.line, C.inkFaint, 0.5)} width={2} opacity={places[i].show} />
        ),
      )}
      {/* 수 */}
      {tree.nodes.map((n, i) => (
        <NumNode key={i} v={n.v} at={places[i].p} show={places[i].show} done={n.split == null ? 0 : seg(t, n.split, n.split + 0.4)} ring={ring} />
      ))}
    </g>
  );
}

/** 바구니와 그 안의 잎(나무의 잎을 베껴 떨어뜨린다) */
function TrayView({ tree, t }: { tree: Tree; t: number }) {
  const left = slotX(tree, 0) - R - 4;
  const right = slotX(tree, tree.leaves.length - 1) + R + 4;
  const open = seg(t, T.drop + 0.1, T.drop + 0.5, ease.out);
  const same = seg(t, SAME.eq, SAME.eq + 0.4);
  const swap = seg(t, SWAP.at, SWAP.at + SWAP.dur);
  return (
    <g>
      <Appear p={open} dy={8}>
        <rect
          x={r2(left)}
          y={TRAY_Y - 21}
          width={r2(right - left)}
          height={42}
          rx={12}
          style={{ fill: mix(C.sunken, C.goldSoft, same * 0.6), stroke: mix(C.line, C.gold, same), strokeWidth: r2(lerp(1.5, 2.5, same)) }}
        />
      </Appear>
      {tree.leaves.map((id, k) => {
        const drop = stagger(t, DROP.at, DROP.gap, DROP.dur, k);
        if (drop <= 0.001) return null;
        const from = home(tree.nodes[id]);
        // 떨어진 자리(처음 차례) → 작은 수부터 늘어놓은 자리
        const j = tree.sorted ? tree.sorted.indexOf(k) : k;
        const x = lerp(slotX(tree, k), slotX(tree, j), swap);
        // 큰 수(오른쪽으로 가는 잎)는 위로 넘어가고, 왼쪽으로 가는 잎은 바구니 안에서 살짝 낮게 미끄러진다
        const hop = (j > k ? SWAP.lift : j < k ? -SWAP.dip : 0) * Math.sin(Math.PI * swap);
        const at = lerpPoint(from, [x, TRAY_Y - hop], drop);
        return <NumNode key={id} v={tree.nodes[id].v} at={at} show={1} done={0} ring={0} />;
      })}
    </g>
  );
}

export default function M1FactorTreeLeaves({ t }: AnimProps) {
  const eq = seg(t, SAME.eq, SAME.eq + 0.4, ease.out);
  const formula = seg(t, SAME.formula, SAME.formula + 0.6);
  return (
    <g>
      {TREES.map((tree, i) => (
        <TreeView key={i} tree={tree} t={t} />
      ))}
      {TREES.map((tree, i) => (
        <TrayView key={i} tree={tree} t={t} />
      ))}
      {/* 두 바구니는 같다 */}
      <Appear p={eq} dy={0} scale={0.6} origin={[240, TRAY_Y]}>
        <MathLabel tex="=" x={240} y={TRAY_Y} size={30} color={C.gold} />
      </Appear>
      <Appear p={formula} dy={8}>
        <MathLabel tex="72 = 2^{3} \times 3^{2}" x={240} y={274} size={24} />
      </Appear>
    </g>
  );
}
