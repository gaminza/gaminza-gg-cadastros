import { useState } from "react";
import { cn } from "@/lib/utils";

type CountryFlagProps = {
  code: string;
  emoji: string;
  className?: string;
};

export function CountryFlag({ code, emoji, className }: CountryFlagProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span aria-hidden="true" className={cn("text-base leading-none", className)}>
        {emoji}
      </span>
    );
  }

  return (
    <img
      src={`https://flagcdn.com/w40/${code.toLowerCase()}.png`}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      width={20}
      height={15}
      onError={() => setFailed(true)}
      className={cn("h-[15px] w-5 shrink-0 rounded-[2px] object-cover", className)}
    />
  );
}
