/**
 * 수학우물의 콘텐츠 계약(contract).
 * 모든 개념·레슨·위젯·문제는 이 파일의 타입을 따른다. 바꿀 때는 docs/DESIGN.md도 같이 고친다.
 */
import type { ComponentType } from "react";

/* ───────── 교육과정 좌표 ───────── */

/** 초6 ~ 고3. 고등은 2022 개정 교육과정 과목을 학년에 대응시킨다. */
export type GradeId = "e6" | "m1" | "m2" | "m3" | "h1" | "h2" | "h3";

/** 6년을 관통하는 다섯 갈래. 개념 지도의 세로 줄(레인)이 된다. */
export type StrandId = "number" | "algebra" | "function" | "geometry" | "data";

/* ───────── 개념 그래프 ───────── */

export interface Concept {
  /** `${grade}-${kebab}` 형식. 예: "m1-linear-equation". 레슨 파일 이름과 같다. */
  id: string;
  title: string;
  grade: GradeId;
  strand: StrandId;
  /** 교과서 단원 이름. 예: "일차방정식" */
  unit: string;
  /** 한 문장 요약(지도 카드와 튜터 맥락에 쓰임). */
  summary: string;
  /** 이 개념을 이해하려면 먼저 알아야 하는 개념 id들(바로 아래 단계만). */
  prereqs: string[];
  /** "이걸 왜 배워?"에 대한 한 줄 답. */
  why?: string;
  /** 고등 과목 이름. 예: "공통수학1", "미적분Ⅰ" */
  course?: string;
}

/* ───────── 레슨 ───────── */

/** 본문 블록. text/callout의 md는 **굵게**, *기울임*, `$인라인 수식$`, 줄바꿈을 지원한다. */
export type Block =
  | { type: "text"; md: string }
  | { type: "math"; tex: string }
  | {
      type: "widget";
      /** src/widgets/<이름>.tsx 의 파일 이름 */
      widget: string;
      params?: Record<string, unknown>;
      caption?: string;
    }
  | {
      type: "callout";
      /** idea=핵심, warn=자주 하는 실수, story=실생활 이야기, history=수학사 */
      tone: "idea" | "warn" | "story" | "history";
      title?: string;
      md: string;
    }
  | {
      type: "check";
      question: Question;
      /**
       * 기록 키(선택). 없으면 블록의 자리(`<단계 id>.<블록 번호>`)가 키다.
       * 이미 공개된 레슨에서 이 문제 앞에 블록을 넣거나 순서를 바꿀 때, **옮기기 전의 자리**를 적어 두면
       * 아이들의 풀이·오답 기록이 이어진다(예: `key: "split.3"`). 새 문제에는 쓰지 않는다.
       */
      key?: string;
    }
  | { type: "reveal"; label: string; blocks: Block[] }
  | {
      /** 움직이는 그림 시범: ▶로 재생하는 짧은 애니메이션. 공식보다 먼저 원리를 보여 준다(docs/VISUALS.md) */
      type: "anim";
      /** src/anims/<이름>.tsx 의 파일 이름 */
      anim: string;
      params?: Record<string, unknown>;
      caption?: string;
    };

export interface LessonStep {
  id: string;
  title: string;
  blocks: Block[];
}

/**
 * "왜?" 파고들기 나무. 답을 읽고도 궁금하면 children으로 더 내려가고,
 * 바닥에 닿으면 leadsTo(더 기초 개념) 또는 AI 튜터로 이어진다.
 */
export interface WhyNode {
  id: string;
  question: string;
  answer: Block[];
  children?: WhyNode[];
  /** 이 질문의 뿌리가 되는 더 기초 개념 id */
  leadsTo?: string;
}

/* ───────── 문제 ───────── */

interface QuestionBase {
  /** md 형식 */
  prompt: string;
  /** 정답 확인 뒤 보여 줄 풀이(md) */
  explain: string;
  /** 틀리거나 요청할 때 하나씩 열리는 힌트(md). 답을 바로 주지 않는다. */
  hints?: string[];
}

