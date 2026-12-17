import type { VisualNodeState } from "./types";

export interface StateColorStyle {
  fill: string;
  stroke: string;
  text: string;
  badgeLabel: string;
  dashed?: boolean;
}

export const VISUAL_STATE_STYLES: Record<VisualNodeState, StateColorStyle> = {
  default: {
    fill: "#161B22",
    stroke: "#30363D",
    text: "#E6EDF3",
    badgeLabel: "Mặc định",
  },
  active: {
    fill: "#132B47",
    stroke: "#38BDF8",
    text: "#E6EDF3",
    badgeLabel: "Đang xét",
  },
  comparing: {
    fill: "#2D2310",
    stroke: "#E3B341",
    text: "#F2CC60",
    badgeLabel: "So sánh",
  },
  swapping: {
    fill: "#351C18",
    stroke: "#F78166",
    text: "#FFA198",
    badgeLabel: "Hoán đổi",
  },
  visited: {
    fill: "#22193A",
    stroke: "#A371F7",
    text: "#D2A8FF",
    badgeLabel: "Đã duyệt",
  },
  found: {
    fill: "#112D1A",
    stroke: "#3FB950",
    text: "#7EE787",
    badgeLabel: "Kết quả",
  },
  removed: {
    fill: "#2B1416",
    stroke: "#F85149",
    text: "#FF7B72",
    badgeLabel: "Xóa / Quay lui",
    dashed: true,
  },
};

export const POINTER_COLOR_MAP: Record<string, string> = {
  head: "#38BDF8",
  P: "#3FB950",
  Q: "#E3B341",
  S: "#A371F7",
  top: "#A371F7",
  F: "#3FB950",
  front: "#3FB950",
  R: "#F78166",
  rear: "#F78166",
  LP: "#38BDF8",
  RP: "#F78166",
  i: "#38BDF8",
  j: "#E3B341",
  mid: "#A371F7",
};

export function getStateStyle(state?: VisualNodeState): StateColorStyle {
  return VISUAL_STATE_STYLES[state ?? "default"];
}

export function getPointerColor(name: string, customColor?: string): string {
  if (customColor) return customColor;
  return POINTER_COLOR_MAP[name] ?? "#38BDF8";
}

export const SVG_SPRING = {
  type: "spring" as const,
  stiffness: 340,
  damping: 28,
  mass: 0.8,
};
