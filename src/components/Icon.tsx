import React from "react";
import Svg, { Path, Circle, Line, Polyline, Rect } from "react-native-svg";

// Set ikon garis: stroke 2px, ujung bulat, grid 24px, mewarisi `color`.
export type IconName =
  | "home" | "history" | "chart" | "template" | "settings" | "close" | "check" | "trophy" | "trash"
  | "plus" | "minus" | "timer" | "grip" | "chevron-down" | "chevron-right" | "share" | "play" | "pause"
  | "bell" | "download" | "undo" | "search" | "edit" | "dumbbell";

function paths(name: IconName): React.ReactNode {
  switch (name) {
    case "home": return <><Path d="M3 11l9-8 9 8" /><Path d="M5 10v10h14V10" /><Path d="M10 20v-6h4v6" /></>;
    case "history": return <><Path d="M3 12a9 9 0 1 0 3-6.7" /><Polyline points="3 4 3 9 8 9" /><Polyline points="12 7 12 12 15 14" /></>;
    case "chart": return <><Line x1="4" y1="20" x2="20" y2="20" /><Rect x="5" y="12" width="3" height="8" /><Rect x="10.5" y="6" width="3" height="14" /><Rect x="16" y="9" width="3" height="11" /></>;
    case "template": return <><Rect x="4" y="4" width="16" height="16" rx="3" /><Line x1="8" y1="9" x2="16" y2="9" /><Line x1="8" y1="13" x2="16" y2="13" /><Line x1="8" y1="17" x2="12" y2="17" /></>;
    case "settings": return <><Circle cx="12" cy="12" r="3" /><Path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></>;
    case "close": return <><Line x1="6" y1="6" x2="18" y2="18" /><Line x1="18" y1="6" x2="6" y2="18" /></>;
    case "check": return <Polyline points="5 12.5 10 17.5 19 7" />;
    case "trophy": return <><Path d="M8 4h8v5a4 4 0 0 1-8 0z" /><Path d="M8 6H4v1a4 4 0 0 0 4 4" /><Path d="M16 6h4v1a4 4 0 0 1-4 4" /><Line x1="12" y1="13" x2="12" y2="17" /><Path d="M8 20h8" /><Path d="M9 17h6v3H9z" /></>;
    case "trash": return <><Polyline points="4 7 20 7" /><Path d="M9 7V4h6v3" /><Path d="M6 7l1 13h10l1-13" /><Line x1="10" y1="11" x2="10" y2="16" /><Line x1="14" y1="11" x2="14" y2="16" /></>;
    case "plus": return <><Line x1="12" y1="5" x2="12" y2="19" /><Line x1="5" y1="12" x2="19" y2="12" /></>;
    case "minus": return <Line x1="5" y1="12" x2="19" y2="12" />;
    case "timer": return <><Circle cx="12" cy="13" r="8" /><Line x1="12" y1="13" x2="12" y2="8.5" /><Line x1="9" y1="2.5" x2="15" y2="2.5" /></>;
    case "grip": return <><Line x1="5" y1="8" x2="19" y2="8" /><Line x1="5" y1="12" x2="19" y2="12" /><Line x1="5" y1="16" x2="19" y2="16" /></>;
    case "chevron-down": return <Polyline points="6 9 12 15 18 9" />;
    case "chevron-right": return <Polyline points="9 6 15 12 9 18" />;
    case "share": return <><Path d="M12 3v12" /><Polyline points="7 8 12 3 17 8" /><Path d="M5 13v7h14v-7" /></>;
    case "play": return <Path d="M7 4.5v15l12-7.5z" />;
    case "pause": return <><Line x1="8" y1="5" x2="8" y2="19" /><Line x1="16" y1="5" x2="16" y2="19" /></>;
    case "bell": return <><Path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z" /><Path d="M10 21h4" /></>;
    case "download": return <><Path d="M12 4v12" /><Polyline points="7 11 12 16 17 11" /><Path d="M5 20h14" /></>;
    case "undo": return <><Polyline points="4 5 4 10 9 10" /><Path d="M4 10a8 8 0 1 1 2.3 5.7" /></>;
    case "search": return <><Circle cx="11" cy="11" r="6.5" /><Line x1="16" y1="16" x2="20.5" y2="20.5" /></>;
    case "edit": return <><Path d="M4 20h4L19 9l-4-4L4 16z" /><Line x1="13" y1="7" x2="17" y2="11" /></>;
    case "dumbbell": return <><Line x1="7" y1="12" x2="17" y2="12" /><Rect x="3" y="8" width="4" height="8" rx="1" /><Rect x="17" y="8" width="4" height="8" rx="1" /></>;
  }
}

type Props = { name: IconName; size?: number; strokeWidth?: number; color?: string; title?: string };

export function Icon({ name, size = 24, strokeWidth = 2, color = "currentColor", title }: Props) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      accessible={!!title}
      accessibilityLabel={title}
      importantForAccessibility={title ? "yes" : "no-hide-descendants"}
    >
      {paths(name)}
    </Svg>
  );
}
