/** Md와 같은 토큰: $수식$ | **굵게** | *기울임* | `코드` */
const TOKEN = /(\$[^$\n]+\$|\*\*[^*\n]+\*\*|\*[^*\n]+\*|`[^`\n]+`)/;

/**
 * 수식 바로 뒤에 붙은 쉼표·마침표·물음표(뒤에 빈칸이나 글 끝이 올 때만).
 * 느낌표는 수식 안에 들어가면 계승(5!)으로 읽히니 옮기지 않는다.
 */
const TRAIL = /^[,.?]+(?=\s|$)/;

/**
 * 긴 수식 바로 뒤의 문장 부호를 수식 안으로 옮긴다: "$a + b = c$," → "$a + b = c,$".
 * KaTeX 수식은 앞뒤에서 줄이 바뀔 수 있어서, 줄 끝에 걸린 긴 식 뒤의 쉼표가 다음 줄 맨 앞에 혼자 떨어진다.
 * 수식 안으로 들어간 부호는 식의 마지막 글자와 한 덩어리라 함께 줄을 바꾼다.
 * 짧은 식은 붙은 말과 함께 묶이니(Md·말풍선이 따로 묶는다) isLong이 참인 것만 옮긴다 — 글자 부호가 그대로 남는다.
 * group(tex): 옮기기 전 식을 감쌀 모양 — 말풍선은 짧은 식을 {…}로 감싸 식 속에서 줄이 바뀌지 않게 한다.
 */
export function tuckPunct(text: string, isLong: (word: string) => boolean, group: (tex: string) => string = (tex) => tex): string {
  if (!text.includes("$")) return text;
  const parts = text.split(TOKEN);
  for (let i = 1; i < parts.length; i += 2) {
    const tok = parts[i];
    const after = parts[i + 1] ?? "";
    if (!tok.startsWith("$")) continue;
    const punct = TRAIL.exec(after)?.[0];
    if (!punct || !isLong(tok + punct)) continue;
    parts[i] = "$" + group(tok.slice(1, -1)) + punct + "$";
    parts[i + 1] = after.slice(punct.length);
  }
  return parts.join("");
}
