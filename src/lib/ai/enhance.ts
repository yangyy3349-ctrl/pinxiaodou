import OpenAI, { toFile } from "openai";
import sharp from "sharp";

const AI_PROMPT = `Transform this image into a pixel art pattern optimized for perler beads (拼豆).

Requirements:
- Keep the same subject and overall composition
- Simplify the image into a low-resolution pixel art style
- Use clear, blocky shapes with strong outlines
- Enhance contrast between adjacent areas
- Reduce color complexity — use fewer, more distinct colors
- Make edges and borders sharp and well-defined
- The final image should look like a pixel art sprite sheet that can be easily converted into a bead-by-bead pattern

Output the image as pixel art.`;

function createClient(apiKey: string): OpenAI {
  return new OpenAI({ apiKey });
}

async function prepareImage(image: Buffer): Promise<Buffer> {
  const metadata = await sharp(image).metadata();
  const longestSide = Math.max(metadata.width || 0, metadata.height || 0);

  if (longestSide > 2048) {
    const scale = 2048 / longestSide;

    return sharp(image)
      .resize({
        height: Math.round((metadata.height || 0) * scale),
        width: Math.round((metadata.width || 0) * scale),
        fit: "inside",
        withoutEnlargement: true,
      })
      .jpeg({ quality: 90 })
      .toBuffer();
  }

  return sharp(image).jpeg().toBuffer();
}

export async function enhanceImageWithAi(
  image: Buffer,
  apiKey: string,
): Promise<Buffer> {
  const client = createClient(apiKey);
  const prepared = await prepareImage(image);

  const result = await client.images.edit({
    image: await toFile(prepared, "image.png", { type: "image/png" }),
    model: "gpt-image-2",
    n: 1,
    output_format: "png",
    prompt: AI_PROMPT,
    size: "auto",
  });

  if (!result.data?.[0]?.b64_json) {
    throw new Error("AI returned no image data");
  }

  const b64 = result.data[0].b64_json;

  if (!b64) {
    throw new Error("AI returned no image data");
  }

  return Buffer.from(b64, "base64");
}
