
import re
from typing import Dict, List, Optional, Tuple
from dataclasses import dataclass
import logging

logger = logging.getLogger(__name__)

@dataclass
class ValidationResult:
    is_valid: bool
    country_code: Optional[str] = None
    normalized_number: Optional[str] = None
    error_message: Optional[str] = None

class InternationalPhoneValidator:
    def __init__(self):
        # Load country data (in production, this would come from a database or config file)
        self.countries = {
            "US": {"name": "United States", "code": "+1", "pattern": r"^\+1\d{10}$"},
            "CA": {"name": "Canada", "code": "+1", "pattern": r"^\+1\d{10}$"},
            "GB": {"name": "United Kingdom", "code": "+44", "pattern": r"^\+44\d{10}$"},
            "AU": {"name": "Australia", "code": "+61", "pattern": r"^\+61\d{9}$"},
            "IN": {"name": "India", "code": "+91", "pattern": r"^\+91\d{10}$"},
            "DE": {"name": "Germany", "code": "+49", "pattern": r"^\+49\d{10,11}$"},
            "FR": {"name": "France", "code": "+33", "pattern": r"^\+33\d{9}$"},
            "IT": {"name": "Italy", "code": "+39", "pattern": r"^\+39\d{10}$"},
            "ES": {"name": "Spain", "code": "+34", "pattern": r"^\+34\d{9}$"},
            "NL": {"name": "Netherlands", "code": "+31", "pattern": r"^\+31\d{9}$"},
            "BE": {"name": "Belgium", "code": "+32", "pattern": r"^\+32\d{9}$"},
            "CH": {"name": "Switzerland", "code": "+41", "pattern": r"^\+41\d{9}$"},
            "AT": {"name": "Austria", "code": "+43", "pattern": r"^\+43\d{10}$"},
            "SE": {"name": "Sweden", "code": "+46", "pattern": r"^\+46\d{9}$"},
            "NO": {"name": "Norway", "code": "+47", "pattern": r"^\+47\d{8}$"},
            "DK": {"name": "Denmark", "code": "+45", "pattern": r"^\+45\d{8}$"},
            "FI": {"name": "Finland", "code": "+358", "pattern": r"^\+358\d{9}$"},
            "PL": {"name": "Poland", "code": "+48", "pattern": r"^\+48\d{9}$"},
            "CZ": {"name": "Czech Republic", "code": "+420", "pattern": r"^\+420\d{9}$"},
            "HU": {"name": "Hungary", "code": "+36", "pattern": r"^\+36\d{9}$"},
            "GR": {"name": "Greece", "code": "+30", "pattern": r"^\+30\d{10}$"},
            "PT": {"name": "Portugal", "code": "+351", "pattern": r"^\+351\d{9}$"},
            "IE": {"name": "Ireland", "code": "+353", "pattern": r"^\+353\d{9}$"},
            "LU": {"name": "Luxembourg", "code": "+352", "pattern": r"^\+352\d{9}$"},
            "JP": {"name": "Japan", "code": "+81", "pattern": r"^\+81\d{10}$"},
            "KR": {"name": "South Korea", "code": "+82", "pattern": r"^\+82\d{10}$"},
            "CN": {"name": "China", "code": "+86", "pattern": r"^\+86\d{11}$"},
            "SG": {"name": "Singapore", "code": "+65", "pattern": r"^\+65\d{8}$"},
            "MY": {"name": "Malaysia", "code": "+60", "pattern": r"^\+60\d{9}$"},
            "TH": {"name": "Thailand", "code": "+66", "pattern": r"^\+66\d{9}$"},
            "PH": {"name": "Philippines", "code": "+63", "pattern": r"^\+63\d{10}$"},
            "ID": {"name": "Indonesia", "code": "+62", "pattern": r"^\+62\d{10}$"},
            "VN": {"name": "Vietnam", "code": "+84", "pattern": r"^\+84\d{9}$"},
            "HK": {"name": "Hong Kong", "code": "+852", "pattern": r"^\+852\d{8}$"},
            "TW": {"name": "Taiwan", "code": "+886", "pattern": r"^\+886\d{9}$"},
            "NZ": {"name": "New Zealand", "code": "+64", "pattern": r"^\+64\d{9}$"},
            "BR": {"name": "Brazil", "code": "+55", "pattern": r"^\+55\d{10,11}$"},
            "MX": {"name": "Mexico", "code": "+52", "pattern": r"^\+52\d{10}$"},
            "AR": {"name": "Argentina", "code": "+54", "pattern": r"^\+54\d{10}$"},
            "CL": {"name": "Chile", "code": "+56", "pattern": r"^\+56\d{9}$"},
            "CO": {"name": "Colombia", "code": "+57", "pattern": r"^\+57\d{10}$"},
            "PE": {"name": "Peru", "code": "+51", "pattern": r"^\+51\d{9}$"},
            "ZA": {"name": "South Africa", "code": "+27", "pattern": r"^\+27\d{9}$"},
            "EG": {"name": "Egypt", "code": "+20", "pattern": r"^\+20\d{10}$"},
            "IL": {"name": "Israel", "code": "+972", "pattern": r"^\+972\d{9}$"},
            "AE": {"name": "United Arab Emirates", "code": "+971", "pattern": r"^\+971\d{9}$"},
            "SA": {"name": "Saudi Arabia", "code": "+966", "pattern": r"^\+966\d{9}$"},
            "RU": {"name": "Russia", "code": "+7", "pattern": r"^\+7\d{10}$"},
            "TR": {"name": "Turkey", "code": "+90", "pattern": r"^\+90\d{10}$"},
            "NG": {"name": "Nigeria", "code": "+234", "pattern": r"^\+234\d{10}$"},
            "KE": {"name": "Kenya", "code": "+254", "pattern": r"^\+254\d{9}$"},
            "GH": {"name": "Ghana", "code": "+233", "pattern": r"^\+233\d{9}$"},
            "UG": {"name": "Uganda", "code": "+256", "pattern": r"^\+256\d{9}$"},
            "TZ": {"name": "Tanzania", "code": "+255", "pattern": r"^\+255\d{9}$"},
            "BD": {"name": "Bangladesh", "code": "+880", "pattern": r"^\+880\d{10}$"},
            "PK": {"name": "Pakistan", "code": "+92", "pattern": r"^\+92\d{10}$"},
            "LK": {"name": "Sri Lanka", "code": "+94", "pattern": r"^\+94\d{9}$"},
            "MM": {"name": "Myanmar", "code": "+95", "pattern": r"^\+95\d{9}$"},
            "KH": {"name": "Cambodia", "code": "+855", "pattern": r"^\+855\d{9}$"},
            "LA": {"name": "Laos", "code": "+856", "pattern": r"^\+856\d{9}$"},
            "NP": {"name": "Nepal", "code": "+977", "pattern": r"^\+977\d{10}$"},
            "BT": {"name": "Bhutan", "code": "+975", "pattern": r"^\+975\d{8}$"},
            "MV": {"name": "Maldives", "code": "+960", "pattern": r"^\+960\d{7}$"},
            "FJ": {"name": "Fiji", "code": "+679", "pattern": r"^\+679\d{7}$"},
        }
    
    def validate_phone_number(self, phone_number: str, country_code: Optional[str] = None) -> ValidationResult:
        """
        Validate international phone number
        
        Args:
            phone_number: Phone number to validate
            country_code: Optional country code to narrow validation
        
        Returns:
            ValidationResult with validation details
        """
        try:
            # Clean the phone number
            cleaned_number = self.clean_phone_number(phone_number)
            
            if not cleaned_number:
                return ValidationResult(
                    is_valid=False,
                    error_message="Phone number cannot be empty"
                )
            
            # If country code is provided, validate against that specific country
            if country_code and country_code in self.countries:
                return self.validate_for_country(cleaned_number, country_code)
            
            # Try to identify country from the phone number
            identified_country = self.identify_country(cleaned_number)
            
            if identified_country:
                return self.validate_for_country(cleaned_number, identified_country)
            
            # If no country identified, try all patterns
            for code, country_info in self.countries.items():
                result = self.validate_for_country(cleaned_number, code)
                if result.is_valid:
                    return result
            
            return ValidationResult(
                is_valid=False,
                error_message="Invalid phone number format for all supported countries"
            )
            
        except Exception as e:
            logger.error(f"Error validating phone number: {e}")
            return ValidationResult(
                is_valid=False,
                error_message=f"Validation error: {str(e)}"
            )
    
    def clean_phone_number(self, phone_number: str) -> str:
        """Clean phone number by removing spaces, dashes, parentheses"""
        if not phone_number:
            return ""
        
        # Remove common formatting characters
        cleaned = re.sub(r'[\s\-\(\)]', '', phone_number)
        
        # Ensure it starts with +
        if not cleaned.startswith('+'):
            # Try to detect country code from common patterns
            if cleaned.startswith('00'):
                cleaned = '+' + cleaned[2:]
            elif cleaned.startswith('0') and len(cleaned) > 10:
                # This might be a local number, we can't validate it
                return ""
            else:
                # Assume it's missing the + prefix
                cleaned = '+' + cleaned
        
        return cleaned
    
    def identify_country(self, phone_number: str) -> Optional[str]:
        """Identify country from phone number"""
        for code, country_info in self.countries.items():
            if phone_number.startswith(country_info["code"]):
                return code
        return None
    
    def validate_for_country(self, phone_number: str, country_code: str) -> ValidationResult:
        """Validate phone number for specific country"""
        if country_code not in self.countries:
            return ValidationResult(
                is_valid=False,
                error_message=f"Country {country_code} not supported"
            )
        
        country_info = self.countries[country_code]
        pattern = country_info["pattern"]
        
        # Check if the phone number matches the country pattern
        if re.match(pattern, phone_number):
            return ValidationResult(
                is_valid=True,
                country_code=country_code,
                normalized_number=phone_number
            )
        else:
            return ValidationResult(
                is_valid=False,
                error_message=f"Invalid phone number format for {country_info['name']}"
            )
    
    def get_supported_countries(self) -> List[Dict]:
        """Get list of supported countries"""
        return [
            {
                "code": code,
                "name": info["name"],
                "dial_code": info["code"],
                "pattern": info["pattern"]
            }
            for code, info in self.countries.items()
        ]
    
    def normalize_phone_number(self, phone_number: str, country_code: str) -> Optional[str]:
        """Normalize phone number to E.164 format"""
        validation_result = self.validate_phone_number(phone_number, country_code)
        
        if validation_result.is_valid:
            return validation_result.normalized_number
        
        return None
    
    def format_phone_number_for_display(self, phone_number: str, country_code: str) -> str:
        """Format phone number for display (human-readable)"""
        normalized = self.normalize_phone_number(phone_number, country_code)
        
        if not normalized:
            return phone_number
        
        # Basic formatting - can be enhanced with country-specific rules
        if country_code in ["US", "CA"]:
            # Format: +1 (XXX) XXX-XXXX
            if len(normalized) == 12:  # +1XXXXXXXXXX
                return f"+1 ({normalized[2:5]}) {normalized[5:8]}-{normalized[8:12]}"
        elif country_code == "GB":
            # Format: +44 XXXX XXXXXX
            if len(normalized) == 12:  # +44XXXXXXXXXX
                return f"+44 {normalized[3:7]} {normalized[7:]}"
        elif country_code == "IN":
            # Format: +91 XXXXX-XXXXX
            if len(normalized) == 13:  # +91XXXXXXXXXX
                return f"+91 {normalized[3:8]}-{normalized[8:]}"
        
        # Default: return normalized number
        return normalized

# Global validator instance
phone_validator = InternationalPhoneValidator()
