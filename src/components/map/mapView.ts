import { create } from "zustand";

export type MapView = "map" | "list";

/** 지금 지도 화면의 보기 방식. 지도 밖(머리말)에서도 보기에 맞는 글을 쓰려고 둔다. 지도를 그리기 전에는 null. */
export const useMapView = create<{ view: MapView | null }>(() => ({ view: null }));
