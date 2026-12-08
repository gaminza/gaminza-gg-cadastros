import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent, type ReactNode } from "react";
import { z } from "zod";
import { Gamepad2, Video, Radio, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Seja criador de conteúdo da Gaminza GG — Cadastro" },
      { name: "description", content: "Faz vídeos ou lives? Cadastre-se para criar conteúdo do novo jogo da Gaminza GG e entrar no grupo de criadores." },
      { property: "og:title", content: "Seja criador de conteúdo da Gaminza GG" },
      { property: "og:description", content: "Cadastre-se para criar conteúdo do novo jogo da Gaminza GG e entrar no grupo de criadores." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const PLATFORMS = ["YouTube", "TikTok", "Instagram", "Twitch", "Kick", "Facebook", "X / Twitter", "Outro"];

const LINK_PLACEHOLDER: Record<string, string> = {
  YouTube: "youtube.com/@seucanal",
  TikTok: "tiktok.com/@voce",
  Instagram: "instagram.com/voce",
  Twitch: "twitch.tv/voce",
  Kick: "kick.com/voce",
  Facebook: "facebook.com/voce",
  "X / Twitter": "x.com/voce",
  Outro: "cole o link do canal",
};

const schema = z.object({
  name: z.string().trim().min(1, "Informe seu nome").max(100),
  whatsapp: z.string().trim().min(8, "WhatsApp inválido").max(30),
  about: z.string().trim().max(1000),
});

function Index() {
  const [videos, setVideos] = useState(false);
  const [lives, setLives] = useState(false);
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [links, setLinks] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const toggle = (p: string) => {
    const active = platforms.includes(p);
    setPlatforms(active ? platforms.filter((x) => x !== p) : [...platforms, p]);
    if (active) {
      setLinks((l) => {
        const rest = { ...l };
        delete rest[p];
        return rest;
      });
    }
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    const parsed = schema.safeParse(Object.fromEntries(fd.entries()));
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Verifique os campos");
    if (!videos && !lives) return setError("Marque se você faz vídeos, lives ou os dois");
    if (platforms.length === 0) return setError("Escolha pelo menos uma plataforma");
    setSending(true);
    const d = parsed.data;
    const filled = platforms
      .map((p) => [p, (links[p] ?? "").trim()] as const)
      .filter(([, v]) => v.length > 0);
    const { error: err } = await supabase.from("creator_applications").insert({
      name: d.name,
      whatsapp: d.whatsapp,
      about: d.about || null,
      makes_videos: videos,
      makes_lives: lives,
      platforms,
      channel_links: filled.length ? JSON.stringify(Object.fromEntries(filled)) : null,
    });
    setSending(false);
    if (err) return setError("Não foi possível enviar. Tente novamente.");
    setDone(true);
  }

  const chip = (active: boolean) =>
    `rounded-full border px-4 py-2 text-sm font-medium transition-colors outline-hidden ${
      active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-secondary text-secondary-foreground"
    }`;

  return (
    <main className="min-h-screen bg-background font-sans text-foreground">
      <div className="mx-auto max-w-2xl px-5 py-12 sm:py-20">
        <div className="mb-10">
          <span className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent-foreground">
            <Gamepad2 className="h-4 w-4" /> Programa de criadores · Gaminza GG
          </span>
          <h1 className="mt-5 font-display text-4xl font-bold leading-tight sm:text-5xl">
            Crie conteúdo do novo jogo da Gaminza GG <span className="text-primary">antes de todo mundo.</span>
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Faz vídeos ou lives? Preencha o cadastro e entre no grupo de criadores no WhatsApp para receber acesso antecipado e novidades.
          </p>
        </div>

        {done ? (
          <div className="rounded-2xl border border-primary bg-card p-8 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
            <h2 className="mt-4 font-display text-2xl font-bold">Cadastro recebido!</h2>
            <p className="mt-2 text-muted-foreground">Vamos analisar e te chamar no WhatsApp para entrar no grupo.</p>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-6 rounded-2xl border border-border bg-card p-6 sm:p-8">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="name" label="Nome ou apelido *"><Input id="name" name="name" required maxLength={100} /></Field>
              <Field id="whatsapp" label="WhatsApp *"><Input id="whatsapp" name="whatsapp" required placeholder="(11) 99999-9999" maxLength={30} /></Field>
            </div>

            <div>
              <p className="mb-3 text-sm font-medium">Que tipo de conteúdo você faz? *</p>
              <div className="flex flex-wrap gap-3">
                <button type="button" aria-pressed={videos} className={chip(videos)} onClick={() => setVideos(!videos)}>
                  <Video className="mr-2 inline h-4 w-4" />Vídeos
                </button>
                <button type="button" aria-pressed={lives} className={chip(lives)} onClick={() => setLives(!lives)}>
                  <Radio className="mr-2 inline h-4 w-4" />Lives
                </button>
              </div>
            </div>

            <div>
              <p className="mb-3 text-sm font-medium">Em quais plataformas? *</p>
              <div className="flex flex-wrap gap-2">
                {PLATFORMS.map((p) => (
                  <button key={p} type="button" aria-pressed={platforms.includes(p)} className={chip(platforms.includes(p))} onClick={() => toggle(p)}>
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {platforms.length > 0 && (
              <div className="space-y-4">
                <p className="text-sm font-medium">Links dos seus canais</p>
                {PLATFORMS.filter((p) => platforms.includes(p)).map((p) => (
                  <Field key={p} id={`link-${p}`} label={p}>
                    <Input
                      id={`link-${p}`}
                      value={links[p] ?? ""}
                      onChange={(e) => setLinks((l) => ({ ...l, [p]: e.target.value }))}
                      placeholder={LINK_PLACEHOLDER[p] ?? "cole o link do canal"}
                      maxLength={300}
                    />
                  </Field>
                ))}
              </div>
            )}

            <Field id="about" label="Conte um pouco sobre seu conteúdo">
              <Textarea id="about" name="about" maxLength={1000} />
            </Field>

            {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
            <Button type="submit" disabled={sending} className="h-12 w-full text-base font-semibold">
              {sending ? "Enviando..." : "Quero participar"}
            </Button>
          </form>
        )}
      </div>
    </main>
  );
}

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}
