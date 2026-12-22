/**
 * 수식을 그리는 KaTeX(gzip 82KB)를 언제 갖고 있는가 — 서버 쪽.
 * 빌드 때의 화면 그리기, Vitest, scripts/의 사진첩은 처음부터 갖고 있어 수식을 바로 그린다.
 * 브라우저에서는 package.json의 imports("#katex-engine")가 engine.browser.ts를 대신 고른다.
 */
import katex from "katex";

export interface KatexEngine {
  /** 지금 갖고 있으면 그 자리에서 그린다. 아직이면 null */
  now: () => typeof katex | null;
  /** 받아 온다(이미 있으면 바로 끝난다). 못 받으면 실패로 알린다 — 다시 부르면 다시 받는다 */
  load: () => Promise<void>;
  /** 화면에 식이 있으니 될 때까지 받는다(못 받으면 잠시 뒤나 다시 연결됐을 때 또 받는다) */
  want: () => void;
  /** 받아 왔을 때 알려 달라고 한다. 돌려준 함수로 그만둔다 */
  subscribe: (onChange: () => void) => () => void;
}

export const engine: KatexEngine = {
  now: () => katex,
  load: async () => {},
  want: () => {},
  subscribe: () => () => {},
};
