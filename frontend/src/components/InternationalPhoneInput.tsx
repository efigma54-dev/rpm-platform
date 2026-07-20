
import React, { useState, useEffect } from 'react';
import { Phone, ChevronDown } from 'lucide-react';
import countries from '../data/countries.json';

interface Country {
  code: string;
  name: string;
  dial_code: string;
  pattern: string;
  flag: string;
}

interface InternationalPhoneInputProps {
  value: string;
  onChange: (value: string, countryCode: string, isValid: boolean) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  defaultCountry?: string;
}

const InternationalPhoneInput: React.FC<InternationalPhoneInputProps> = ({
  value,
  onChange,
  placeholder = "Enter phone number",
  disabled = false,
  className = "",
  defaultCountry = "US"
}) => {
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isValid, setIsValid] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // Set default country
    const defaultCountryData = countries.find(c => c.code === defaultCountry) || countries[0];
    setSelectedCountry(defaultCountryData);
  }, [defaultCountry]);

  useEffect(() => {
    // Validate phone number
    if (selectedCountry && phoneNumber) {
      validatePhoneNumber();
    } else {
      setIsValid(false);
      setError("");
    }
  }, [phoneNumber, selectedCountry]);

  const validatePhoneNumber = () => {
    if (!selectedCountry || !phoneNumber) {
      setIsValid(false);
      setError("");
      return;
    }

    const fullNumber = selectedCountry.dial_code + phoneNumber.replace(/\D/g, '');
    const pattern = new RegExp(selectedCountry.pattern);

    if (pattern.test(fullNumber)) {
      setIsValid(true);
      setError("");
    } else {
      setIsValid(false);
      setError(`Invalid phone number format for ${selectedCountry.name}`);
    }
  };

  const handleCountryChange = (country: Country) => {
    setSelectedCountry(country);
    setIsOpen(false);
    setError("");
    validatePhoneNumber();
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Only allow numbers, spaces, dashes, and parentheses
    const filtered = value.replace(/[^0-9\s\-\(\)]/g, '');
    setPhoneNumber(filtered);
  };

  useEffect(() => {
    // Notify parent of changes
    if (selectedCountry && phoneNumber) {
      const fullNumber = selectedCountry.dial_code + phoneNumber.replace(/\D/g, '');
      onChange(fullNumber, selectedCountry.code, isValid);
    }
  }, [phoneNumber, selectedCountry, isValid]);

  const formatPhoneNumber = (number: string) => {
    // Basic formatting - can be enhanced with country-specific rules
    if (!selectedCountry) return number;

    const clean = number.replace(/\D/g, '');

    // US/Canada formatting
    if (selectedCountry.code === "US" || selectedCountry.code === "CA") {
      if (clean.length <= 3) return clean;
      if (clean.length <= 6) return `(${clean.slice(0, 3)}) ${clean.slice(3)}`;
      return `(${clean.slice(0, 3)}) ${clean.slice(3, 6)}-${clean.slice(6, 10)}`;
    }

    // UK formatting
    if (selectedCountry.code === "GB") {
      if (clean.length <= 4) return clean;
      return `${clean.slice(0, 4)} ${clean.slice(4)}`;
    }

    // India formatting
    if (selectedCountry.code === "IN") {
      if (clean.length <= 5) return clean;
      return `${clean.slice(0, 5)}-${clean.slice(5)}`;
    }

    // Default: no special formatting
    return number;
  };

  const filteredCountries = countries.filter(country =>
    country.name.toLowerCase().includes('') ||
    country.code.toLowerCase().includes('')
  );

  return (
    <div className={`international-phone-input ${className}`}>
      <div className="flex">
        {/* Country selector */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            disabled={disabled}
            className="flex items-center gap-2 px-3 py-2 border border-r-0 border-gray-300 rounded-l-md bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50"
          >
            {selectedCountry && (
              <>
                <span className="text-lg">{selectedCountry.flag}</span>
                <span className="text-sm font-medium">{selectedCountry.dial_code}</span>
              </>
            )}
            <ChevronDown className="w-4 h-4" />
          </button>

          {isOpen && (
            <div className="absolute top-full left-0 z-10 mt-1 w-64 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
              <div className="p-2">
                <input
                  type="text"
                  placeholder="Search country..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
              <div className="max-h-48 overflow-y-auto">
                {filteredCountries.map((country) => (
                  <button
                    key={country.code}
                    type="button"
                    onClick={() => handleCountryChange(country)}
                    className="w-full px-3 py-2 text-left hover:bg-gray-100 flex items-center gap-2"
                  >
                    <span className="text-lg">{country.flag}</span>
                    <div className="flex-1">
                      <div className="font-medium">{country.name}</div>
                      <div className="text-sm text-gray-500">{country.dial_code}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Phone input */}
        <div className="flex-1 relative">
          <input
            type="tel"
            value={formatPhoneNumber(phoneNumber)}
            onChange={handlePhoneChange}
            placeholder={placeholder}
            disabled={disabled}
            className={`w-full px-3 py-2 border border-gray-300 rounded-r-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50 ${isValid ? 'border-green-500' : (error ? 'border-red-500' : '')
              }`}
          />
          {isValid && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
              <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="mt-1 text-sm text-red-600">
          {error}
        </div>
      )}

      {isValid && (
        <div className="mt-1 text-sm text-green-600">
          Valid {selectedCountry?.name} phone number
        </div>
      )}
    </div>
  );
};

export default InternationalPhoneInput;
