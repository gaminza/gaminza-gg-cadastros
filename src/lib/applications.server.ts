export function toWhatsappDigits(raw: string): string {
  const d = raw.replace(/\D/g, "");
  if (raw.trim().startsWith("+")) return d;
  return d.length === 10 || d.length === 11 ? `55${d}` : d;
}

export function welcomeMessage(name: string): string {
  return `Olá, ${name}! 🎮 Recebemos seu cadastro no programa de criadores da Gaminza GG. Ele está em uma análise rápida e, assim que for aprovado, você será adicionado ao nosso grupo de criadores no WhatsApp. Até já!`;
}

export async function sendEvolutionText(number: string, text: string): Promise<void> {
  const base = process.env["EVOLUTION_API_URL"];
  const key = process.env["EVOLUTION_API_KEY"];
  const instance = process.env["EVOLUTION_INSTANCE"];
  if (!base || !key || !instance) {
    console.error("Evolution API not configured");
    return;
  }
  const res = await fetch(`${base.replace(/\/+$/, "")}/message/sendText/${encodeURIComponent(instance)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: key },
    body: JSON.stringify({ number, text }),
  });
  if (!res.ok) console.error(`Evolution send failed [${res.status}]: ${await res.text()}`);
}

export const GROUP_LINK = "https://chat.whatsapp.com/HyrHKQ02IUVEga33WsyZHw";

export function approvalMessage(name: string): string {
  return `Parabéns, ${name}! 🎉 Seu cadastro no programa de criadores da Gaminza GG foi aprovado. Entre no nosso grupo de criadores pelo link: ${GROUP_LINK}`;
}
