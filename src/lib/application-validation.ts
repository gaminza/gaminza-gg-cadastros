import { z } from "zod";

export function missingChannelLink(platforms: string[], links: Record<string, string>): string | undefined {
  return platforms.find((platform) => !(links[platform] ?? "").trim());
}

export const applicationInput = z.object({
  name: z.string().trim().min(1).max(100),
  whatsapp: z.string().trim().min(8).max(30),
  makes_videos: z.boolean(),
  makes_lives: z.boolean(),
  platforms: z.array(z.string().max(30)).min(1).max(10),
  channel_links: z.string().max(5000).nullable(),
}).superRefine((data, ctx) => {
  const parsed = z.record(z.string(), z.string()).safeParse(
    (() => {
      try { return JSON.parse(data.channel_links ?? "null"); } catch { return null; }
    })(),
  );
  if (!parsed.success || missingChannelLink(data.platforms, parsed.data)) {
    ctx.addIssue({ code: "custom", path: ["channel_links"], message: "Preencha o link de cada plataforma selecionada" });
  }
});