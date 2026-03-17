import type { APIRoute } from "astro";
import { writeFile, mkdir } from "node:fs/promises";
import { join, extname } from "node:path";
import { randomUUID } from "node:crypto";

export const prerender = false;

const UPLOAD_KEY = "sakthi2026";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
]);

const MAX_SIZE = 15 * 1024 * 1024; // 15 MB

export const POST: APIRoute = async ({ request }) => {
  try {
    const formData = await request.formData();
    const key = String(formData.get("key") ?? "");

    if (key !== UPLOAD_KEY) {
      return new Response(
        JSON.stringify({ error: "Invalid upload key." }),
        { status: 403, headers: { "Content-Type": "application/json" } }
      );
    }

    const files = formData.getAll("photos") as File[];
    if (!files.length) {
      return new Response(
        JSON.stringify({ error: "No files selected." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const galleryDir = join(process.cwd(), "public", "gallery");
    await mkdir(galleryDir, { recursive: true });

    const uploaded: string[] = [];

    for (const file of files) {
      if (!ALLOWED_TYPES.has(file.type)) {
        continue; // skip unsupported types
      }
      if (file.size > MAX_SIZE) {
        continue; // skip files larger than 15MB
      }

      const ext = extname(file.name) || ".jpg";
      const safeName = `${Date.now()}-${randomUUID().slice(0, 8)}${ext}`;
      const buffer = Buffer.from(await file.arrayBuffer());
      await writeFile(join(galleryDir, safeName), buffer);
      uploaded.push(`/gallery/${safeName}`);
    }

    return new Response(
      JSON.stringify({
        success: true,
        count: uploaded.length,
        files: uploaded,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Upload error:", err);
    return new Response(
      JSON.stringify({ error: "Upload failed." }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
};
