export type Picture = { mediaType: string; data: string };

/** 긴 변을 1400px로 줄여 보냅니다. 화면 구성을 읽기에 충분하고 비용이 적게 듭니다. */
export async function shrink(file: Blob): Promise<Picture> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1400 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  const g = c.getContext("2d")!;
  g.fillStyle = "white";
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(bmp, 0, 0, c.width, c.height);
  return fromUrl(c.toDataURL("image/jpeg", 0.85));
}

export function fromUrl(url: string): Picture {
  const [, mediaType, data] = url.match(/^data:([^;]+);base64,(.*)$/s)!;
  return { mediaType, data };
}