/**
 * 문제 그림: 문제 글과 답하는 곳 사이에 놓이는 정지 그림(고르기·수 입력 문제만).
 * 움직이는 그림의 한 장면을 그대로 쓰거나, 그 문제만을 위한 정지 그림 모듈(`duration: 0`, 이름은 `<학년>Fig…`)을 만든다.
 * 그림은 문제 글의 조건과 꼭 맞게(좌표를 계산해서) 그리고, **답을 알려 주지 않는다** — 묻는 값은 물음표로.
 */
export interface QuestionFigure {
  /** src/anims/<이름>.tsx 의 파일 이름 */
  anim: string;
  /** 보여 줄 시각(초). 없으면 그 그림의 meta.still */
  t?: number;
  params?: Record<string, unknown>;
  /** 그림을 못 보는 학생을 위한 글 설명(필수, 보통 글 — 수식 기호 없이). 문제 글에 없는 값·답을 말하지 않는다 */
  alt: string;
}

export type Question =
  | (QuestionBase & { kind: "choice"; choices: string[]; answer: number; figure?: QuestionFigure })
  | (QuestionBase & {
      kind: "numeric";
      answer: number;
      /** 허용 오차(기본 0) */
      tolerance?: number;
      unit?: string;
      figure?: QuestionFigure;
    })
  | (QuestionBase & {
      /** 위젯을 직접 조작해 목표 상태를 만드는 퍼즐 */
      kind: "puzzle";
      widget: string;
      params?: Record<string, unknown>;
      /** 위젯이 onState로 알려 준 상태가 목표를 달성했는지 */
      goal: (state: unknown) => boolean;
    });

export interface Challenge {
  id: string;
  title: string;
  /** 1=몸풀기, 2=도전, 3=보스 */
  level: 1 | 2 | 3;
  question: Question;
}

export interface Lesson {
  conceptId: string;
  /**
   * 실생활·이야기로 여는 도입. comic이 있으면 만화가 이야기를 맡고, md는 만화 아래·위젯 위에 붙는
   * 한두 문장의 안내가 된다(이야기를 되풀이하지 않는다).
   */
  hook: { title: string; md: string; widget?: { widget: string; params?: Record<string, unknown> }; comic?: ComicPanel[] };
  /** 3~6단계. 각 단계는 "만져 보기 → 알아채기 → 말로 정리" 흐름을 권장 */
  steps: LessonStep[];
  whys: WhyNode[];
  challenges: Challenge[];
  /** 마무리 컷(1~2컷): 단계를 모두 마치면 도입 만화의 질문이 풀린다 */
  outro?: ComicPanel[];
  /** 한 장 정리 카드: 단계를 마치면 보이고, 익히면 도감에 모인다 */
  summary?: LessonSummary;
}

/** 함께 볼 유튜브 영상(src/content/videos.ts) */
export interface LessonVideo {
  /** 유튜브 영상 id(주소의 v= 뒤 11글자) */
  id: string;
  title: string;
  channel: string;
  seconds: number;
}

/** 한 장 정리 카드 */
export interface LessonSummary {
  /** 핵심 그림 = 움직이는 그림의 한 장면(t가 없으면 그 그림의 meta.still) */
  picture: { anim: string; t?: number; params?: Record<string, unknown> };
  /** 핵심 식(TeX, 선택) */
  tex?: string;
  /** 한 줄 정리(md, 40자 안팎) */
  line: string;
}

/* ───────── 이야기(만화) ───────── */

/**
 * 고정 친구 넷. 학년에 따라 모습이 자란다(초6 → 중학생 → 고등학생) — 모습은 레슨 학년으로 정해진다.
 * 민서(차분·꼼꼼), 준호(성급·장난 — 그럴듯한 틀린 생각을 자주 말한다), 하린(호기심·질문), 도윤(운동·생활 속 수학).
 */
