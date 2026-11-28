# 나눠 쓰는 퍼즐 조작 목록

`npm run e2e:puzzles`는 `../recipes.ts`의 `RECIPES`에 더해 이 폴더의 `*.ts` 파일마다 `export default`(키 → 조작)를 합친다.
여러 작가가 동시에 퍼즐을 만들 때 한 파일을 함께 고치지 않도록, 단원마다 파일을 하나씩 만든다(예: `h1-polynomial.ts`).

```ts
import type { Recipe } from "../recipes";
const R: Record<string, Recipe> = {
  "h1-polynomial-operations c:area-model": (c) => c.setSlider(c.slider("가로 길이"), 5),
};
export default R;
```

키가 다른 파일과 겹치면 점검이 멈춘다.
