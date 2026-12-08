import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { listApplications, setApproved } from "@/lib/admin.functions";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const appsQuery = queryOptions({ queryKey: ["applications"], queryFn: () => listApplications() });

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Painel de criadores — Gaminza GG" },
      { name: "description", content: "Lista de criadores cadastrados." },
      { property: "og:title", content: "Painel de criadores — Gaminza GG" },
      { property: "og:description", content: "Lista de criadores cadastrados." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(appsQuery),
  errorComponent: () => <p className="p-8 text-foreground">Não foi possível carregar o painel.</p>,
  notFoundComponent: () => <p className="p-8 text-foreground">Página não encontrada.</p>,
  component: AdminPage,
});

const PLATFORMS = ["YouTube", "TikTok", "Instagram", "Twitch", "Kick", "Facebook", "X/Twitter", "Outro"];

function parseLinks(s: string | null): Record<string, string> {
  if (!s) return {};
  try { return JSON.parse(s) as Record<string, string>; } catch { return { Links: s }; }
}

function AdminPage() {
  const { data } = useSuspenseQuery(appsQuery);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const toggle = useServerFn(setApproved);
  const m = useMutation({ mutationFn: toggle, onSuccess: () => qc.invalidateQueries({ queryKey: ["applications"] }) });
  const [q, setQ] = useState("");
  const [platform, setPlatform] = useState("");
  const [kind, setKind] = useState("");
  const [status, setStatus] = useState("");

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  if (!data.isAdmin) {
    return (
      <main className="p-8 font-sans text-foreground">
        <p>Esta conta não tem acesso ao painel.</p>
        <Button variant="secondary" className="mt-4" onClick={signOut}>Sair</Button>
      </main>
    );
  }

  const rows = data.rows.filter((r) =>
    (!q || r.name.toLowerCase().includes(q.toLowerCase()) || r.whatsapp.includes(q)) &&
    (!platform || r.platforms.includes(platform)) &&
    (!kind || (kind === "videos" ? r.makes_videos : r.makes_lives)) &&
    (!status || (status === "approved" ? r.approved : !r.approved)),
  );
  const sel = "h-10 w-full min-w-0 rounded-md border border-border bg-secondary px-3 text-sm text-foreground";

  return (
    <main className="min-h-screen bg-background font-sans text-foreground">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-5 sm:py-10">
        <div className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:flex sm:justify-between">
          <h1 className="min-w-0 truncate font-display text-2xl font-bold">Criadores ({rows.length})</h1>
          <Button variant="secondary" className="shrink-0" onClick={signOut}>Sair</Button>
        </div>
        <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input className="min-w-0" placeholder="Buscar nome ou WhatsApp" value={q} onChange={(e) => setQ(e.target.value)} />
          <select aria-label="Plataforma" className={sel} value={platform} onChange={(e) => setPlatform(e.target.value)}>
            <option value="">Todas as plataformas</option>
            {PLATFORMS.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          <select aria-label="Tipo" className={sel} value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="">Vídeos e lives</option><option value="videos">Faz vídeos</option><option value="lives">Faz lives</option>
          </select>
          <select aria-label="Situação" className={sel} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Todos</option><option value="pending">Em análise</option><option value="approved">Aprovados</option>
          </select>
        </div>
        <ul className="space-y-3">
          {rows.map((r) => {
            const links = parseLinks(r.channel_links);
            const wa = r.whatsapp.replace(/\D/g, "");
            const whatsappLink = r.whatsapp.trim().startsWith("+") || wa.length > 11 ? wa : `55${wa}`;
            return (
              <li key={r.id} className="grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-[minmax(0,1fr)_auto]">
                <div className="min-w-0 space-y-1">
                  <p className="break-words font-semibold">{r.name}</p>
                  <a className="break-all text-sm text-primary underline" href={`https://wa.me/${whatsappLink}`} target="_blank" rel="noreferrer">{r.whatsapp}</a>
                  <p className="break-words text-sm text-muted-foreground">
                    {[r.makes_videos && "Vídeos", r.makes_lives && "Lives"].filter(Boolean).join(" · ")} — {r.platforms.join(", ")}
                  </p>
                  {Object.entries(links).map(([p, url]) => (
                    <p key={p} className="min-w-0 text-sm"><span className="text-muted-foreground">{p}: </span>
                      <a className="break-all underline" href={url.startsWith("http") ? url : `https://${url}`} target="_blank" rel="noreferrer">{url}</a></p>
                  ))}
                  <p className="text-xs text-muted-foreground">Enviado em {new Date(r.created_at).toLocaleString("pt-BR")}</p>
                </div>
                <Button
                  variant={r.approved ? "secondary" : "default"}
                  disabled={m.isPending}
                  onClick={() => m.mutate({ data: { id: r.id, approved: !r.approved } })}
                >
                  {r.approved ? "✓ Aprovado e no grupo" : "Marcar aprovado"}
                </Button>
              </li>
            );
          })}
          {rows.length === 0 && <p className="text-muted-foreground">Nenhum cadastro encontrado.</p>}
        </ul>
      </div>
    </main>
  );
}
