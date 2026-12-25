// 함께 볼 영상이 아직 재생되는지: `npm run check:videos` (인터넷 필요 — 배포 검사에는 넣지 않는다)
// 유튜브 oEmbed가 404면 지워졌거나 비공개, 401·403이면 다른 사이트에서 재생이 막힌 영상이다.
import { LESSON_VIDEOS } from "../src/content/videos";

const where = new Map<string, string[]>();
for (const [concept, vs] of Object.entries(LESSON_VIDEOS)) for (const v of vs) where.set(v.id, [...(where.get(v.id) ?? []), concept]);

async function status(id: string): Promise<number> {
  const url = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`;
  for (let i = 0; i < 3; i++) {
    const s = await fetch(url, { signal: AbortSignal.timeout(20_000) }).then((r) => r.status, () => 0);
    if (s >= 200 && s < 500 && s !== 429) return s;
    await new Promise((r) => setTimeout(r, 2000 * (i + 1)));
  }
  return 0;
}

async function main() {
  const queue = [...where.keys()];
  const dead: string[] = [];
  const unknown: string[] = [];
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      for (let id = queue.pop(); id; id = queue.pop()) {
        const s = await status(id);
        if (s !== 200) (s ? dead : unknown).push(`${id} (${s || "응답 없음"}) — ${where.get(id)!.join(", ")}`);
      }
    }),
  );
  for (const d of dead) console.error(`✗ 재생 안 됨: ${d}`);
  for (const u of unknown) console.error(`? 확인하지 못함: ${u}`);
  if (dead.length || unknown.length) process.exit(1);
  console.log(`✓ 영상 ${where.size}개 모두 재생할 수 있음`);
}
main();
