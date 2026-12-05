/**
 * 선생님이 소리 내어 읽을 글 만들기(순수 함수).
 *
 * 레슨 글(md)에는 `$\frac{2}{3}$` 같은 수식과 `**굵게**` 같은 표시가 섞여 있다. 브라우저 음성(speechSynthesis)에
 * 그대로 넘기면 "달러 역슬래시 프랙"처럼 읽으므로, 교과서식 한국어 읽기로 바꾼다.
 * - `\frac{2}{3}` → "3분의 2", `2 : 3` → "2 대 3", `\div` → "나누기", `=` → "는"
 * - 표시(굵게·기울임·목록 기호)는 지우고, 줄바꿈은 쉼으로 바꾼다.
 * 자막은 원래 md를 그대로 그린다(수식은 KaTeX). 여기서 만든 글은 소리에만 쓴다.
 */
import { finalSound } from "@/widgets/kit/format";

/** 수식 안의 명령어 → 읽는 말. 앞뒤에 빈칸을 넣어 숫자와 붙지 않게 한다 */
const COMMANDS: Record<string, string> = {
  div: " 나누기 ",
  times: " 곱하기 ",
  cdot: " 곱하기 ",
  pm: " 플러스 마이너스 ",
  le: " 작거나 같다 ",
  leq: " 작거나 같다 ",
  ge: " 크거나 같다 ",
  geq: " 크거나 같다 ",
  ne: " 같지 않다 ",
  neq: " 같지 않다 ",
  approx: " 약 ",
  Longrightarrow: ", 그러니까 ",
  Rightarrow: ", 그러니까 ",
  to: ", ",
  rightarrow: ", ",
  pi: " 파이 ",
  angle: " 각 ",
  triangle: " 삼각형 ",
  circ: " 도 ",
  ldots: " ",
  cdots: " ",
  dots: " ",
  quad: " ",
  qquad: " ",
};

/** 명령어 자체는 읽지 않고 내용만 남기는 것(글꼴·간격) */
const TRANSPARENT = new Set(["text", "mathrm", "textbf", "mathbf", "operatorname", "boxed", "left", "right", "displaystyle"]);

/** `{...}` 한 덩어리를 읽는다. s[i]가 `{`여야 한다. [내용, 끝난 다음 자리] */
function readGroup(s: string, i: number): [string, number] {
  if (s[i] !== "{") {
    // 중괄호 없이 한 글자(\frac23 같은 꼴)
    return [s[i] ?? "", i + 1];
  }
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === "{") depth++;
    else if (s[j] === "}") {
      depth--;
      if (depth === 0) return [s.slice(i + 1, j), j + 1];
    }
  }
  return [s.slice(i + 1), s.length];
}

/** 수식(TeX) 하나를 한국어 읽기로. 모르는 명령어는 조용히 지운다 */
export function texToSpeech(tex: string): string {
  let s = tex;
  // 환경(\begin{gathered} … \end{gathered})과 줄바꿈(\\)은 쉼표로
  s = s.replace(/\\(begin|end)\{[^}]*\}/g, " ");
  s = s.replace(/\\\\(\[[^\]]*\])?/g, ", ");
  // 간격 기호
  s = s.replace(/\\[,;:! ]/g, " ");
  s = s.replace(/~/g, " ");

  let out = "";
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (ch === "\\") {
      const m = /^\\([A-Za-z]+|.)/.exec(s.slice(i));
      const name = m ? m[1] : "";
      i += 1 + name.length;
      if (name === "frac" || name === "dfrac" || name === "tfrac") {
        while (s[i] === " ") i++;
        const [num, a] = readGroup(s, i);
        let k = a;
        while (s[k] === " ") k++;
        const [den, b] = readGroup(s, k);
        i = b;
        out += ` ${texToSpeech(den).trim()}분의 ${texToSpeech(num).trim()} `;
      } else if (name === "sqrt") {
        while (s[i] === " ") i++;
        const [inner, a] = readGroup(s, i);
        i = a;
        out += ` 루트 ${texToSpeech(inner).trim()} `;
      } else if (name === "%") {
        out += " 퍼센트 ";
      } else if (name === "{" || name === "}") {
        // 괄호 문자 그대로는 읽지 않는다
      } else if (TRANSPARENT.has(name)) {
        // 다음 {…}는 아래에서 그대로 풀린다
      } else if (COMMANDS[name] !== undefined) {
        out += COMMANDS[name];
      }
      continue;
    }
    if (ch === "{" || ch === "}") {
      i++;
      continue;
    }
    if (ch === "^") {
      i++;
      const [p, a] = readGroup(s, i);
      i = a;
      const pow = texToSpeech(p).trim();
      out += pow === "2" ? "의 제곱 " : pow === "3" ? "의 세제곱 " : `의 ${pow}제곱 `;
      continue;
    }
    if (ch === "_") {
      i++;
      const [, a] = readGroup(s, i);
      i = a;
      continue;
    }
    out += ch;
    i++;
  }

  return tidy(
    out
      .replace(/(\d)\s*:\s*(\d)/g, "$1 대 $2")
      .replace(/\s*:\s*/g, " 대 ")
      .replace(/\s*\+\s*/g, " 더하기 ")
      .replace(/(\d|\))\s*-\s*(\d|\()/g, "$1 빼기 $2")
      // 괄호는 읽지 않는다(등호의 조사가 괄호 뒤에 떨어지지 않게 먼저 지운다)
      .replace(/\(\s*/g, " ")
      .replace(/\s*\)/g, " ")
      .replace(/\s*=\s*/g, (_m, at: number, all: string) => `${topicOf(all.slice(0, at))} `)
      .replace(/\s*%/g, " 퍼센트")
      .replace(/\s*<\s*/g, " 작다 ")
      .replace(/\s*>\s*/g, " 크다 "),
  );
}

