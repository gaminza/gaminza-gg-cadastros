import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const listApplications = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
    if (!isAdmin) return { isAdmin: false as const, rows: [] };
    const { data, error } = await supabase
      .from("creator_applications")
      .select("id, created_at, name, whatsapp, makes_videos, makes_lives, platforms, channel_links, approved, approved_at")
      .order("created_at", { ascending: false });
    if (error) throw new Error("Não foi possível carregar os cadastros");
    return { isAdmin: true as const, rows: data };
  });

export const setApproved = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), approved: z.boolean() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("creator_applications")
      .update({ approved: data.approved, approved_at: data.approved ? new Date().toISOString() : null })
      .eq("id", data.id)
      .select("name, whatsapp")
      .single();
    if (error) throw new Error("Não foi possível atualizar");
    if (data.approved && row) {
      const { sendEvolutionText, toWhatsappDigits, approvalMessage } = await import("./applications.server");
      try {
        await sendEvolutionText(toWhatsappDigits(row.whatsapp), approvalMessage(row.name));
      } catch (e) {
        console.error("Approval message failed", e);
      }
    }
    return { ok: true };
  });
