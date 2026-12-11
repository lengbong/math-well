import { useId } from "react";
import { WELL_PALETTE } from "./wellPalette";

/** 우물 돌벽(어긋나게 쌓은 돌). 감싸는 상자를 가득 채운다. 그림이라 화면 낭독기에서는 감춘다. */
export function StoneWall({ className = "" }: { className?: string }) {
  const id = `mwstone${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <svg className={className} width="100%" height="100%" aria-hidden>
      <defs>
        <pattern id={id} width="26" height="16" patternUnits="userSpaceOnUse">
          <rect width="26" height="16" style={{ fill: WELL_PALETTE.stone }} />
          <path d="M0 .5H26M0 8.5H26M.5 .5V8.5M13.5 8.5V16" style={{ stroke: WELL_PALETTE.mortar }} strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
