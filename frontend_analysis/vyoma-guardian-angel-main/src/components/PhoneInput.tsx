import { useState, useMemo } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { countryCodes, type CountryCode } from '@/lib/phone-utils';
import { cn } from '@/lib/utils';

interface PhoneInputProps {
  countryCode: string;
  phoneNumber: string;
  onCountryCodeChange: (code: string) => void;
  onPhoneNumberChange: (number: string) => void;
  error?: string;
  disabled?: boolean;
}

const PhoneInput = ({
  countryCode,
  phoneNumber,
  onCountryCodeChange,
  onPhoneNumberChange,
  error,
  disabled,
}: PhoneInputProps) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const selectedCountry = useMemo(
    () => countryCodes.find((c) => c.dial === countryCode) || countryCodes[0],
    [countryCode]
  );

  const filteredCountries = useMemo(() => {
    if (!search) return countryCodes;
    const lower = search.toLowerCase();
    return countryCodes.filter(
      (c) =>
        c.name.toLowerCase().includes(lower) ||
        c.dial.includes(search) ||
        c.code.toLowerCase().includes(lower)
    );
  }, [search]);

  const handleSelect = (country: CountryCode) => {
    onCountryCodeChange(country.dial);
    setOpen(false);
    setSearch('');
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Only allow digits
    const value = e.target.value.replace(/\D/g, '');
    onPhoneNumberChange(value);
  };

  return (
    <div className="space-y-2">
      <Label htmlFor="phone">Phone Number *</Label>
      <div className="flex gap-2">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={open}
              disabled={disabled}
              className={cn(
                'w-[120px] justify-between px-3',
                error && 'border-destructive'
              )}
            >
              <span className="flex items-center gap-1.5 truncate">
                <span>{selectedCountry.flag}</span>
                <span className="text-sm">{selectedCountry.dial}</span>
              </span>
              <ChevronDown className="ml-1 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[280px] p-0 bg-popover z-50" align="start">
            <div className="p-2 border-b">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search country..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <ScrollArea className="h-[200px]">
              <div className="p-1">
                {filteredCountries.map((country) => (
                  <button
                    key={country.code}
                    onClick={() => handleSelect(country)}
                    className={cn(
                      'w-full flex items-center gap-2 px-2 py-2 text-sm rounded-md hover:bg-accent transition-colors text-left',
                      countryCode === country.dial && 'bg-accent'
                    )}
                  >
                    <span className="text-lg">{country.flag}</span>
                    <span className="flex-1 truncate">{country.name}</span>
                    <span className="text-muted-foreground">{country.dial}</span>
                  </button>
                ))}
                {filteredCountries.length === 0 && (
                  <p className="text-center text-sm text-muted-foreground py-4">
                    No country found
                  </p>
                )}
              </div>
            </ScrollArea>
          </PopoverContent>
        </Popover>

        <Input
          id="phone"
          type="tel"
          inputMode="numeric"
          value={phoneNumber}
          onChange={handlePhoneChange}
          placeholder="9876543210"
          disabled={disabled}
          className={cn('flex-1', error && 'border-destructive')}
          maxLength={15}
        />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
};

export default PhoneInput;
