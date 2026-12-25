// 영상으로 보기: `npm run e2e:flows -- --only=video`
//
// - 누르기 전에는 유튜브에 아무것도 청하지 않는가
// - 누르면 레슨 안에서 그 영상이 열리고, 다른 것을 누르면 앞의 것은 닫히는가
// - 좁은 폭에서 옆으로 넘치지 않는가
// 진짜 유튜브에는 가지 않는다(빈 화면으로 대신 답한다). 영상이 살아 있는지는 npm run check:videos.
import { LESSON_VIDEOS } from "../../../src/content/videos";
import { BASE, collectErrors, newContext, settle } from "../lib.mjs";
import type { Page } from "../recipes";
import { overflowX, type FlowEnv } from "./env";

const LESSON = "e6-ratio";

export default async function video({ browser, origin, check, shot, errors }: FlowEnv) {
  await check("영상으로 보기: 눌렀을 때만 레슨 안에서 하나씩 열린다", async (notes) => {
    const { context } = await newContext(browser, { width: 320 });
    const asked: string[] = [];
    await context.route(/youtube/, (r: { request: () => { url: () => string }; fulfill: (o: object) => Promise<void> }) => {
      asked.push(r.request().url());
      return r.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html><title>영상</title>" });
    });
    const page: Page = await context.newPage();
    collectErrors(page, errors);
    await page.goto(`${origin}${BASE}/concept/${LESSON}/`);
    const box = page.locator("#videos");
    await box.waitFor({ timeout: 20000 });
    await settle(page);
    if (asked.length) notes.push(`누르기 전에 유튜브에 청함: ${asked[0]}`);

    const [first, second] = LESSON_VIDEOS[LESSON];
    const buttons = box.locator("button[aria-expanded]");
    if ((await buttons.count()) !== 3) notes.push(`영상 단추가 ${await buttons.count()}개`);
    const playing = async () => (await box.locator("iframe").evaluateAll((els: Element[]) => els.map((e) => (e as HTMLIFrameElement).src))) as string[];
    for (const [i, v] of [first, second].entries()) {
      await buttons.nth(i).click();
      const on = await playing();
      if (on.length !== 1 || !on[0].includes(`/embed/${v.id}?`)) notes.push(`${i + 1}째를 눌렀는데 열린 영상: ${on.join(", ") || "없음"}`);
    }
    const over = await overflowX(page);
    if (over > 0) notes.push(`옆으로 ${over}px 넘침`);
    await shot(page, "video-open");
    await buttons.nth(1).click();
    if ((await playing()).length) notes.push("닫았는데 영상이 남음");
    await context.close();
  });
}
