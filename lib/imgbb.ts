/**
 * Browser-side imgbb upload helper used by the register photo field and the
 * owner "Add equipment" image field.
 *
 * The key is intentionally a NEXT_PUBLIC_ variable: imgbb's public upload API
 * has no server-side secret model, and the key can only push images to the
 * caller's own account. Anything genuinely secret must stay on the server.
 */
const IMGBB_KEY = process.env.NEXT_PUBLIC_IMGBB_API_KEY || ""

const MAX_BYTES = 10 * 1024 * 1024

export function hasImgbbUpload() {
  return Boolean(IMGBB_KEY)
}

/** Upload an image file to imgbb and resolve with its direct URL. */
export async function uploadToImgbb(file: File): Promise<string> {
  if (!IMGBB_KEY) {
    throw new Error(
      "Uploads need NEXT_PUBLIC_IMGBB_API_KEY. Paste an image URL instead.",
    )
  }
  if (!file.type.startsWith("image/")) {
    throw new Error("Choose an image file (PNG, JPG or WebP).")
  }
  if (file.size > MAX_BYTES) {
    throw new Error("Image must be smaller than 10 MB.")
  }

  const form = new FormData()
  form.append("image", file)

  let response: Response
  try {
    response = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_KEY}`, {
      method: "POST",
      body: form,
    })
  } catch {
    throw new Error("Could not reach imgbb. Check your connection and retry.")
  }

  if (!response.ok) {
    throw new Error("imgbb rejected the upload. Try again or paste a URL.")
  }

  const payload = (await response.json().catch(() => null)) as {
    data?: { display_url?: string; url?: string }
  } | null
  const url = payload?.data?.display_url || payload?.data?.url
  if (typeof url !== "string" || !url) {
    throw new Error("imgbb did not return an image URL.")
  }
  return url
}
