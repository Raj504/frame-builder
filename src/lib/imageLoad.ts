export type LoadedPhoto = {
  img: HTMLImageElement;
  width: number;
  height: number;
};

function isHeic(file: File): boolean {
  const type = file.type.toLowerCase();
  const name = file.name.toLowerCase();
  return (
    type === "image/heic" ||
    type === "image/heif" ||
    name.endsWith(".heic") ||
    name.endsWith(".heif")
  );
}

async function heicToJpegBlob(file: File): Promise<Blob> {
  const heic2any = (await import("heic2any")).default;
  const result = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.92 });
  return Array.isArray(result) ? result[0] : result;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not read that image file."));
    img.src = src;
  });
}

// Handles jpg/png/webp directly and transcodes HEIC/HEIF (iPhone default
// format) to JPEG client-side first, since most browsers can't decode HEIC
// in <img>/canvas at all.
export async function loadPhotoFile(file: File): Promise<LoadedPhoto> {
  const blob = isHeic(file) ? await heicToJpegBlob(file) : file;
  const url = URL.createObjectURL(blob);
  const img = await loadImageElement(url);
  // Safe to revoke once onload has fired — the browser has already decoded
  // the raster data into the element, canvas draws don't re-fetch the URL.
  URL.revokeObjectURL(url);
  return { img, width: img.naturalWidth, height: img.naturalHeight };
}
