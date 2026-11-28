import imageCompression from "browser-image-compression";
import { supabase } from "./supabase";

async function dimensions(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return { width: image.naturalWidth, height: image.naturalHeight };
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function toWebp(file, maxWidthOrHeight) {
  const blob = await imageCompression(file, {
    maxWidthOrHeight,
    fileType: "image/webp",
    initialQuality: 0.78,
    useWebWorker: true,
  });
  const type = blob.type || "image/webp";
  return new File([blob], "image.webp", { type });
}

export async function uploadImagePair(file) {
  if (!supabase) throw new Error("config");
  const large = await toWebp(file, 1600);
  const small = await toWebp(file, 400);
  const largeSize = await dimensions(large);
  const smallSize = await dimensions(small);
  const id = crypto.randomUUID();
  const largePath = `uploads/${id}.webp`;
  const smallPath = `uploads/${id}-400.webp`;
  const largeBody = new Uint8Array(await large.arrayBuffer());
  const smallBody = new Uint8Array(await small.arrayBuffer());
  const first = await supabase.storage.from("media").upload(largePath, largeBody, {
    contentType: "image/webp",
    upsert: false,
  });
  if (first.error) throw first.error;
  const second = await supabase.storage.from("media").upload(smallPath, smallBody, {
    contentType: "image/webp",
    upsert: false,
  });
  if (second.error) throw second.error;
  return {
    image_path: largePath,
    image_sm_path: smallPath,
    image_width: largeSize.width,
    image_height: largeSize.height,
    image_sm_width: smallSize.width,
  };
}

export async function uploadFile(file, folder) {
  if (!supabase) throw new Error("config");
  const safe = file.name.replace(/[^\w.-]+/g, "-").toLowerCase();
  const path = `uploads/${folder}/${crypto.randomUUID()}-${safe}`;
  const body = new Uint8Array(await file.arrayBuffer());
  const { error } = await supabase.storage.from("media").upload(path, body, {
    contentType: file.type || "application/octet-stream",
    upsert: false,
  });
  if (error) throw error;
  return path;
}
