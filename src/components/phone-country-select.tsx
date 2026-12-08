import { useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { PHONE_COUNTRIES, getPhoneCountry } from "@/lib/phone-countries";
import { CountryFlag } from "@/components/country-flag";
import { cn } from "@/lib/utils";

type PhoneCountrySelectProps = {
  value: string;
  onChange: (code: string) => void;
};

export function PhoneCountrySelect({ value, onChange }: PhoneCountrySelectProps) {
  const [open, setOpen] = useState(false);
  const selected = getPhoneCountry(value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`País do WhatsApp: ${selected.name}, DDI ${selected.dialCode}`}
          aria-expanded={open}
          className="flex h-9 shrink-0 items-center gap-1 rounded-md border border-input bg-transparent px-2 text-sm text-foreground outline-none focus-visible:outline-none"
        >
          <CountryFlag code={selected.code} emoji={selected.flag} />
          <span>{selected.dialCode}</span>
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" collisionPadding={16} className="w-[min(320px,calc(100vw-2rem))] p-0">
        <Command>
          <CommandInput placeholder="Buscar país ou DDI" autoFocus />
          <CommandList>
            <CommandEmpty>Nenhum país encontrado.</CommandEmpty>
            {PHONE_COUNTRIES.map((country) => (
              <CommandItem
                key={country.code}
                value={`${country.name} ${country.dialCode} ${country.code}`}
                onSelect={() => {
                  onChange(country.code);
                  setOpen(false);
                }}
                className="data-[selected=true]:bg-secondary data-[selected=true]:text-secondary-foreground"
              >
                <CountryFlag code={country.code} emoji={country.flag} className="h-[18px] w-6" />
                <span className="min-w-0 flex-1 truncate">{country.name}</span>
                <span className="text-muted-foreground">{country.dialCode}</span>
                <Check className={cn("h-4 w-4", country.code === selected.code ? "opacity-100" : "opacity-0")} />
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
