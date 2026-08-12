import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { saveShareImage } from "@/lib/storage";

const DATA_URL_RE = /^data:image\/png;base64,(.+)$/;

export async function POST(req: NextRequest) {
  let body: { dataUrl?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const match = body.dataUrl ? DATA_URL_RE.exec(body.dataUrl) : null;
  if (!match) {
    return NextResponse.json({ error: "Expected a PNG data URL" }, { status: 400 });
  }

  const buffer = Buffer.from(match[1], "base64");
  if (buffer.byteLength > 15 * 1024 * 1024) {
    return NextResponse.json({ error: "Image too large" }, { status: 413 });
  }

  const id = randomUUID().slice(0, 10);
  await saveShareImage(id, buffer);

  return NextResponse.json({ id, path: `/shares/${id}.png` });
}
