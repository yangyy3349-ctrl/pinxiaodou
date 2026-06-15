import type { ColorUsage, ProjectCell } from "@/lib/beads/usage";

export interface SerializedCellData {
  colors: Array<string | null>;
  height: number;
  version: 1;
  width: number;
}

export const serializeCells = (
  cells: ProjectCell[],
  width: number,
  height: number,
): SerializedCellData => {
  const colors = Array<string | null>(width * height).fill(null);

  for (const cell of cells) {
    colors[cell.y * width + cell.x] = cell.colorId;
  }

  return {
    colors,
    height,
    version: 1,
    width,
  };
};

export const deserializeCells = (data: SerializedCellData | null) => {
  if (!data?.width || !data?.height || !Array.isArray(data.colors)) {
    return [];
  }

  return data.colors.map((colorId, index) => ({
    colorId,
    x: index % data.width,
    y: Math.floor(index / data.width),
  }));
};

export const serializeUsage = (usage: ColorUsage[]) => usage;
