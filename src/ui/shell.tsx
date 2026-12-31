"use client";
import { ChevronDownIcon, CircleUserIcon, CodeXmlIcon, HistoryIcon, InfoIcon, LanguagesIcon, MessageSquareIcon, MoonIcon, MoreHorizontalIcon, PackageIcon, PanelLeftCloseIcon, PanelLeftOpenIcon, PencilIcon, PlayIcon, SquarePenIcon, SunIcon, Trash2Icon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Icon } from "@/components/acme";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuAction, SidebarMenuButton, SidebarMenuItem, SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem, SidebarProvider, useSidebar } from "@/components/ui/sidebar";
import { recordings } from "~/lib/samples";
import type { Thread } from "~/lib/threads";
import { runPrefix } from "~/lib/use-agent";
import { AgentProvider, useDemo } from "./agent";
import { links, useSettings } from "./settings";

function Header() {
  const { lang, theme, t, setLang, setTheme } = useSettings();
  const { open, openMobile, isMobile, toggleSidebar } = useSidebar();
  const shown = isMobile ? openMobile : open;
  return (
    <header className="flex h-(--header-height) shrink-0 items-center justify-between gap-2 border-b bg-background px-3 sm:px-4">
      <div className="flex min-w-0 items-center gap-2">
        <Button variant="ghost" size="icon-sm" aria-label={t("menu")} aria-expanded={shown} onClick={toggleSidebar}>{shown ? <PanelLeftCloseIcon className="size-5" /> : <PanelLeftOpenIcon className="size-5" />}</Button>
        <Separator orientation="vertical" className="mr-1 h-4!" />
        <Link href="/" className="flex min-w-0 items-center gap-2">
          <span className="grid size-8 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground"><Icon name="anvil" /></span>
          <span className="truncate text-lg font-semibold tracking-tight">{t("title")}</span>
        </Link>
        <Badge variant="secondary" className="max-sm:hidden">{lang === "ko" ? "데모" : "Demo"}</Badge>
      </div>
      <div className="flex items-center">
        <Button variant="ghost" size="sm" lang={lang === "ko" ? "en" : "ko"} onClick={() => setLang(lang === "ko" ? "en" : "ko")}><LanguagesIcon className="max-sm:hidden" />{lang === "ko" ? "English" : "한국어"}</Button>
        <Button variant="ghost" size="icon-sm" aria-label={t("theme")} onClick={() => setTheme(theme === "light" ? "dark" : "light")}>{theme === "light" ? <MoonIcon /> : <SunIcon />}</Button>
      </div>
    </header>
  );
}

function Fold({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <SidebarMenuItem>
      <Collapsible className="group/fold">
        <CollapsibleTrigger asChild>
          <SidebarMenuButton>{icon}<span>{label}</span><ChevronDownIcon className="ml-auto transition-transform group-data-[state=open]/fold:rotate-180" /></SidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent><SidebarMenuSub className="mr-0 pr-0">{children}</SidebarMenuSub></CollapsibleContent>
      </Collapsible>
    </SidebarMenuItem>
  );
}

