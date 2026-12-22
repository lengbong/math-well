// 흐름 점검 조각들이 함께 쓰는 것. scripts/e2e/flows.ts 가 scripts/e2e/flows/*.ts 를 모아 돌린다.
//
// 새 흐름을 더하려면 scripts/e2e/flows/<이름>.ts 에 `export default async function (env: FlowEnv) { … }` 를 둔다.
// 그 조각만 돌리기: npm run e2e:flows -- --only=<이름>   (기존 흐름은 --only=core)
//
// 점검(check)은 서로 기대지 않게 쓴다: --retry는 조각을 새로 열고 실패한 점검만 다시 한다.
import type { Page } from "../recipes";

export interface FlowEnv {
  /** 띄워 둔 브라우저. 조각마다 자기 context를 열고 닫는다 */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Playwright는 전역 설치라 타입이 없다(recipes.ts와 같다)
  browser: any;
  /** 정적 서버 주소(http://127.0.0.1:포트). 앱은 `${origin}${BASE}/` 아래에 있다 */
  origin: string;
  /** 점검 하나. notes에 넣은 문장이 문제로 적힌다(비어 있으면 통과) */
  check: (name: string, run: (notes: string[]) => Promise<void>) => Promise<void>;
  /** 이 화면을 따로 찍어 둔다(--shots일 때만). 문제를 적는 순간 열려 있는 화면은 저절로 찍힌다 */
  shot: (page: Page, label: string) => Promise<void>;
  /** collectErrors(page, errors)로 모으는 콘솔·네트워크 오류. 일부러 오류를 내는 점검에서는 쓰지 않는다 */
  errors: string[];
}

/** 문서가 화면보다 넓어 옆으로 밀리는지(px). innerWidth로 재면 안 된다: isMobile 창에서는 넘친 만큼 innerWidth도 함께 커져 늘 0이 된다 */
export const overflowX = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
