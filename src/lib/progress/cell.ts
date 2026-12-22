/**
 * 여러 탭이 함께 쓰는 저장 칸 하나.
 *
 * 탭마다 값을 통째로 들고 있다가 통째로 쓰면, 나중에 쓴 탭이 그 사이 다른 탭이 한 것을 지운다. 그래서
 *  1) 고치기 전에 늘 저장된 값을 먼저 읽는다. 내가 마지막으로 읽거나 쓴 값과 다르면 다른 탭이 고친 것이다.
 *  2) 고친 "결과"가 아니라 고치는 "동작"(Change)을 그 값에 적용해서 쓴다. 같은 문제를 두 탭에서 풀어도 한 번만 세어진다.
 *  3) 쓰지 못한 동작(저장 공간이 가득 참)은 모아 두었다가 새로 읽은 값 위에 다시 한다.
 *
 * 들고 있는 값이 어떤 모양인지, 두 값을 어떻게 맞추는지는 Spec이 정한다.
 */
import { keepBroken, readItem, writeRecord } from "./storage";

/** 값을 고치는 동작. 바꿀 것이 없으면 받은 값을 그대로 돌려준다. 다시 할 수 있어야 하니 때(날짜)는 바깥에서 정해 온다. */
export type Change<T> = (value: T) => T;

export interface CellSpec<T> {
  empty: () => T;
  encode: (value: T) => string;
  /** 읽을 수 없으면 null(던져도 된다). 일부만 읽었으면 lossy(원래 값을 따로 남겨 둔다) */
  decode: (raw: string) => { value: T; lossy?: boolean } | null;
  /**
   * 다른 탭이 쓴 값(theirs)을 내 값(mine)과 맞춘다. unsaved는 mine에는 했지만 저장하지 못한 동작이다.
   * 저장된 값을 고칠 것이 없으면 theirs를 그대로 돌려준다(그러면 다시 쓰지 않는다).
   */
  combine: (mine: T, theirs: T, unsaved: readonly Change<T>[]) => T;
}

export class Cell<T> {
  /** 지금 묶인 칸. null이면 저장하지 않고 들고만 있는다(아이를 고르기 전, 지운 아이의 화면) */
  key: string | null = null;
  value: T;
  /** 마지막으로 읽거나 쓴 저장값. undefined = 아직 읽지 못함 */
  private raw: string | null | undefined;
  /** 저장하지 못한 동작들 */
  private unsaved: Change<T>[] = [];
  /** 들고 있는 값이 저장된 값과 달라 다시 써야 한다 */
  private dirty = false;
  /** 아무것도 하지 않은 처음 값(저장할 것이 있는지 가리려고) */
  private blank: T;

  constructor(private readonly spec: CellSpec<T>) {
    this.value = this.blank = spec.empty();
  }

  /** 이 칸을 새로 연다. 들고 있던 값은 놓고 저장된 값(없으면 빈 값)으로 시작한다. */
  open(key: string) {
    this.close();
    this.key = key;
    const raw = readItem(key);
    this.raw = raw;
    const got = raw ? this.read(raw) : null;
    if (got) this.value = got.value;
  }

  /** 칸에서 손을 뗀다. 이 뒤로는 아무것도 쓰지 않는다. */
  close() {
    this.key = null;
    this.raw = undefined;
    this.settled();
    this.value = this.blank = this.spec.empty();
  }

  /** 다른 탭이 고친 것이 있으면 받아들인다. 들고 있는 값이 바뀌었으면 true */
  pull(): boolean {
    if (!this.key) return false;
    const raw = readItem(this.key);
    if (raw === undefined || raw === this.raw) return false;
    this.raw = raw;
    const got = raw ? this.read(raw) : null;
    if (!got) {
      // 칸이 사라졌거나(브라우저 데이터 지우기) 깨졌다. 들고 있는 값이 마지막 사본이니 그대로 두고, 다음에 쓸 때 되살린다.
      this.dirty = this.value !== this.blank;
      return false;
    }
    this.value = this.spec.combine(this.value, got.value, this.unsaved);
    if (this.value === got.value) this.settled();
    else this.save();
    return true;
  }

  /** 고친다: 먼저 받아들이고, 동작을 하고, 쓴다. 동작으로 값이 바뀌었으면 true */
  change(run: Change<T>): boolean {
    this.pull();
    const next = run(this.value);
    if (next === this.value) return false;
    this.value = next;
    if (this.key && !this.save()) this.unsaved.push(run);
    return true;
  }

  /** 들고 있는 값 그대로 다른 칸으로 옮겨 간다(손님 기록 → 아이 기록). 그 칸에 이미 값이 있으면 맞춘다. 저장까지 되었으면 true */
  moveTo(key: string): boolean {
    this.pull();
    this.key = key;
    this.raw = undefined;
    this.dirty = this.value !== this.blank;
    this.pull();
    this.flush();
    return !this.dirty;
  }

  /** 쓰지 못한 것이 남아 있거나 저장된 칸이 사라졌으면 들고 있는 값을 다시 쓴다 */
  flush() {
    if (this.dirty) this.save();
  }

  private settled() {
    this.unsaved = [];
    this.dirty = false;
  }

  private read(raw: string) {
    let got: ReturnType<CellSpec<T>["decode"]> = null;
    try {
      got = this.spec.decode(raw);
    } catch {
      /* JSON이 아님 */
    }
    if (this.key && (!got || got.lossy)) keepBroken(this.key, raw);
    return got;
  }

  private save(): boolean {
    if (!this.key) return true;
    const raw = this.spec.encode(this.value);
    this.dirty = !writeRecord(this.key, raw);
    if (this.dirty) return false;
    this.raw = raw;
    this.settled();
    return true;
  }
}