function History({ onPick }: { onPick: () => void }) {
  const { t } = useSettings();
  const { threads, id, remove, rename, state } = useDemo();
  const path = usePathname();
  const router = useRouter();
  const [removing, setRemoving] = useState<Thread | null>(null);
  const [naming, setNaming] = useState<Thread | null>(null);
  const name = naming?.title.trim();
  return (
    <SidebarGroup>
      <SidebarGroupLabel>{t("history")}</SidebarGroupLabel>
      <SidebarMenu>
        {!threads.length && <SidebarMenuItem><p className="px-2 py-1 text-sm text-muted-foreground">{t("noHistory")}</p></SidebarMenuItem>}
        {threads.map((x) => (
          <SidebarMenuItem key={x.id}>
            <SidebarMenuButton asChild isActive={path === `/chat/${x.id}`}>
              <Link href={`/chat/${x.id}`} onClick={onPick}><MessageSquareIcon /><span>{x.title}</span></Link>
            </SidebarMenuButton>
            <DropdownMenu>
              <DropdownMenuTrigger asChild><SidebarMenuAction showOnHover aria-label={`${x.title} ${t("more")}`}><MoreHorizontalIcon /></SidebarMenuAction></DropdownMenuTrigger>
              <DropdownMenuContent side="right" align="start">
                <DropdownMenuItem onSelect={() => setNaming(x)}><PencilIcon />{t("rename")}</DropdownMenuItem>
                <DropdownMenuItem variant="destructive" disabled={state.running && x.id === id} onSelect={() => setRemoving(x)}><Trash2Icon />{t("remove")}</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
      <Dialog open={!!removing} onOpenChange={(o) => !o && setRemoving(null)}>
        <DialogContent showCloseButton={false}>
          <DialogHeader><DialogTitle>{t("removeTitle")}</DialogTitle><DialogDescription>{t("removeNote", { n: removing?.title ?? "" })}</DialogDescription></DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRemoving(null)}>{t("cancel")}</Button>
            <Button variant="destructive" onClick={() => { if (path === `/chat/${removing!.id}`) router.push("/"); remove(removing!.id); setRemoving(null); }}>{t("remove")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={!!naming} onOpenChange={(o) => !o && setNaming(null)}>
        <DialogContent showCloseButton={false} aria-describedby={undefined}>
          <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); if (name) { rename(naming!.id, name); setNaming(null); } }}>
            <DialogHeader><DialogTitle>{t("rename")}</DialogTitle></DialogHeader>
            <Label htmlFor="thread-title" className="sr-only">{t("titleLabel")}</Label>
            <Input id="thread-title" maxLength={60} value={naming?.title ?? ""} onChange={(e) => setNaming((n) => n && { ...n, title: e.target.value })} />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setNaming(null)}>{t("cancel")}</Button>
              <Button type="submit" disabled={!name}>{t("save")}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </SidebarGroup>
  );
}

function AppSidebar() {
  const { lang, t } = useSettings();
  const { status, watch } = useDemo();
  const { setOpenMobile } = useSidebar();
  const path = usePathname();
  const close = () => setOpenMobile(false);
  return (
    <Sidebar className="top-(--header-height) h-[calc(100svh-var(--header-height))]!">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem><SidebarMenuButton asChild isActive={path === "/"}><Link href="/" onClick={close}><SquarePenIcon /><span>{t("fresh")}</span></Link></SidebarMenuButton></SidebarMenuItem>
          <SidebarMenuItem><SidebarMenuButton asChild isActive={path === "/design-system"}><Link href="/design-system" onClick={close}><PackageIcon /><span>{t("system")}</span></Link></SidebarMenuButton></SidebarMenuItem>
          <Fold icon={<HistoryIcon />} label={t("runs")}>
            {recordings.map((r) => (
              <SidebarMenuSubItem key={r.id}><SidebarMenuSubButton asChild isActive={path === `/chat/${runPrefix}${r.id}`}><button type="button" className="w-full" onClick={() => { close(); void watch(r.id); }}><PlayIcon /><span>{r.title[lang]}</span></button></SidebarMenuSubButton></SidebarMenuSubItem>
            ))}
          </Fold>
          <Fold icon={<InfoIcon />} label={t("info")}>
            <SidebarMenuSubItem><SidebarMenuSubButton asChild><a href={links.portfolio} target="_blank" rel="noreferrer"><CircleUserIcon /><span>{t("portfolio")}</span></a></SidebarMenuSubButton></SidebarMenuSubItem>
            <SidebarMenuSubItem><SidebarMenuSubButton asChild><a href={links.source} target="_blank" rel="noreferrer"><CodeXmlIcon /><span>{t("source")}</span></a></SidebarMenuSubButton></SidebarMenuSubItem>
          </Fold>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent><History onPick={close} /></SidebarContent>
      <SidebarFooter className="gap-1 border-t p-4 text-xs text-muted-foreground">
        {status.live && status.left !== null && <p className="text-sm font-medium text-foreground">{t("left", { n: status.left })}</p>}
        <p>{t("local")}</p>
        <p>{t("about")}</p>
      </SidebarFooter>
    </Sidebar>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  return (
    <AgentProvider>
      <SidebarProvider className="h-dvh min-h-0 flex-col overflow-hidden [--header-height:calc(--spacing(14))]">
        <Header />
        <div className="flex min-h-0 flex-1">
          <AppSidebar />
          <SidebarInset className="min-h-0 min-w-0 overflow-y-auto">{children}</SidebarInset>
        </div>
      </SidebarProvider>
    </AgentProvider>
  );
}