export const FRIEND_IDS = ["minseo", "junho", "harin", "doyun"] as const;
export type FriendId = (typeof FRIEND_IDS)[number];
/** 잠깐 나오는 사람들. 누구인지는 ComicActor.name 이름표로 적는다(예: "아르키메데스", "가게 주인") */
export const GUEST_IDS = ["teacher", "parent", "grandparent", "kid", "clerk", "chef", "worker", "athlete", "scientist", "scholar", "seonbi"] as const;
export type GuestId = (typeof GUEST_IDS)[number];
/** pago = 길잡이 두더지 '파고' */
export type ActorId = FriendId | GuestId | "pago";
export const MOODS = ["neutral", "happy", "surprised", "thinking", "worried", "proud"] as const;
export type Mood = (typeof MOODS)[number];
/** peek은 파고만(칸 아래 가장자리에서 빼꼼) */
export const POSES = ["stand", "point", "think", "cheer", "peek"] as const;
export type Pose = (typeof POSES)[number];
export const SCENE_IDS = ["plain", "home", "kitchen", "classroom", "street", "shop", "park", "sports", "outdoors", "night", "lab", "workshop"] as const;
export type SceneId = (typeof SCENE_IDS)[number];
/** 만화 소품. 레슨에만 필요한 그림은 소품 대신 움직이는 그림의 한 장면({ anim })을 쓴다 */
export const PROP_IDS = [
  "cup", "bottle", "pizza", "cake", "apple", "coin", "bill", "phone", "calculator", "ruler", "protractor", "compass",
  "map", "clock", "calendar", "dice", "cards", "ball", "bicycle", "car", "bus", "building", "tree", "ladder", "box",
  "book", "barChart", "pieChart", "graph", "scale", "thermometer", "trophy", "flag", "paper", "pencil",
] as const;
export type PropId = (typeof PROP_IDS)[number];

export interface ComicActor {
  who: ActorId;
  mood?: Mood;
  pose?: Pose;
  /** 손님 이름표 */
  name?: string;
}

export interface ComicLine {
  who: ActorId;
  /** 말 한마디(md 한 줄 — **굵게**, $수식$). 45자 안팎 */
  text: string;
  /** say=말(기본), think=생각 풍선, shout=외침 */
  kind?: "say" | "think" | "shout";
}

export type ComicProp =
  | {
      item: PropId;
      /** 같은 물건 여러 개(1~12) */
      count?: number;
      /** 물건 옆 작은 글(예: "2컵") */
      label?: string;
    }
  /** 움직이는 그림의 한 장면(t가 없으면 meta.still) */
  | { anim: string; t?: number; params?: Record<string, unknown> };

/** 만화 한 칸. 사람은 1~3명(왼쪽부터), 말풍선은 0~2개(읽는 순서) */
export interface ComicPanel {
  scene?: SceneId;
  actors: ComicActor[];
  lines?: ComicLine[];
  prop?: ComicProp;
  /** 해설 상자(예: "다음 날,"), 20자 안팎 */
  narration?: string;
}

/* ───────── 움직이는 그림 ───────── */

export interface AnimChapter {
  /** 이 장면이 시작하는 시각(초). 첫 장면은 0 */
  at: number;
  /** 장면 자막(md 한 줄, $수식$ 가능) */
  caption: string;
}

export interface AnimMeta {
  /** 무엇을 보여 주는지 한 줄(화면 낭독기·목록) */
  title: string;
  strand: StrandId;
  /** 전체 길이(초). 0이면 정지 그림(만화 소품·정리 카드·문제 그림 전용, 본문 블록에는 못 쓴다) */
  duration: number;
  /** 장면들(at 오름차순). 정지 그림이면 [] */
  chapters: AnimChapter[];
  /** 정리 카드·만화 소품에 쓰는 정지 시각(기본 duration) */
  still?: number;
  /** 논리 크기 [가로, 세로](SVG viewBox). 기본 [480, 300] */
  size?: [number, number];
}

/** 장면은 시각 t(초)만으로 그리는 순수 함수다 — 상태·effect·무작위를 쓰지 않는다 */
export interface AnimProps<P = Record<string, unknown>> {
  t: number;
  params?: P;
}

