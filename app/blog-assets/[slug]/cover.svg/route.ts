import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextRequest } from "next/server";

const blogContentDir = path.join(process.cwd(), "content", "blog");
const slugPattern = /^[a-z0-9-]+$/;

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  if (!slugPattern.test(slug)) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const cover = await readFile(path.join(blogContentDir, slug, "cover.svg"));

    return new Response(new Uint8Array(cover), {
      headers: {
        "Content-Type": "image/svg+xml",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
