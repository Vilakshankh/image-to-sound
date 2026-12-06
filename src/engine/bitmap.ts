const cache = new Map<string, { url: string; bitmap: ImageBitmap }>()

export async function bitmapFromUrl(
  imageId: string,
  url: string,
): Promise<ImageBitmap> {
  const hit = cache.get(imageId)
  if (hit && hit.url === url) return hit.bitmap
  if (hit) hit.bitmap.close()
  const response = await fetch(url)
  const blob = await response.blob()
  const bitmap = await createImageBitmap(blob)
  cache.set(imageId, { url, bitmap })
  return bitmap
}

export function forgetBitmap(imageId: string): void {
  const hit = cache.get(imageId)
  if (!hit) return
  hit.bitmap.close()
  cache.delete(imageId)
}
