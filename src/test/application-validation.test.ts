import { describe, expect, it } from "vitest";
import { applicationInput, missingChannelLink } from "@/lib/application-validation";

const base = {
  name: "Criador",
  whatsapp: "+5511999999999",
  makes_videos: true,
  makes_lives: false,
  platforms: ["YouTube", "TikTok"],
};

describe("Links das plataformas selecionadas", () => {
  it("exige o link de todas as plataformas selecionadas", () => {
    const links = { YouTube: "youtube.com/@canal" };
    expect(missingChannelLink(base.platforms, links)).toBe("TikTok");
    expect(applicationInput.safeParse({ ...base, channel_links: JSON.stringify(links) }).success).toBe(false);
  });

  it.each([null, "{}", "inválido", '{"YouTube":123}', '{"YouTube":"youtube.com/@canal","TikTok":"   "}'])
    ("rejeita links ausentes, inválidos ou só espaços: %s", (channel_links) => {
      expect(applicationInput.safeParse({ ...base, channel_links }).success).toBe(false);
    });

  it("aceita quando cada plataforma selecionada tem link", () => {
    const links = { YouTube: "youtube.com/@canal", TikTok: "tiktok.com/@canal" };
    expect(missingChannelLink(base.platforms, links)).toBeUndefined();
    expect(applicationInput.safeParse({ ...base, channel_links: JSON.stringify(links) }).success).toBe(true);
  });

  it("não exige link de uma plataforma desmarcada", () => {
    const links = { YouTube: "youtube.com/@canal" };
    expect(missingChannelLink(["YouTube"], links)).toBeUndefined();
    expect(applicationInput.safeParse({ ...base, platforms: ["YouTube"], channel_links: JSON.stringify(links) }).success).toBe(true);
  });
});