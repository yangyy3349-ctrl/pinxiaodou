import sharp from "sharp";

import { findNearestBeadColor } from "@/lib/beads/color-match";
import type { ProjectCell } from "@/lib/beads/usage";

interface PixelateOptions {
  image: Buffer;
  maxCanvasSide?: number;
}

interface PixelPlanResult {
  cells: ProjectCell[];
  height: number;
  width: number;
}

const calculateCanvasSize = (
  width: number,
  height: number,
  maxCanvasSide: number,
) => {
  const longestSide = Math.max(width, height);
  const scale = Math.min(maxCanvasSide / longestSide, 1);

  return {
    height: Math.max(1, Math.round(height * scale)),
    width: Math.max(1, Math.round(width * scale)),
  };
};

export const generatePixelPlan = async ({
  image,
  maxCanvasSide = 96,
}: PixelateOptions): Promise<PixelPlanResult> => {
  const safeMaxCanvasSide = Math.min(Math.max(maxCanvasSide, 24), 192);
  const source = sharp(image).rotate();
  const metadata = await source.metadata();

  if (!metadata.width || !metadata.height) {
    throw new Error("Cannot read image dimensions");
  }

  const canvasSize = calculateCanvasSize(
    metadata.width,
    metadata.height,
    safeMaxCanvasSide,
  );
  const { data, info } = await source
    .resize({
      fit: "fill",
      height: canvasSize.height,
      kernel: sharp.kernel.nearest,
      width: canvasSize.width,
      withoutEnlargement: true,
    })
    .flatten({ background: "#ffffff" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const cells: ProjectCell[] = [];
  const { height, width } = info;

  for (let index = 0; index < width * height; index += 1) {
    const offset = index * 3;
    const x = index % width;
    const y = Math.floor(index / width);
    const color = findNearestBeadColor([
      data[offset] || 0,
      data[offset + 1] || 0,
      data[offset + 2] || 0,
    ]);

    cells.push({ colorId: color.id, x, y });
  }

  return { cells, height, width };
};

export const maybeEnhanceImageWithAi = async (
  image: Buffer,
  apiKey?: string,
): Promise<Buffer> => {
  if (!apiKey) {
    return image;
  }

  const { enhanceImageWithAi } = await import("@/lib/ai/enhance");

  try {
    return await enhanceImageWithAi(image, apiKey);
  } catch (error) {
    console.warn(
      "AI enhancement failed, falling back to original image:",
      error,
    );

    return image;
  }
};
