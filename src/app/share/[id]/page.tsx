import type { Metadata } from "next";
import { existsSync } from "fs";
import path from "path";
import Link from "next/link";

type Props = { params: Promise<{ id: string }> };

function isValidId(id: string) {
  return /^[a-f0-9]{6,20}$/i.test(id);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const title = "I built my HH GOA 2026 frame";
  const description = "Made with the HH GOA 2026 Frame Lab — build your own, solo or as a squad. #FrameInGoa";
  const imageUrl = `/shares/${id}.png`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: imageUrl, width: 1080, height: 1080 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export default async function SharePage({ params }: Props) {
  const { id } = await params;
  const valid = isValidId(id);
  const filePath = path.join(process.cwd(), "public", "shares", `${id}.png`);
  const exists = valid && existsSync(filePath);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 py-16 text-center">
      {exists ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`/shares/${id}.png`}
          alt="HH GOA 2026 builder frame"
          className="max-h-[70vh] w-auto rounded-2xl border-2 border-brand-yellow/70 shadow-2xl"
        />
      ) : (
        <p className="text-brand-cream/70">This frame link has expired or doesn&apos;t exist.</p>
      )}
      <Link
        href="/"
        className="rounded-full bg-brand-yellow px-6 py-3 font-bold text-black transition hover:brightness-95"
      >
        Make your own #FrameInGoa →
      </Link>
    </main>
  );
}
