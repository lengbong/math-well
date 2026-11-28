"use client";

const WEEKS = 12;
const DOW = ["월", "화", "수", "목", "금", "토", "일"];
const key = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const LEVEL_CLASS = ["bg-sunken", "bg-brand-soft", "bg-brand/45", "bg-brand", "bg-brand-deep"];
const levelOfXp = (xp: number) => (xp <= 0 ? 0 : xp < 20 ? 1 : xp < 50 ? 2 : xp < 100 ? 3 : 4);

/** 최근 12주 학습 달력(잔디). 열 = 주(월~일), 진할수록 그날 XP가 많아요. */
export function Heatmap({ days }: { days: Record<string, number> }) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dow = (today.getDay() + 6) % 7; // 월=0
  const start = new Date(today);
  start.setDate(today.getDate() - dow - (WEEKS - 1) * 7);

  const weeks: { date: Date; xp: number; future: boolean }[][] = [];
  for (let w = 0; w < WEEKS; w++) {
    const col = [];
    for (let d = 0; d < 7; d++) {
      const date = new Date(start);
      date.setDate(start.getDate() + w * 7 + d);
      col.push({ date, xp: days[key(date)] ?? 0, future: date > today });
    }
    weeks.push(col);
  }
  const activeDays = weeks.flat().filter((x) => x.xp > 0).length;

  return (
    <div>
      <div className="mw-scroll overflow-x-auto">
        <table className="border-separate border-spacing-[3px]" aria-label={`최근 ${WEEKS}주 학습 달력, ${activeDays}일 공부했어요`}>
          <thead>
            <tr>
              <th className="w-5" />
              {weeks.map((col, i) => {
                const first = col[0].date;
                const showMonth = i === 0 || first.getDate() <= 7;
                return (
                  <th key={i} scope="col" className="h-4 text-left text-[0.65rem] font-normal whitespace-nowrap text-ink-faint">
                    {showMonth ? `${first.getMonth() + 1}월` : ""}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {DOW.map((label, d) => (
              <tr key={label}>
                <th scope="row" className="pr-1 text-right text-[0.65rem] font-normal text-ink-faint">
                  {d % 2 === 0 ? label : <span className="sr-only">{label}</span>}
                </th>
                {weeks.map((col, w) => {
                  const cell = col[d];
                  const label2 = `${cell.date.getMonth() + 1}월 ${cell.date.getDate()}일: ${cell.xp ? `${cell.xp} XP` : "쉬었어요"}`;
                  return (
                    <td key={w} className="p-0">
                      {cell.future ? (
                        <span className="block h-[clamp(0.75rem,3.2vw,1rem)] w-[clamp(0.75rem,3.2vw,1rem)]" aria-hidden />
                      ) : (
                        <span
                          title={label2}
                          aria-label={label2}
                          role="img"
                          className={`block h-[clamp(0.75rem,3.2vw,1rem)] w-[clamp(0.75rem,3.2vw,1rem)] rounded-[3px] ${LEVEL_CLASS[levelOfXp(cell.xp)]} ${
                            key(cell.date) === key(today) ? "outline outline-1 outline-offset-1 outline-ink-faint" : ""
                          }`}
                        />
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-2 flex items-center justify-between gap-2 text-[0.7rem] text-ink-faint">
        <span>{WEEKS}주 동안 {activeDays}일 공부했어요</span>
        <span className="flex items-center gap-1" aria-hidden>
          적게
          {LEVEL_CLASS.map((c) => (
            <span key={c} className={`h-2.5 w-2.5 rounded-[2px] ${c}`} />
          ))}
          많이
        </span>
      </div>
    </div>
  );
}