/** src/anims/<이름>.tsx 는 default로 장면 컴포넌트(SVG 조각)를, named로 meta를 내보낸다 */
export interface AnimModule {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  default: ComponentType<AnimProps<any>>;
  meta: AnimMeta;
}

/* ───────── 위젯 ───────── */

export interface WidgetProps<P = Record<string, unknown>, S = unknown> {
  params?: P;
  /** 상태가 바뀔 때마다 호출(퍼즐 판정과 튜터 맥락에 쓰임). 직렬화 가능한 값만. */
  onState?: (state: S) => void;
}

export interface WidgetMeta {
  title: string;
  description: string;
  strand: StrandId;
  /** 실험실(/lab) 목록에 보일지 */
  lab?: boolean;
}

/** src/widgets/<이름>.tsx 는 default로 컴포넌트를, named로 meta를 내보낸다. */
export interface WidgetModule {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  default: ComponentType<WidgetProps<any, any>>;
  meta: WidgetMeta;
}

/* ───────── 선생님과 함께(수업 대본) ───────── */

/**
 * 선생님 한마디. 문자열이면 자막과 소리가 같은 글(md — 수식은 `$…$`, 소리는 한국어 읽기로 바꿔 읽는다).
 * 소리를 따로 정하려면 `{ md, say }` — 예: 자막 "$2 : 3$", 소리 "이 대 삼".
 */
export type TeacherLine = string | { md: string; say?: string };

/** 단계 안 블록 하나에 대한 선생님의 말. 없는 칸은 블록 내용으로 자동으로 채운다(lib/teacher/plan.ts) */
export interface TeacherBlockCue {
  /** 이 블록을 칠판에 꺼내며 하는 말. 없으면: 글·강조 상자·수식은 그대로 읽고, 위젯·움직이는 그림은 caption, 문제는 prompt */
  say?: TeacherLine[];
  /** (위젯·움직이는 그림) 아이가 직접 만지거나 ▶를 누른 뒤 */
  onTouch?: TeacherLine[];
  /** (문제) 맞혔을 때. 없으면 "맞았어요" + 풀이 */
  onSolve?: TeacherLine[];
  /** (문제) 틀렸을 때마다. 없으면 기본 격려를 돌아가며 */
  onMiss?: TeacherLine[];
}

export interface TeacherStepCue {
  /** 단계를 열며 */
  intro?: TeacherLine[];
  /** 블록 번호(0부터, 그 단계의 blocks 순서) → 말 */
  blocks?: Record<number, TeacherBlockCue>;
  /** 마지막 블록 뒤, "다음 단계"를 누르기 전에 */
  outro?: TeacherLine[];
}

/**
 * 3D 선생님이 레슨을 진행하는 대본. `src/content/teacher/<conceptId>.ts`, `export default`.
 * 대본이 있는 레슨에만 "선생님과 함께" 단추가 생긴다. 쓰는 법은 docs/TEACHER.md.
 */
export interface TeacherScript {
  conceptId: string;
  /** 3D 교실 칠판에 써 둘 줄(첫 줄은 제목, 최대 4줄 더). 글자 그대로 — `$`·TeX 없이 "2 : 3", "÷", "⅔"처럼. 없으면 개념 제목만 */
  board?: string[];
  /** 수업을 여는 인사 */
  greeting: TeacherLine[];
  /** 이미 마친 단계가 있을 때 인사 뒤에 */
  resume?: TeacherLine[];
  /** 도입 이야기: 이야기 → (위젯을 만지면) onTouch → 단계로 넘어가며 after */
  hook: { say: TeacherLine[]; onTouch?: TeacherLine[]; after?: TeacherLine[] };
  /** 단계 id → 말 */
  steps: Record<string, TeacherStepCue>;
  /** 단계를 모두 마친 뒤(왜? 파고들기·도전 과제 안내) */
  closing: TeacherLine[];
}
