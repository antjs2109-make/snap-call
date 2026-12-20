/**
 * Abstract tactical map — original geometry, no Riot/Cloud9 assets.
 * Coordinates are in the 1600×900 virtual design space.
 */

export const VIEW = { w: 1600, h: 900 };

/** The playable area inside the frame. */
export const PLAYFIELD = { x: 110, y: 150, w: 1380, h: 640 };

/** Three sites + mid. Enemies only ever spawn inside one of these. */
export const ZONES = [
  { id: "A", x: 140, y: 190, w: 400, h: 250 },
  { id: "B", x: 140, y: 490, w: 400, h: 250 },
  { id: "C", x: 1060, y: 190, w: 400, h: 550 },
  { id: "MID", x: 610, y: 250, w: 390, h: 430, mid: true },
];

export const ZONE_CENTERS = ZONES.map((z) => ({
  id: z.id,
  x: z.x + z.w / 2,
  y: z.y + z.h / 2,
}));

/** Dashed connectors drawn between zone centres. */
export const LANES = [
  ["A", "MID"],
  ["B", "MID"],
  ["C", "MID"],
  ["A", "B"],
];

export function zoneById(id) {
  return ZONES.find((z) => z.id === id) || ZONES[0];
}
