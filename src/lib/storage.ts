import { writeFile, mkdir } from "fs/promises";
import path from "path";

// Local-filesystem share store for development. Serverless hosts (Vercel's
// default Node runtime) have a read-only/ephemeral filesystem in production,
// so before going live this should be swapped for a persistent object store
// (e.g. Vercel Blob) behind this same saveShareImage/shareImagePath contract.
const SHARE_DIR = path.join(process.cwd(), "public", "shares");

export async function saveShareImage(id: string, buffer: Buffer): Promise<string> {
  await mkdir(SHARE_DIR, { recursive: true });
  await writeFile(path.join(SHARE_DIR, `${id}.png`), buffer);
  return `/shares/${id}.png`;
}

export function shareImagePath(id: string): string {
  return `/shares/${id}.png`;
}