/** "=" 를 읽을 때의 조사: 앞말의 받침에 따라 은/는 ("3은", "2는", "비율은") */
function topicOf(before: string): string {
  const word = before.replace(/[\s,]+$/, "");
  return finalSound(word) === "none" ? "는" : "은";
}

/** 빈칸·쉼표 정리 */
function tidy(s: string): string {
  return s
    .replace(/\s+/g, " ")
    .replace(/\s+([,.?!])/g, "$1")
    .replace(/,(\s*,)+/g, ",")
    .replace(/^[\s,]+|[\s,]+$/g, "")
    .trim();
}

/**
 * 레슨 md(굵게·기울임·인라인 수식·목록)를 소리 내어 읽을 글로.
 * 줄바꿈과 목록 줄은 쉼(마침표)으로 이어 붙인다.
 */
export function mdToSpeech(md: string): string {
  const lines = md
    .split(/\n+/)
    .map((line) =>
      line
        .replace(/^\s*-\s+/, "")
        // 수식 뒤에 바로 붙은 조사(2 : 3은, 0.75예요)는 띄우지 않는다
        .replace(/\$\$([^$]+)\$\$/g, (_, t: string) => ` ${texToSpeech(t)}`)
        .replace(/\$([^$\n]+)\$/g, (_, t: string) => ` ${texToSpeech(t)}`)
        .replace(/\*\*([^*]+)\*\*/g, "$1")
        .replace(/\*([^*]+)\*/g, "$1")
        // 흘러 들어오는 답을 자른 조각에는 짝 없는 별표·달러가 남을 수 있다
        .replace(/[*$]+/g, "")
        .replace(/`([^`]+)`/g, "$1")
        // 보기 번호 (가)(나) → 가, 나 — 뒤의 조사는 붙여 읽는다("가는", "나가")
        .replace(/\(([가-하])\)/g, " $1")
        // 글 속의 기호 : (비를 나타내는 기호)
        .replace(/기호\s*:\s*/g, "기호 쌍점")
        .replace(/[□]/g, " 네모 ")
        .replace(/[①②③④⑤⑥⑦⑧⑨]/g, (c) => ` ${c.charCodeAt(0) - 0x2460 + 1}번 `)
        // 화살표·특수 기호는 읽지 않는다
        .replace(/[→←↑↓▸✓✗·•~]/g, " ")
        .replace(/÷/g, " 나누기 ")
        .replace(/×/g, " 곱하기 ")
        .replace(/\s*%/g, " 퍼센트")
        // 글로 쓴 분수(3/4)는 "4분의 3"
        .replace(/(\d+)\s*\/\s*(\d+)/g, "$2분의 $1")
        // 글 속의 등호(비율 = 비교하는 양 ÷ 기준량)
        .replace(/\s*=\s*/g, (_m, at: number, all: string) => `${topicOf(all.slice(0, at))} `)
        .trim(),
    )
    .filter(Boolean);
  return tidy(lines.map((l) => (/[.?!,:]$/.test(l) ? l : `${l}.`)).join(" ")).replace(/\.\./g, ".");
}

/**
 * 한 번에 읽을 조각으로 나눈다. 크롬의 음성은 한 번에 15초쯤 넘게 읽으면 끊기므로 문장 단위로,
 * 너무 긴 문장은 쉼표에서 다시 자른다. 빈 조각은 내지 않는다.
 */
export function splitForSpeech(text: string, max = 110): string[] {
  const sentences = text
    .replace(/\s+/g, " ")
    .split(/(?<=[.?!])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const out: string[] = [];
  for (const sentence of sentences) {
    if (sentence.length <= max) {
      out.push(sentence);
      continue;
    }
    let buf = "";
    for (const part of sentence.split(/(?<=,)\s+/)) {
      if (buf && buf.length + part.length + 1 > max) {
        out.push(buf);
        buf = part;
      } else buf = buf ? `${buf} ${part}` : part;
    }
    if (buf) out.push(buf);
  }
  return out;
}

/**
 * 흘러 들어오는 답(스트림)에서 지금 읽어도 되는 앞부분의 끝 자리.
 * 수식(`$…$`)이 열린 채로 끝난 곳이나 문장 중간에서는 자르지 않는다. 읽을 데가 없으면 from을 그대로 돌려준다.
 */
export function speakableUntil(text: string, from: number): number {
  let inMath = false;
  let last = from;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "$") inMath = !inMath;
    if (i < from || inMath) continue;
    if ((ch === "." || ch === "?" || ch === "!" || ch === "\n") && (i + 1 >= text.length || /\s/.test(text[i + 1]))) {
      // 소수점(0.75)은 문장 끝이 아니다 — 뒤가 빈칸일 때만
      last = i + 1;
    }
  }
  return last;
}

/** 말하는 데 걸릴 대략의 시간(ms). 소리를 끄거나 음성이 없는 기기에서 자막을 넘기는 데 쓴다 */
export function readingTimeMs(text: string, rate = 1): number {
  const syllables = text.replace(/\s+/g, "").length;
  return Math.round(Math.max(1200, (syllables * 170) / Math.max(0.5, rate) + 500));
}
