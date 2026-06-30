"""
Security Sanitization Agent
Detects and removes sensitive information from user input before it is sent to AI systems.
"""

import re
import json
import math
from typing import List, Dict, Any
from sensitive_keywords import SENSITIVE_KEYWORDS, HIGH_ENTROPY_PATTERNS


class SecuritySanitizer:
    """
    Main class for detecting and sanitizing sensitive information in user input.
    """
    
    def __init__(self):
        self.detected_items = []
        self.sanitized_text = ""
        
    def calculate_entropy(self, text: str) -> float:
        """
        Calculate Shannon entropy of a string to detect high-entropy random strings.
        Higher entropy suggests the string might be a secret.
        """
        if not text:
            return 0.0
            
        # Count character frequencies
        char_counts = {}
        for char in text:
            char_counts[char] = char_counts.get(char, 0) + 1
        
        # Calculate entropy
        entropy = 0.0
        length = len(text)
        
        for count in char_counts.values():
            probability = count / length
            entropy -= probability * math.log2(probability)
            
        return entropy
    
    def is_high_entropy(self, text: str, threshold: float = 3.5) -> bool:
        """
        Check if a string has high entropy (likely a secret).
        Default threshold of 3.5 is based on empirical testing.
        """
        if len(text) < 16:  # Short strings are less likely to be secrets
            return False
            
        entropy = self.calculate_entropy(text)
        return entropy > threshold
    
    def detect_sensitive_patterns(self, text: str) -> List[Dict[str, str]]:
        """
        Detect sensitive information using regex patterns.
        """
        detected = []
        
        # Check for high-entropy patterns
        for pattern in HIGH_ENTROPY_PATTERNS:
            matches = re.finditer(pattern, text, re.IGNORECASE)
            for match in matches:
                matched_text = match.group()
                # Additional entropy check for generic patterns
                if not pattern.startswith(r'[A-Za-z0-9]') or self.is_high_entropy(matched_text):
                    detected.append({
                        'type': 'API_KEY',
                        'value': matched_text,
                        'replacement': '[REDACTED_API_KEY]'
                    })
        
        # Check for sensitive keywords near values
        for keyword in SENSITIVE_KEYWORDS:
            # Pattern to find keyword followed by =, :, or space and then a value
            patterns = [
                rf'{re.escape(keyword)}\s*[:=]\s*([^\s,;\'"]+)',
                rf'{re.escape(keyword)}\s+"([^"]+)"',
                rf"{re.escape(keyword)}\s+'([^']+)'",
            ]
            
            for pattern in patterns:
                matches = re.finditer(pattern, text, re.IGNORECASE)
                for match in matches:
                    matched_text = match.group()
                    value = match.group(1) if match.groups() else matched_text
                    
                    # Classify based on keyword
                    if any(k in keyword.lower() for k in ['password', 'passwd', 'pass']):
                        item_type = 'PASSWORD'
                        replacement = '[REDACTED_PASSWORD]'
                    elif any(k in keyword.lower() for k in ['token', 'jwt', 'oauth', 'bearer']):
                        item_type = 'TOKEN'
                        replacement = '[REDACTED_TOKEN]'
                    elif any(k in keyword.lower() for k in ['api', 'key', 'secret', 'access']):
                        item_type = 'API_KEY'
                        replacement = '[REDACTED_API_KEY]'
                    elif any(k in keyword.lower() for k in ['ssn', 'credit', 'card', 'bank', 'account', 'iban', 'swift']):
                        item_type = 'PII'
                        replacement = '[REDACTED_PERSONAL_DATA]'
                    elif any(k in keyword.lower() for k in ['email', 'phone', 'address', 'passport', 'license']):
                        item_type = 'PII'
                        replacement = '[REDACTED_PERSONAL_DATA]'
                    elif any(k in keyword.lower() for k in ['internal', 'private', 'localhost', 'admin']):
                        item_type = 'INTERNAL'
                        replacement = '[REDACTED_INTERNAL]'
                    else:
                        item_type = 'OTHER'
                        replacement = '[REDACTED]'
                    
                    detected.append({
                        'type': item_type,
                        'value': value if match.groups() else matched_text,
                        'replacement': replacement
                    })
        
        return detected
    
    def detect_database_urls(self, text: str) -> List[Dict[str, str]]:
        """
        Detect database connection strings and URLs.
        """
        detected = []
        
        # Database URL patterns
        db_patterns = [
            r'mongodb\+?://[^\s]+',
            r'postgresql://[^\s]+',
            r'mysql://[^\s]+',
            r'redis://[^\s]+',
            r'sqlite:///[^\s]+',
            r'jdbc:[^\s]+',
            r'mysql:[^\s]+',
            r'postgres:[^\s]+',
        ]
        
        for pattern in db_patterns:
            matches = re.finditer(pattern, text, re.IGNORECASE)
            for match in matches:
                matched_text = match.group()
                detected.append({
                    'type': 'INTERNAL',
                    'value': matched_text,
                    'replacement': '[REDACTED_DATABASE_URL]'
                })
        
        return detected
    
    def detect_ssh_keys(self, text: str) -> List[Dict[str, str]]:
        """
        Detect SSH private keys and PEM formatted keys.
        """
        detected = []
        
        # SSH/PEM key patterns
        key_patterns = [
            r'-----BEGIN [A-Z ]+ PRIVATE KEY-----[^\-]+-----END [A-Z ]+ PRIVATE KEY-----',
            r'-----BEGIN RSA PRIVATE KEY-----[^\-]+-----END RSA PRIVATE KEY-----',
            r'-----BEGIN EC PRIVATE KEY-----[^\-]+-----END EC PRIVATE KEY-----',
            r'-----BEGIN OPENSSH PRIVATE KEY-----[^\-]+-----END OPENSSH PRIVATE KEY-----',
        ]
        
        for pattern in key_patterns:
            matches = re.finditer(pattern, text, re.IGNORECASE | re.MULTILINE | re.DOTALL)
            for match in matches:
                matched_text = match.group()
                detected.append({
                    'type': 'API_KEY',
                    'value': matched_text[:50] + '...',  # Truncate for display
                    'replacement': '[REDACTED_PRIVATE_KEY]'
                })
        
        return detected
    
    def detect_pii(self, text: str) -> List[Dict[str, str]]:
        """
        Detect Personally Identifiable Information (PII).
        """
        detected = []
        
        # SSN pattern (XXX-XX-XXXX)
        ssn_pattern = r'\b\d{3}-\d{2}-\d{4}\b'
        matches = re.finditer(ssn_pattern, text)
        for match in matches:
            detected.append({
                'type': 'PII',
                'value': match.group(),
                'replacement': '[REDACTED_SSN]'
            })
        
        # Credit card pattern (simplified)
        cc_pattern = r'\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b'
        matches = re.finditer(cc_pattern, text)
        for match in matches:
            detected.append({
                'type': 'PII',
                'value': match.group(),
                'replacement': '[REDACTED_CREDIT_CARD]'
            })
        
        # Email pattern
        email_pattern = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b'
        matches = re.finditer(email_pattern, text)
        for match in matches:
            # Only flag if it looks like a personal email (not generic)
            email = match.group().lower()
            if not any(domain in email for domain in ['example.com', 'test.com', 'localhost']):
                detected.append({
                    'type': 'PII',
                    'value': match.group(),
                    'replacement': '[REDACTED_EMAIL]'
                })
        
        # IP address patterns (private ranges)
        ip_patterns = [
            r'\b10\.\d{1,3}\.\d{1,3}\.\d{1,3}\b',
            r'\b172\.(1[6-9]|2[0-9]|3[0-1])\.\d{1,3}\.\d{1,3}\b',
            r'\b192\.168\.\d{1,3}\.\d{1,3}\b',
            r'\b127\.\d{1,3}\.\d{1,3}\.\d{1,3}\b',
        ]
        
        for pattern in ip_patterns:
            matches = re.finditer(pattern, text)
            for match in matches:
                detected.append({
                    'type': 'INTERNAL',
                    'value': match.group(),
                    'replacement': '[REDACTED_IP]'
                })
        
        return detected
    
    def sanitize(self, text: str) -> Dict[str, Any]:
        """
        Main sanitization method that detects all sensitive information and returns structured output.
        """
        self.detected_items = []
        self.sanitized_text = text
        
        # Run all detection methods
        self.detected_items.extend(self.detect_sensitive_patterns(text))
        self.detected_items.extend(self.detect_database_urls(text))
        self.detected_items.extend(self.detect_ssh_keys(text))
        self.detected_items.extend(self.detect_pii(text))
        
        # Remove duplicates (same value and type)
        seen = set()
        unique_items = []
        for item in self.detected_items:
            key = (item['value'], item['type'])
            if key not in seen:
                seen.add(key)
                unique_items.append(item)
        
        self.detected_items = unique_items
        
        # Apply replacements (longer values first to avoid partial replacements)
        self.detected_items.sort(key=lambda x: len(x['value']), reverse=True)
        
        for item in self.detected_items:
            self.sanitized_text = self.sanitized_text.replace(item['value'], item['replacement'])
        
        # Determine risk level
        risk_level = self.assess_risk_level()
        
        # Build output
        output = {
            "has_sensitive_data": len(self.detected_items) > 0,
            "risk_level": risk_level,
            "detected_items": self.detected_items,
            "sanitized_text": self.sanitized_text,
            "explanation": self.generate_explanation()
        }
        
        return output
    
    def assess_risk_level(self) -> str:
        """
        Assess the overall risk level based on detected items.
        """
        if not self.detected_items:
            return "LOW"
        
        # Count high-risk items
        high_risk_types = ['API_KEY', 'TOKEN', 'PASSWORD', 'PII']
        high_risk_count = sum(1 for item in self.detected_items if item['type'] in high_risk_types)
        
        if high_risk_count >= 3:
            return "HIGH"
        elif high_risk_count >= 1:
            return "MEDIUM"
        else:
            return "LOW"
    
    def generate_explanation(self) -> str:
        """
        Generate a human-readable explanation of what was detected.
        """
        if not self.detected_items:
            return "No sensitive data detected"
        
        type_counts = {}
        for item in self.detected_items:
            type_counts[item['type']] = type_counts.get(item['type'], 0) + 1
        
        explanations = []
        for item_type, count in type_counts.items():
            explanations.append(f"{count} {item_type.lower()}(s)")
        
        return f"Detected: {', '.join(explanations)}"
    
    def sanitize_to_json(self, text: str, pretty: bool = True) -> str:
        """
        Sanitize text and return JSON output.
        """
        result = self.sanitize(text)
        if pretty:
            return json.dumps(result, indent=2)
        return json.dumps(result)


def main():
    """
    Example usage of the SecuritySanitizer.
    """
    sanitizer = SecuritySanitizer()
    
    # Example from the specification
    example_input = "My API key is sk-abc123xyz and password=admin123"
    result = sanitizer.sanitize(example_input)
    
    print("Input:", example_input)
    print("\nSanitized Output:")
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
