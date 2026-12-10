import { createServerFn } from "@tanstack/react-start";
import { applicationInput } from "./application-validation";
import { sendEvolutionText, toWhatsappDigits, welcomeMessage } from "./applications.server";

export const submitApplication = createServerFn({ method: "POST" })
  .inputValidator((d) => applicationInput.parse(d))
  .handler(async ({ data }) => {
    const { createClient } = await import("@supabase/supabase-js");
    const db = createClient(import.meta.env["VITE_SUPABASE_URL"], import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"], {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { error } = await db.from("creator_applications").insert(data);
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
