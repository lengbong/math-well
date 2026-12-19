/**
 * 실험실 목록의 셈(순수 함수): 학년 묶음, 갈래 묶음, 찾기.
 * 위젯의 학년은 `npm run gen` 이 레슨 파일을 훑어 만든 표(src/widgets/grades.gen.ts)에서 온다.
 */
import { GRADES, STRANDS } from "@/content/curriculum";
import type { GradeId, StrandId, WidgetMeta } from "@/content/types";

export interface LabItem {
  /** src/widgets/<이름>.tsx 의 파일 이름 */
  name: string;
  meta: WidgetMeta;
  /** 이 위젯을 쓰는 레슨 가운데 가장 낮은 학년. 어느 레슨도 쓰지 않으면 없다 */
  grade?: GradeId;
}

/** 학년 묶음. etc = 어느 레슨도 쓰지 않는 위젯("그 밖") */
export type BucketId = GradeId | "etc";

export interface LabBucket {
  id: BucketId;
  label: string;
  /** 제목 가나다순 */
  items: LabItem[];
}

const byTitle = (a: LabItem, b: LabItem) => a.meta.title.localeCompare(b.meta.title, "ko") || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);

/** 학년 묶음(낮은 학년부터, 그 밖은 맨 뒤). 빈 묶음은 뺀다 */
export function bucketsOf(items: LabItem[]): LabBucket[] {
  const out: LabBucket[] = [
    ...GRADES.map((g): LabBucket => ({ id: g.id, label: g.label, items: [] })),
    { id: "etc", label: "그 밖", items: [] },
  ];
  for (const it of items) (out.find((b) => b.id === it.grade) ?? out[out.length - 1]).items.push(it);
  for (const b of out) b.items.sort(byTitle);
  return out.filter((b) => b.items.length > 0);
}

/**
 * 처음에 펼쳐 둘 묶음: 내 학년. 내 학년 묶음이 비었으면 가장 가까운 학년(같은 거리면 아래 학년).
 * 학년을 아직 모르면(프로필을 읽는 중) 아무것도 펼치지 않는다.
 */
export function defaultOpenBucket(buckets: LabBucket[], my: GradeId | undefined): BucketId | undefined {
  if (!my) return undefined;
  const at = (id: BucketId) => GRADES.findIndex((g) => g.id === id);
  const mine = at(my);
  let best: BucketId | undefined;
  let bestGap = Infinity;
  for (const b of buckets) {
    if (b.id === "etc") continue;
    const gap = Math.abs(at(b.id) - mine);
    if (gap < bestGap) [best, bestGap] = [b.id, gap];
  }
  return best ?? buckets[0]?.id;
}

/** first 묶음을 맨 앞으로(나머지는 그대로 낮은 학년부터) */
export function orderBuckets(buckets: LabBucket[], first: BucketId | undefined): LabBucket[] {
  const head = buckets.filter((b) => b.id === first);
  return head.length ? [...head, ...buckets.filter((b) => b.id !== first)] : buckets;
}

/** 갈래별로 나눈다(갈래 순서대로, 빈 갈래는 뺀다). 묶음 안 순서는 그대로 */
export function strandGroups(items: LabItem[]): { strand: StrandId; items: LabItem[] }[] {
  return STRANDS.map((s) => ({ strand: s.id, items: items.filter((it) => it.meta.strand === s.id) })).filter((g) => g.items.length > 0);
}

/* ───────── 찾기 ───────── */

/** 견주기 좋게: 소문자로, 빈칸 없이 ("분수 곱셈 넓이판" → "분수곱셈넓이판") */
export const fold = (s: string) => s.normalize("NFC").toLowerCase().replace(/\s+/g, "");

/** 첫소리 19자(번호순). 한글 음절 = 0xAC00 + (첫소리×21 + 가운뎃소리)×28 + 받침 */
const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
/** 받침 28자(번호순). 겹받침은 낱자 둘로 적는다 */
const JONG = ["", "ㄱ", "ㄲ", "ㄱㅅ", "ㄴ", "ㄴㅈ", "ㄴㅎ", "ㄷ", "ㄹ", "ㄹㄱ", "ㄹㅁ", "ㄹㅂ", "ㄹㅅ", "ㄹㅌ", "ㄹㅍ", "ㄹㅎ", "ㅁ", "ㅂ", "ㅂㅅ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];
const SYL = 0xac00;
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** 그 첫소리로 시작하는 음절 모두 */
const startsWith = (cho: number) => `[${String.fromCharCode(SYL + cho * 588)}-${String.fromCharCode(SYL + cho * 588 + 587)}]`;

/**
 * 찾는 말 한 토막(fold 된 것)이 들어 있는지 보는 정규식. 한글을 치는 도중의 꼴도 받아 준다:
 * - 끝이 낱자면 그 첫소리로 시작하는 글자로 본다("분ㅅ" → 분수)
 * - 끝 글자의 받침은 다음 글자의 첫소리일 수도 있다("붇" → 부등식, "닭" → 달걀)
 * 낱자 하나뿐이면 아직 찾는 말이 아니다(null).
 */
export function termPattern(term: string): RegExp | null {
  const head = term.slice(0, -1);
  const last = term.slice(-1);
  const cho = CHO.indexOf(last);
  if (last && cho >= 0) return head ? new RegExp(esc(head) + startsWith(cho)) : null;
  const code = last.charCodeAt(0);
  const jong = code >= SYL && code <= 0xd7a3 ? (code - SYL) % 28 : 0;
  if (jong > 0) {
    const parts = JONG[jong];
    const stem = String.fromCharCode(code - jong + JONG.indexOf(parts.slice(0, -1)));
    return new RegExp(`${esc(term)}|${esc(head + stem)}${startsWith(CHO.indexOf(parts.slice(-1)))}`);
  }
  return new RegExp(esc(term));
}

/** 찾는 말을 빈칸으로 나눈 토막들(fold 된 것). 낱자 하나뿐인 토막은 뺀다 — 비어 있으면 찾는 중이 아니다 */
export function queryTerms(query: string): string[] {
  return query
    .split(/\s+/)
    .map(fold)
    .filter((t) => t !== "" && termPattern(t) !== null);
}

/**
 * 제목과 설명에서 찾는다. 모든 토막이 들어 있어야 맞는다(빈칸은 무시: "분수곱셈" 도 "분수 곱셈 넓이판" 에 맞는다).
 * 순서: 제목에 그대로 → 설명까지 봐서 그대로 → 치는 도중의 꼴로 제목 → 설명. 같은 자리끼리는 제목 가나다순.
 */
export function searchLab(items: LabItem[], query: string): LabItem[] {
  const terms = queryTerms(query);
  if (terms.length === 0) return [];
  const pats = terms.map((t) => termPattern(t)!);
  const ranked: { it: LabItem; rank: number }[] = [];
  for (const it of items) {
    const title = fold(it.meta.title);
    const all = `${title}\n${fold(it.meta.description)}`;
    const rank = terms.every((t) => title.includes(t))
      ? 0
      : terms.every((t) => all.includes(t))
        ? 1
        : pats.every((p) => p.test(title))
          ? 2
          : pats.every((p) => p.test(all))
            ? 3
            : -1;
    if (rank >= 0) ranked.push({ it, rank });
  }
  return ranked.sort((a, b) => a.rank - b.rank || byTitle(a.it, b.it)).map((r) => r.it);
}
