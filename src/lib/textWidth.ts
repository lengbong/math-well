/**
 * 글 너비 어림(한글 한 글자 = 1, 아주 대강) — 말풍선 배치와 글 속 수식 묶기가 함께 쓴다.
 * 단위 테스트는 src/story/layout.test.ts 에 있다.
 */

// KaTeX 글자는 둘레 글자의 1.21배 크기로 그려진다 — 아래 수는 그것까지 셈한 둘레 글자 기준 너비
const OPS = new Set(["+", "-", "=", "<", ">", "\u2212", "\u00d7", "\u00f7", "\u2260", "\u2264", "\u2265"]);
const OP_CMDS = /^\\(neq|ne|le|leq|ge|geq|lt|gt|times|div|pm|mp|cdot|approx|equiv|sim|to|rightarrow|Rightarrow|leftarrow|iff|in|notin|subset|subseteq|cup|cap)$/;
const SPACE_CMDS: Record<string, number> = { "\\,": 0.17, "\\:": 0.22, "\\;": 0.28, "\\ ": 0.3, "\\quad": 1, "\\qquad": 2, "\\!": 0 };
const FUNC_CMDS = /^\\(sin|cos|tan|log|ln|lim|max|min|exp|det|sec|csc|cot)$/;

/** 글자 하나의 너비 */
const charWidth = (ch: string) =>
  /[\u1100-\u11ff\u3130-\u318f\uac00-\ud7a3\u4e00-\u9fff]/.test(ch) ? 1 : ch === " " ? 0.3 : /[A-Za-z0-9]/.test(ch) ? 0.58 : /[.,!?·:;'"()[\]~\-]/.test(ch) ? 0.35 : 0.8;

/** { … } 묶음 하나를 읽는다(괄호가 없으면 한 글자/명령) → [내용, 다음 위치] */
function group(tex: string, i: number): [string, number] {
  while (tex[i] === " ") i++;
  if (tex[i] === "{") {
    let depth = 0;
    for (let j = i; j < tex.length; j++) {
      if (tex[j] === "{") depth++;
      else if (tex[j] === "}" && --depth === 0) return [tex.slice(i + 1, j), j + 1];
    }
    return [tex.slice(i + 1), tex.length];
  }
  if (tex[i] === "\\") {
    const m = /^\\([a-zA-Z]+|.)/.exec(tex.slice(i));
    return [m ? m[0] : "\\", i + (m ? m[0].length : 1)];
  }
  return [tex[i] ?? "", i + 1];
}

/** 수식이 차지할 너비(한글 한 글자 = 1, 아주 대강). 분수는 위·아래 중 긴 쪽, 첨자는 작게 */
export function mathWidth(tex: string): number {
  let w = 0;
  let i = 0;
  while (i < tex.length) {
    const ch = tex[i];
    if (ch === "^" || ch === "_") {
      const [g, j] = group(tex, i + 1);
      w += mathWidth(g) * 0.7;
      i = j;
    } else if (ch === "{") {
      const [g, j] = group(tex, i);
      w += mathWidth(g);
      i = j;
    } else if (ch === "}" || ch === "&") {
      i++;
    } else if (ch === "\\") {
      const [cmd, j] = group(tex, i);
      i = j;
      if (/^\\[dt]?frac$/.test(cmd)) {
        const [a, k] = group(tex, i);
        const [b, l] = group(tex, k);
        w += Math.max(mathWidth(a), mathWidth(b)) * 0.75 + 0.2;
        i = l;
      } else if (cmd === "\\sqrt") {
        const [a, k] = group(tex, i);
        w += mathWidth(a) + 0.7;
        i = k;
      } else if (/^\\(text|mathrm|textbf|mathbf|operatorname)$/.test(cmd)) {
        const [a, k] = group(tex, i);
        for (const c of a) w += charWidth(c);
        i = k;
      } else if (/^\\(left|right|displaystyle|bigl|bigr|Bigl|Bigr)$/.test(cmd)) {
        // 크기·괄호 짝 명령은 다음 기호에 맡긴다
      } else if (cmd in SPACE_CMDS) w += SPACE_CMDS[cmd];
      else if (OP_CMDS.test(cmd)) w += 1.5;
      else if (FUNC_CMDS.test(cmd)) w += (cmd.length - 1) * 0.55 + 0.2;
      else w += 0.65;
    } else if (ch === " ") {
      i++;
    } else {
      // 맨 앞·여는 괄호·연산 기호 뒤의 -는 부호(양옆 여백 없음)
      const unary = (ch === "-" || ch === "\u2212") && /^$|[-+=<>(,[{\u2212]$/.test(tex.slice(0, i).trimEnd().slice(-1));
      w += unary ? 0.95 : OPS.has(ch) ? 1.5 : ch === "," ? 0.5 : /[()[\]|]/.test(ch) ? 0.45 : 0.62;
      i++;
    }
  }
  return w;
}

/** 말풍선 글의 너비 어림(한글 한 글자 = 1). 수식은 그려질 너비로, 라틴 글자·숫자·빈칸은 좁게 센다 */
export function textWidth(text: string): number {
  let w = 0;
  for (const part of text.split(/(\$[^$]*\$)/)) {
    if (part.length > 2 && part.startsWith("$") && part.endsWith("$")) w += mathWidth(part.slice(1, -1));
    else for (const ch of part.replace(/\*/g, "")) w += ch === "\n" ? 0 : charWidth(ch);
  }
  return w;
}
