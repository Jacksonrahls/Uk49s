export const DRAW_ORDER = ["brunchtime", "lunchtime", "drivetime", "teatime"];

export const DRAW_LABELS = {
  brunchtime: "Brunchtime",
  lunchtime: "Lunchtime",
  drivetime: "Drivetime",
  teatime: "Teatime",
};

export function orderedDrawKeys(draws) {
  return DRAW_ORDER.filter((k) => draws[k]).concat(
    Object.keys(draws).filter((k) => !DRAW_ORDER.includes(k))
  );
}
