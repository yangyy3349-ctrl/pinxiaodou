import { beadColorById, beadColors } from "@/lib/beads/palette";

export interface ProjectCell {
  colorId: string | null;
  x: number;
  y: number;
}

export interface ColorUsage {
  available: number;
  colorId: string;
  hex: string;
  missing: number;
  name: string;
  needed: number;
}

export type InventoryMap = Record<string, number>;

export const createDefaultInventory = (quantity = 0): InventoryMap => {
  return Object.fromEntries(beadColors.map((color) => [color.id, quantity]));
};

export const calculateColorUsage = (
  cells: ProjectCell[],
  inventory: InventoryMap,
): ColorUsage[] => {
  const counts = new Map<string, number>();

  for (const cell of cells) {
    if (!cell.colorId) continue;
    counts.set(cell.colorId, (counts.get(cell.colorId) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([colorId, needed]) => {
      const color = beadColorById.get(colorId);
      const available = inventory[colorId] || 0;

      return {
        available,
        colorId,
        hex: color?.hex || "#000000",
        missing: Math.max(needed - available, 0),
        name: color?.name || colorId,
        needed,
      };
    })
    .sort((left, right) => right.needed - left.needed);
};
