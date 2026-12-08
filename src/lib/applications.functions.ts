import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { sendEvolutionText, toWhatsappDigits, welcomeMessage } from "./applications.server";

const input = z.object({
  name: z.string().trim().min(1).max(100),
  whatsapp: z.string().trim().min(8).max(30),
  makes_videos: z.boolean(),
  makes_lives: z.boolean(),
  platforms: z.array(z.string().max(30)).min(1).max(10),
  channel_links: z.string().max(5000).nullable(),
});

export const submitApplication = createServerFn({ method: "POST" })
  .inputValidator((d) => input.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("creator_applications").insert(data);
    if (error) {
      console.error("Insert failed", error);
      return { ok: false as const };
    }
    try {
      await sendEvolutionText(toWhatsappDigits(data.whatsapp), welcomeMessage(data.name));
    } catch (e) {
      console.error("Evolution send error", e);
    }
    return { ok: true as const };
  });
