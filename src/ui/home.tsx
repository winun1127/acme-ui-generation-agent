"use client";
import { ChartColumnIcon, DownloadIcon, MonitorIcon, PackageOpenIcon, PlayIcon, SmartphoneIcon, SparklesIcon, SquareDashedIcon, TruckIcon, type LucideIcon } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import registry from "~/generated/registry.json";
import { limits } from "~/lib/agent/protocol";
import { download } from "~/lib/download";
import { shrink, type Picture } from "~/lib/image";
import { ENTRY, type Files } from "~/lib/project";
import { recordings, templates } from "~/lib/samples";
import { useDemo } from "./agent";
import { useSettings } from "./settings";

const icons: Record<string, LucideIcon> = { dashboard: ChartColumnIcon, returns: PackageOpenIcon, driver: TruckIcon };
const filesOf = (id: string): Files => (id === "blank" ? {} : { [ENTRY]: (registry.templates as Files)[id] });

export function Home() {
  const { lang, t } = useSettings();
  const agent = useDemo();
  const router = useRouter();
  const [text, setText] = useState("");
  const [size, setSize] = useState("desktop");
  const [template, setTemplate] = useState("blank");
  const [image, setImage] = useState<Picture | null>(null);
  const [bad, setBad] = useState(false);
  const { live } = agent.status;
  const asks = !!text.trim();

  const pick = (id: string) => { setTemplate(id); setSize(templates.find((x) => x.id === id)?.phone ? "phone" : "desktop"); };
  const take = async (f?: File) => {
    setBad(false);
    if (!f) return setImage(null);
    try { setImage(await shrink(f)); } catch { setImage(null); setBad(true); }
  };
  const start = (e: FormEvent) => {
    e.preventDefault();
    const x = templates.find((s) => s.id === template);
    const id = agent.open(filesOf(template), x?.title[lang], size === "phone");
    if (asks) agent.send(size === "phone" && !x && !/휴대폰|모바일|핸드폰|phone|mobile/i.test(text) ? `${text.trim()}\n${t("phoneAsk")}` : text.trim(), image ?? undefined);
    router.push(`/chat/${id}`);
  };

  return (
    <div className="mx-auto my-auto flex w-full max-w-2xl flex-col gap-8 px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle><h1 className="text-lg">{t("cardTitle")}</h1></CardTitle>
          <CardDescription>{t("cardNote")}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={start} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="request">{t("request")}</Label>
              <Textarea id="request" rows={3} className="min-h-24" maxLength={limits.promptChars} value={text} onChange={(e) => setText(e.target.value)} placeholder={t("placeholder")}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && asks && live) { e.preventDefault(); e.currentTarget.form!.requestSubmit(); } }} />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="size">{t("size")}</Label>
                <Select value={size} onValueChange={setSize}>
                  <SelectTrigger id="size" className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="desktop"><MonitorIcon />{t("desktop")}</SelectItem>
                    <SelectItem value="phone"><SmartphoneIcon />{t("phone")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="picture">{t("picture")}</Label>
                <Input id="picture" type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => void take(e.target.files?.[0])} />
                {bad && <p role="alert" className="text-sm text-destructive">{t("e_image")}</p>}
              </div>
            </div>
            <div className="space-y-3">
              <Label id="template">{t("template")}</Label>
              <RadioGroup aria-labelledby="template" className="grid grid-cols-2 gap-3 md:grid-cols-4" value={template} onValueChange={pick}>
                {[{ id: "blank", title: { ko: t("blank"), en: t("blank") } }, ...templates].map((x) => {
                  const Pic = icons[x.id] ?? SquareDashedIcon;
                  return (
                    <Label key={x.id} htmlFor={`template-${x.id}`} className="flex h-full cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border px-2 py-5 text-center leading-snug shadow-xs transition-colors hover:bg-accent has-focus-visible:ring-3 has-focus-visible:ring-ring/50 has-data-[state=checked]:border-primary has-data-[state=checked]:ring-2 has-data-[state=checked]:ring-primary/30">
                      <RadioGroupItem id={`template-${x.id}`} value={x.id} className="sr-only" />
                      <Pic className="size-6" />
                      {x.title[lang]}
                    </Label>
                  );
                })}
              </RadioGroup>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <Button type="button" variant="secondary" className="max-md:order-2" disabled={template === "blank"} onClick={() => void download(filesOf(template))}><DownloadIcon />{t("templateZip")}</Button>
              <Button type="submit" disabled={asks && !live}><SparklesIcon />{t("start")}</Button>
            </div>
            <p className="text-xs text-muted-foreground">{t(live ? "privacy" : "e_off")}</p>
          </form>
        </CardContent>
      </Card>

      <section aria-labelledby="runs">
        <h2 id="runs" className="font-semibold">{t("runs")}</h2>
        <p className="mb-3 text-sm text-muted-foreground">{t("runsNote")}</p>
        <div className="grid gap-3 sm:grid-cols-3">
          {recordings.map((r) => (
            <button key={r.id} type="button" onClick={() => void agent.watch(r.id)} className="group overflow-hidden rounded-lg border bg-card text-left shadow-xs transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50">
              <span className="relative block aspect-[16/10] overflow-hidden border-b bg-muted">
                <Image src={`/shots/${r.id}.png`} alt="" fill sizes="(min-width: 640px) 220px, 100vw" className={r.phone ? "object-contain object-top pt-2" : "object-cover object-top"} />
                <span className="absolute bottom-2 left-2 grid size-7 place-items-center rounded-full bg-primary text-primary-foreground"><PlayIcon className="size-3 fill-current" /></span>
              </span>
              <span className="block px-3 py-2 text-sm font-medium">{r.title[lang]}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
