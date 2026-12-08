import { describe, expect, it } from "vitest";
import { PHONE_COUNTRIES, getPhoneCountry } from "@/lib/phone-countries";

describe("Phone countries", () => {
  it("includes all 250 countries and territories with a flag and international dialing code", () => {
    expect(PHONE_COUNTRIES).toHaveLength(250);
    expect(new Set(PHONE_COUNTRIES.map((country) => country.code)).size).toBe(250);
    expect(PHONE_COUNTRIES.every((country) => country.flag && /^\+[1-9]\d*$/.test(country.dialCode))).toBe(true);
  });

  it("uses Brazil with +55 as the default", () => {
    expect(getPhoneCountry("BR")).toMatchObject({ name: "Brasil", dialCode: "+55", flag: "🇧🇷" });
    expect(getPhoneCountry("unknown").code).toBe("BR");
  });
});
