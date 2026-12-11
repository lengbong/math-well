/**
 * 이야기 kit: 길잡이 '파고', 친구 넷(학년 따라 자람), 손님, 배경, 소품, 만화 칸.
 * 쓰는 법은 docs/VISUALS.md.
 *
 * - 만화: <ComicStrip panels={lesson.hook.comic} grade="m2" label="도입 만화" />
 * - 파고 혼자: <Pago mood="happy" pose="cheer" size={64} />
 * - 인물 혼자: <Actor who="harin" look="high" mood="thinking" pose="think" className="w-24" />
 * - 소품 혼자: <Prop item="cup" count={5} className="w-32" />
 * - 다른 SVG 안에: <ActorFigure …/>, <PagoFigure …/>, <PropGroup …/>, <SceneBackdrop …/>
 */
export { ComicStrip, type ComicStripProps } from "./ComicStrip";
export { Pago, PagoFigure, pagoViewBox, type PagoProps, type PagoFigureProps } from "./Pago";
export { Actor, ActorFigure, type ActorProps, type ActorFigureProps } from "./Actor";
export { PersonFigure, type PersonFigureProps } from "./people";
export { Prop, PropGroup, PropShape, type PropProps } from "./props";
export { PROP_SIZES, arrangeItems } from "./props-data";
export { SceneBackdrop, isDarkScene } from "./scenes";
export { LOOKS, lookOf, actorSpec, type Look } from "./cast";
export { ACTOR_NAMES, actorName, PROP_NAMES, SCENE_NAMES, propPhrase } from "./names";
