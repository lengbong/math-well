import type { PracticeSet } from "@/content/types";
import { josa, need, numeric, sum } from "@/lib/practice";

const NUM_KO: Record<number, string> = {
  3: "삼", 4: "사", 5: "오", 6: "육", 7: "칠", 8: "팔", 9: "구", 10: "십", 11: "십일", 12: "십이", 13: "십삼", 14: "십사", 15: "십오",
  16: "십육", 18: "십팔", 20: "이십", 24: "이십사", 30: "삼십", 36: "삼십육",
};
const gon = (n: number) => `${NUM_KO[n]}각형`;
/** 한 외각이 자연수(도)인 정다각형 */
const REGULAR = [5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36];
const diag = (n: number) => (n * (n - 3)) / 2;
const deg = (xs: number[]) => xs.map((x) => `${x}°`).join(", ");
const COUNT_KO = ["", "한", "두", "세", "네", "다섯"];

const set: PracticeSet = {
  conceptId: "m1-polygon-angles",
  templates: [
    {
      id: "interior-sum",
      title: "내각의 크기의 합",
      level: 1,
      make: (r) => {
        const n = r.int(4, 15);
        return numeric({
          prompt: `${gon(n)}의 내각의 크기의 합은 몇 도일까요?`,
          answer: 180 * (n - 2),
          unit: "°",
          hints: ["한 꼭짓점에서 대각선을 그으면 삼각형 몇 개로 나뉘는지 생각해요.", `${gon(n)}은 삼각형 ${n - 2}개로 나뉘어요.`],
          explain: `${gon(n)}은 한 꼭짓점에서 그은 대각선으로 삼각형 $${n} - 2 = ${n - 2}$개로 나뉘어요. 내각의 합은 $180° \\times ${n - 2} = ${180 * (n - 2)}°$예요.`,
        });
      },
    },
    {
      id: "exterior-basic",
      title: "내각과 외각, 삼각형의 외각",
      level: 1,
      make: (r) => {
        if (r.bool(0.4)) {
          const x = r.int(40, 165);
          need(x !== 90);
          return numeric({
            prompt: `어떤 다각형의 한 내각의 크기가 ${x}°예요. 그 내각에 대한 외각의 크기는 몇 도일까요?`,
            answer: 180 - x,
            unit: "°",
            hints: ["한 꼭짓점에서 내각과 외각은 합쳐서 평각을 이뤄요."],
            explain: `한 꼭짓점에서 (내각) + (외각) = 180°예요. $180° - ${x}° = ${180 - x}°$예요.`,
          });
        }
        const a = r.int(25, 90);
        const b = r.int(25, 90);
        need(a !== b && a + b <= 150);
        const [p, q, s] = r.shuffle(["A", "B", "C"]);
        return numeric({
          prompt: `$\\triangle ABC$에서 $\\angle ${p} = ${a}°$, $\\angle ${q} = ${b}°$일 때, $\\angle ${s}$의 외각의 크기는 몇 도일까요?`,
          answer: a + b,
          unit: "°",
          hints: ["삼각형의 한 외각의 크기는 그와 이웃하지 않는 두 내각의 크기의 합과 같아요."],
          explain: `$\\angle ${s}$의 외각은 이웃하지 않는 두 내각의 합과 같으니 $${a}° + ${b}° = ${a + b}°$예요. $\\angle ${s} = 180° - ${a + b}° = ${180 - a - b}°$를 구해 180°에서 빼도 같아요.`,
        });
      },
    },
    {
      id: "diagonals",
      title: "대각선의 개수",
      level: 1,
      make: (r) => {
        const n = r.int(5, 15);
        const v = r.pick(["one", "all", "all", "tri"] as const);
        if (v === "one") {
          return numeric({
            prompt: `${gon(n)}의 한 꼭짓점에서 그을 수 있는 대각선은 몇 개일까요?`,
            answer: n - 3,
            unit: "개",
            hints: ["자기 자신과 이웃한 두 꼭짓점으로는 대각선을 그을 수 없어요."],
            explain: `꼭짓점 ${n}개 중 자기 자신과 이웃한 두 꼭짓점을 빼면 $${n} - 3 = ${n - 3}$개예요.`,
          });
        }
        if (v === "tri") {
          return numeric({
            prompt: `${gon(n)}의 한 꼭짓점에서 대각선을 모두 그으면 ${gon(n)}은 삼각형 몇 개로 나뉠까요?`,
            answer: n - 2,
            unit: "개",
            hints: [`한 꼭짓점에서 그을 수 있는 대각선은 $${n} - 3$개예요.`, "대각선을 하나 그을 때마다 조각이 하나씩 늘어요."],
            explain: `한 꼭짓점에서 대각선 $${n} - 3 = ${n - 3}$개를 그으면 삼각형은 그보다 하나 많은 ${n - 2}개가 생겨요. 삼각형의 수는 꼭짓점의 수보다 2개 적어요.`,
          });
        }
        return numeric({
          prompt: `${gon(n)}의 대각선은 모두 몇 개일까요?`,
          answer: diag(n),
          unit: "개",
          hints: [`한 꼭짓점에서 $${n} - 3$개씩 그을 수 있어요.`, "꼭짓점마다 세면 대각선 하나를 양 끝에서 두 번 세게 돼요."],
          explain: `한 꼭짓점에서 ${n - 3}개씩, 꼭짓점이 ${n}개라 $${n} \\times ${n - 3} = ${n * (n - 3)}$이지만 대각선 하나를 두 번씩 셌어요. 그래서 $${n * (n - 3)} \\div 2 = ${diag(n)}$개예요.`,
        });
      },
    },
    {
      id: "regular-angle",
      title: "정다각형의 한 내각과 한 외각",
      level: 1,
      make: (r) => {
        const n = r.pick(REGULAR);
        const ext = 360 / n;
        const inner = r.bool();
        return numeric({
          prompt: `정${gon(n)}의 한 ${inner ? "내각" : "외각"}의 크기는 몇 도일까요?`,
          answer: inner ? 180 - ext : ext,
          unit: "°",
          hints: ["정다각형의 외각은 크기가 모두 같고, 합은 360°예요.", inner ? "한 외각을 구한 다음 180°에서 빼요." : `360°를 ${josa(n, "으로/로")} 나눠요.`],
          explain: `한 외각은 $360° \\div ${n} = ${ext}°$예요.${inner ? ` 한 내각은 $180° - ${ext}° = ${180 - ext}°$예요.` : ""}`,
        });
      },
    },
    {
      id: "missing-interior",
      title: "빠진 내각 찾기",
      level: 2,
      make: (r) => {
        const n = r.int(4, 6);
        const known = Array.from({ length: n - 1 }, () => r.int(12, 32) * 5);
        const total = 180 * (n - 2);
        const last = total - sum(known);
        need(last >= 50 && last <= 170 && last !== 90 && new Set([...known, last]).size === n);
        return numeric({
          prompt: `${gon(n)}의 ${COUNT_KO[n - 1]} 내각의 크기가 ${deg(known)}일 때, 나머지 한 내각의 크기는 몇 도일까요?`,
          answer: last,
          unit: "°",
          hints: [`먼저 ${gon(n)}의 내각의 크기의 합을 구해요.`, "합에서 아는 각을 모두 빼요."],
          explain: `${gon(n)}의 내각의 합은 $180° \\times ${n - 2} = ${total}°$예요. 아는 각의 합은 $${known.join(" + ")} = ${sum(known)}$(°)이니 나머지 한 내각은 $${total}° - ${sum(known)}° = ${last}°$예요.`,
        });
      },
    },
    {
      id: "find-sides",
      title: "각으로 변의 수 찾기",
      level: 2,
      make: (r) => {
        const v = r.pick(["sum", "ext", "int"] as const);
        if (v === "sum") {
          const n = r.int(5, 16);
          need(n !== 17);
          const s = 180 * (n - 2);
          return numeric({
            prompt: `내각의 크기의 합이 ${s}°인 다각형의 변은 몇 개일까요?`,
            answer: n,
            unit: "개",
            hints: ["n각형의 내각의 크기의 합은 $180° \\times (n - 2)$예요.", `${s}°를 180°로 나누면 삼각형 조각의 수가 나와요.`],
            explain: `$${s}° \\div 180° = ${n - 2}$이므로 삼각형 ${n - 2}개로 나뉘는 다각형이에요. 변의 수는 $${n - 2} + 2 = ${n}$개예요.`,
          });
        }
        const n = r.pick(REGULAR);
        const ext = 360 / n;
        if (v === "ext") {
          return numeric({
            prompt: `한 외각의 크기가 ${ext}°인 정다각형의 변은 몇 개일까요?`,
            answer: n,
            unit: "개",
            hints: ["정다각형의 외각은 크기가 모두 같고, 합은 360°예요."],
            explain: `외각의 합은 360°이므로 변의 수는 $360° \\div ${ext}° = ${n}$개예요.`,
          });
        }
        return numeric({
          prompt: `한 내각의 크기가 ${180 - ext}°인 정다각형의 변은 몇 개일까요?`,
          answer: n,
          unit: "개",
          hints: ["먼저 한 외각의 크기를 구해요. 내각과 외각의 합은 180°예요.", "외각의 합 360°를 한 외각으로 나눠요."],
          explain: `한 외각은 $180° - ${180 - ext}° = ${ext}°$예요. 외각의 합은 360°이므로 변의 수는 $360° \\div ${ext}° = ${n}$개예요.`,
        });
      },
    },
    {
      id: "triangle-exterior-reverse",
      title: "외각으로 내각 구하기",
      level: 2,
      make: (r) => {
        const a = r.int(25, 85);
        const c = r.int(25, 85);
        const e = a + c;
        need(a !== c && e >= 80 && e <= 155 && 180 - e !== a && 180 - e !== c);
        const [p, q, s] = r.shuffle(["A", "B", "C"]);
        return numeric({
          prompt: `$\\triangle ABC$에서 $\\angle ${q}$의 외각의 크기가 ${e}°이고 $\\angle ${p} = ${a}°$예요. $\\angle ${s}$의 크기는 몇 도일까요?`,
          answer: c,
          unit: "°",
          hints: [`$\\angle ${q}$의 외각은 $\\angle ${p} + \\angle ${s}$와 같아요.`],
          explain: `$\\angle ${q}$의 외각은 이웃하지 않는 두 내각의 합 $\\angle ${p} + \\angle ${s}$와 같으므로 $\\angle ${s} = ${e}° - ${a}° = ${c}°$예요. 확인: $\\angle ${q} = 180° - ${e}° = ${180 - e}°$이고 $${a}° + ${180 - e}° + ${c}° = 180°$예요.`,
        });
      },
    },
    {
      id: "missing-exterior",
      title: "외각의 합은 360°",
      level: 2,
      make: (r) => {
        const n = r.int(4, 6);
        const known = Array.from({ length: n - 1 }, () => r.int(8, 24) * 5);
        const last = 360 - sum(known);
        need(last >= 30 && last <= 130 && last !== 90 && new Set([...known, last]).size === n);
        const askInner = r.bool();
        return numeric({
          prompt: `${gon(n)}의 ${COUNT_KO[n - 1]} 외각의 크기가 ${deg(known)}예요. ${askInner ? "나머지 한 외각이 있는 꼭짓점의 **내각**의 크기는 몇 도일까요?" : "나머지 한 외각의 크기는 몇 도일까요?"}`,
          answer: askInner ? 180 - last : last,
          unit: "°",
          hints: ["다각형의 외각의 크기의 합은 변의 수와 상관없이 360°예요.", askInner ? "나머지 외각을 구한 다음 180°에서 빼요." : "360°에서 아는 외각을 모두 빼요."],
          explain: `외각의 합은 360°이고 아는 외각의 합은 $${known.join(" + ")} = ${sum(known)}$(°)예요. 나머지 한 외각은 $360° - ${sum(known)}° = ${last}°$예요.${askInner ? ` 그 꼭짓점의 내각은 $180° - ${last}° = ${180 - last}°$예요.` : ""}`,
        });
      },
    },
    {
      id: "chain",
      title: "각에서 대각선까지",
      level: 3,
      make: (r) => {
        const v = r.pick(["sum-diag", "one-sum", "ext-diag"] as const);
        if (v === "sum-diag") {
          const n = r.int(5, 15);
          const s = 180 * (n - 2);
          return numeric({
            prompt: `내각의 크기의 합이 ${s}°인 다각형이 있어요. 이 다각형의 대각선은 모두 몇 개일까요?`,
            answer: diag(n),
            unit: "개",
            hints: [`${s}°를 180°로 나누어 몇 각형인지 먼저 찾아요.`, "n각형의 대각선은 $\\dfrac{n(n - 3)}{2}$개예요."],
            explain: `$${s}° \\div 180° = ${n - 2}$이므로 $n - 2 = ${n - 2}$, 곧 ${gon(n)}이에요. 대각선은 $\\frac{${n} \\times ${n - 3}}{2} = ${diag(n)}$개예요.`,
          });
        }
        if (v === "one-sum") {
          const n = r.int(6, 15);
          return numeric({
            prompt: `한 꼭짓점에서 그을 수 있는 대각선이 ${n - 3}개인 다각형이 있어요. 이 다각형의 내각의 크기의 합은 몇 도일까요?`,
            answer: 180 * (n - 2),
            unit: "°",
            hints: ["n각형의 한 꼭짓점에서 그을 수 있는 대각선은 $(n - 3)$개예요.", "몇 각형인지 찾은 다음 $180° \\times (n - 2)$를 계산해요."],
            explain: `$n - 3 = ${n - 3}$이므로 ${gon(n)}이에요. 내각의 합은 $180° \\times ${n - 2} = ${180 * (n - 2)}°$예요.`,
          });
        }
        const n = r.pick(REGULAR.filter((k) => k <= 20));
        const ext = 360 / n;
        return numeric({
          prompt: `한 외각의 크기가 ${ext}°인 정다각형이 있어요. 이 정다각형의 대각선은 모두 몇 개일까요?`,
          answer: diag(n),
          unit: "개",
          hints: ["외각의 합 360°를 한 외각으로 나누어 변의 수를 먼저 찾아요.", "n각형의 대각선은 $\\dfrac{n(n - 3)}{2}$개예요."],
          explain: `변의 수는 $360° \\div ${ext}° = ${n}$이므로 정${gon(n)}이에요. 대각선은 $\\frac{${n} \\times ${n - 3}}{2} = ${diag(n)}$개예요.`,
        });
      },
    },
    {
      id: "interior-exterior-ratio",
      title: "내각과 외각의 관계로 정다각형 찾기",
      level: 3,
      make: (r) => {
        if (r.bool()) {
          const k = r.pick([2, 3, 4, 5, 7, 8, 9]);
          const ext = 180 / (k + 1);
          return numeric({
            prompt: `한 내각의 크기가 한 외각의 크기의 ${k}배인 정다각형이 있어요. 이 정다각형의 변은 몇 개일까요?`,
            answer: 360 / ext,
            unit: "개",
            hints: ["한 꼭짓점에서 내각과 외각의 합은 180°예요.", `외각을 한 묶음으로 보면 내각은 ${k}묶음이라, 180°가 ${k + 1}묶음이에요.`],
            explain: `(내각) + (외각) = 180°이고 내각이 외각의 ${k}배이니 한 외각은 $180° \\div ${k + 1} = ${ext}°$예요. 외각의 합은 360°이므로 변의 수는 $360° \\div ${ext}° = ${360 / ext}$개예요.`,
          });
        }
        const [p, q] = r.pick([[3, 2], [7, 2], [13, 2], [2, 1], [3, 1], [4, 1], [5, 1], [8, 1], [9, 1], [11, 1]]);
        const ext = (180 / (p + q)) * q;
        return numeric({
          prompt: `한 내각의 크기와 한 외각의 크기의 비가 $${p} : ${q}$인 정다각형이 있어요. 이 정다각형의 변은 몇 개일까요?`,
          answer: 360 / ext,
          unit: "개",
          hints: ["한 꼭짓점에서 내각과 외각의 합은 180°예요.", `180°를 $${p} + ${q} = ${p + q}$묶음으로 나누어 한 외각을 구해요.`],
          explain: `(내각) + (외각) = 180°이므로 한 외각은 $180° \\times \\frac{${q}}{${p + q}} = ${ext}°$예요. 외각의 합은 360°이므로 변의 수는 $360° \\div ${ext}° = ${360 / ext}$개예요.`,
        });
      },
    },
  ],
};
export default set;
