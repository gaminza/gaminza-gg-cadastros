import { describe, expect, it } from "vitest";
import { toWhatsappDigits } from "@/lib/applications.server";

describe("WhatsApp number normalization", () => {
  it("keeps the selected country code on international numbers", () => {
    expect(toWhatsappDigits("+1 (212) 555-0100")).toBe("12125550100");
    expect(toWhatsappDigits("+351 912 345 678")).toBe("351912345678");
  });

  it("adds Brazil's code to legacy local numbers without one", () => {
    expect(toWhatsappDigits("(11) 99999-9999")).toBe("5511999999999");
  });
});
