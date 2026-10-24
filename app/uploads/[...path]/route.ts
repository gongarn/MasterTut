import { readFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";

const uploadPathSchema = z.object({
  siteId: z.string().regex(/^[A-Za-z0-9_-]+$/),
  filename: z.string().regex(/^[a-f0-9-]+\.webp$/),
});

export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: segments } = await params;
  if (segments.length !== 2) return new Response("Not found", { status: 404 });
  const parsed = uploadPathSchema.safeParse({ siteId: segments[0], filename: segments[1] });
  if (!parsed.success) return new Response("Not found", { status: 404 });
  try {
    const file = await readFile(path.join(process.cwd(), "public", "uploads", parsed.data.siteId, parsed.data.filename));
    return new Response(new Uint8Array(file), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
