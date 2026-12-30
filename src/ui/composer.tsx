"use client";
import { useRef, useState, type ClipboardEvent } from "react";
import { Button, Icon, IconButton } from "@/components/acme";
import { cx } from "@/lib/cx";
import { limits } from "~/lib/agent/protocol";
import { useSettings } from "./settings";

export type Picture = { mediaType: string; data: string };

/** 긴 변을 1400px로 줄여 보냅니다. 화면 구성을 읽기에 충분하고 비용이 적게 듭니다. */
async function shrink(file: Blob): Promise<Picture> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1400 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  const g = c.getContext("2d")!;
  g.fillStyle = "white";
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(bmp, 0, 0, c.width, c.height);
  return { mediaType: "image/jpeg", data: c.toDataURL("image/jpeg", 0.85).split(",")[1] };
}

export function Composer({ big, busy, left, live, onSend, onStop }: { big?: boolean; busy: boolean; left: number | null; live: boolean; onSend: (text: string, image?: Picture) => void; onStop: () => void }) {
  const { t } = useSettings();
  const [text, setText] = useState("");
  const [image, setImage] = useState<Picture | null>(null);
  const [bad, setBad] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  const take = async (f?: Blob | null) => {
    if (!f) return;
    try { setImage(await shrink(f)); setBad(false); } catch { setBad(true); }
  };
  const go = () => {
    if (!text.trim() || busy || !live) return;
    onSend(text.trim(), image ?? undefined);
    setText("");
    setImage(null);
  };
  const paste = (e: ClipboardEvent) => {
    const f = [...e.clipboardData.files].find((x) => x.type.startsWith("image/"));
    if (f) { e.preventDefault(); void take(f); }
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); go(); }} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void take([...e.dataTransfer.files].find((x) => x.type.startsWith("image/"))); }}>
      <div className={cx("rounded-panel border bg-surface focus-within:border-ink focus-within:ring-2 focus-within:ring-brand", big ? "border-ink" : "border-line-strong")}>
        {image && (
          <div className="flex items-center gap-2 px-3 pt-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`data:${image.mediaType};base64,${image.data}`} alt={t("attached")} className="h-14 rounded-edge border border-line" />
            <IconButton size="sm" icon="close" label={t("removeImage")} onClick={() => setImage(null)} />
          </div>
        )}
        <textarea aria-label={t("request")} rows={big ? 4 : 3} maxLength={limits.promptChars} value={text} onChange={(e) => setText(e.target.value)} onPaste={paste}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); go(); } }}
          placeholder={t(big ? "placeholder" : "followup")} className={cx("block w-full resize-none bg-transparent outline-none placeholder:text-ink-faint", big ? "px-5 pt-4 text-title" : "px-4 pt-3 text-body")} />
        <div className="flex items-center gap-2 p-2.5">
          <input ref={file} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => { void take(e.target.files?.[0]); e.target.value = ""; }} />
          {big ? <Button tone="quiet" icon="image" onClick={() => file.current?.click()}>{t("attach")}</Button> : <IconButton icon="image" label={t("attach")} onClick={() => file.current?.click()} />}
          <span className="ml-auto" />
          {busy ? <Button tone="solid" onClick={onStop}><span aria-hidden className="size-3 bg-current" />{t("stop")}</Button>
            : <Button type="submit" tone="brand" iconEnd="arrow-right" disabled={!text.trim() || !live}>{t(big ? "send" : "sendMore")}</Button>}
        </div>
      </div>
      {bad && <p role="alert" className="mt-2 flex items-center gap-1 text-label text-stop"><Icon name="warning" size={14} />{t("e_image")}</p>}
      <p className="mt-2 text-caption text-ink-faint">{!live ? t("e_off") : <>{left !== null && <b className="font-semibold text-ink-soft">{t("left", { n: left })}. </b>}{t("privacy")}</>}</p>
    </form>
  );
}
