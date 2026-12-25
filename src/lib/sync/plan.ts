/**
 * 기기 간 맞추기에서 프로필 목록을 어떻게 맞출지 정한다(순수 함수).
 *
 * 서버에는 아이 프로필마다 한 줄이 있다. 지운 아이는 줄을 없애지 않고 "지움" 표시를 남긴다 —
 * 줄이 그냥 없으면 다른 기기가 "아직 올리지 않은 아이"로 보고 되살리기 때문이다.
 * known은 이 기기가 지난번까지 서버와 맞춘 적 있는 아이들이다. 그 아이가 이 기기 목록에서 사라졌으면 여기서 지운 것이다.
 */
import type { Profile } from "@/lib/progress/profiles";

export interface RemoteRow {
  profile_id: string;
  profile: unknown;
  data: unknown;
  replaced_at: number;
  deleted: boolean;
}

export interface SyncPlan {
  /** 서버에만 있는 아이 → 이 기기에 더한다 */
  addLocal: Profile[];
  /** 양쪽에 있는데 서버 쪽 정보가 더 새롭다 → 이 기기의 이름·학년·색을 고친다 */
  updateLocal: Profile[];
  /** 다른 기기에서 지운 아이 → 이 기기에서도 지운다 */
  removeLocal: string[];
  /** 이 기기에서 지운 아이 → 서버에 지움 표시를 한다 */
  tombstone: string[];
  /** 기록을 맞출 아이(양쪽에 있거나, 이 기기에만 있거나, 서버에서 새로 온) */
  records: string[];
  /** 이 기기 쪽 정보가 더 새롭거나 서버에 없는 아이(기록과 함께 프로필 정보도 올린다) */
  pushProfile: string[];
}

const GRADES = ["e5", "e6", "m1", "m2", "m3", "h1", "h2", "h3"];
const COLORS = ["brand", "number", "algebra", "function", "geometry", "data"];

/** 서버에서 온 프로필 정보를 검사해 옮긴다. 모양이 아니면 null */
export function parseProfile(id: string, raw: unknown): Profile | null {
  if (typeof raw !== "object" || raw === null) return null;
  const p = raw as Record<string, unknown>;
  if (typeof p.name !== "string" || !p.name.trim() || !GRADES.includes(p.grade as string)) return null;
  const year = Number(p.gradeYear);
  return {
    id,
    name: p.name.trim().slice(0, 10),
    grade: p.grade as Profile["grade"],
    gradeYear: Number.isFinite(year) && year > 2000 && year < 3000 ? year : new Date().getFullYear(),
    color: (COLORS.includes(p.color as string) ? p.color : "brand") as Profile["color"],
    createdAt: typeof p.createdAt === "string" ? p.createdAt : new Date().toISOString(),
    editedAt: Number.isFinite(Number(p.editedAt)) ? Number(p.editedAt) : 0,
  };
}

export function planSync(local: readonly Profile[], remote: readonly RemoteRow[], known: readonly string[]): SyncPlan {
  const plan: SyncPlan = { addLocal: [], updateLocal: [], removeLocal: [], tombstone: [], records: [], pushProfile: [] };
  const mine = new Map(local.map((p) => [p.id, p]));
  const seen = new Set<string>();
  for (const row of remote) {
    const id = row.profile_id;
    seen.add(id);
    const here = mine.get(id);
    if (row.deleted) {
      if (here) plan.removeLocal.push(id);
      continue;
    }
    const there = parseProfile(id, row.profile);
    if (!here) {
      // 맞춘 적 있는 아이가 이 기기에서 사라졌다 = 여기서 지웠다. 처음 보는 아이면 다른 기기에서 만든 것이다
      if (known.includes(id)) plan.tombstone.push(id);
      else if (there) {
        plan.addLocal.push(there);
        plan.records.push(id);
      }
      continue;
    }
    plan.records.push(id);
    if (!there || (here.editedAt ?? 0) > (there.editedAt ?? 0)) plan.pushProfile.push(id);
    else if ((there.editedAt ?? 0) > (here.editedAt ?? 0)) plan.updateLocal.push({ ...there, createdAt: here.createdAt });
  }
  for (const p of local) {
    if (seen.has(p.id)) continue;
    plan.records.push(p.id);
    plan.pushProfile.push(p.id);
  }
  return plan;
}
