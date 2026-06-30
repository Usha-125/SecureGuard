"""
Example usage of the SecuritySanitizer agent.
Demonstrates various detection scenarios.
"""

import json
from security_sanitizer import SecuritySanitizer


def example_1_basic_api_key():
    """Example 1: Basic API key detection."""
    print("="*70)
    print("Example 1: Basic API Key Detection")
    print("="*70)
    
    sanitizer = SecuritySanitizer()
    text = "My API key is sk-abc123xyz456789def456"
    result = sanitizer.sanitize(text)
    
    print(f"Input: {text}")
    print(f"\nSanitized Output:")
    print(json.dumps(result, indent=2))
    print()


def example_2_multiple_secrets():
    """Example 2: Multiple secrets in one text."""
    print("="*70)
    print("Example 2: Multiple Secrets Detection")
    print("="*70)
    
    sanitizer = SecuritySanitizer()
    text = """
    Configuration:
    api_key=sk-1234567890abcdef
    database_url=mongodb://user:secret@localhost:27017/mydb
    jwt_token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ
    admin_password=SuperSecret123!
    """
    result = sanitizer.sanitize(text)
    
    print(f"Input: {text}")
    print(f"\nSanitized Output:")
    print(json.dumps(result, indent=2))
    print()


def example_3_pii_detection():
    """Example 3: PII detection."""
    print("="*70)
    print("Example 3: PII Detection")
    print("="*70)
    
    sanitizer = SecuritySanitizer()
    text = "My SSN is 123-45-6789 and email is john.doe@gmail.com"
    result = sanitizer.sanitize(text)
    
    print(f"Input: {text}")
    print(f"\nSanitized Output:")
    print(json.dumps(result, indent=2))
    print()


def example_4_ssh_keys():
    """Example 4: SSH key detection."""
    print("="*70)
    print("Example 4: SSH Key Detection")
    print("="*70)
    
    sanitizer = SecuritySanitizer()
    text = """
    Here is my private key:
    -----BEGIN RSA PRIVATE KEY-----
    MIIEpAIBAAKCAQEA2Z3qX2B8Y9N7v1K3m5P8Q4R6S9T2W7Y4C1F8D5E3G6H7I8J9
    K0L1M2N3O4P5Q6R7S8T9U0V1W2X3Y4Z5A6B7C8D9E0F1G2H3I4J5K6L7M8N9O0P1
    -----END RSA PRIVATE KEY-----
    """
    result = sanitizer.sanitize(text)
    
    print(f"Input: {text[:100]}...")
    print(f"\nSanitized Output:")
    print(json.dumps(result, indent=2))
    print()


def example_5_cloud_credentials():
    """Example 5: Cloud credentials detection."""
    print("="*70)
    print("Example 5: Cloud Credentials Detection")
    print("="*70)
    
    sanitizer = SecuritySanitizer()
    text = """
    AWS Configuration:
    aws_access_key_id=AKIAIOSFODNN7EXAMPLE
    aws_secret_access_key=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
    """
    result = sanitizer.sanitize(text)
    
    print(f"Input: {text}")
    print(f"\nSanitized Output:")
    print(json.dumps(result, indent=2))
    print()


def example_6_internal_infrastructure():
    """Example 6: Internal infrastructure references."""
    print("="*70)
    print("Example 6: Internal Infrastructure Detection")
    print("="*70)
    
    sanitizer = SecuritySanitizer()
    text = "Connect to internal API at http://internal-api.company.com:8080 or use 192.168.1.100"
    result = sanitizer.sanitize(text)
    
    print(f"Input: {text}")
    print(f"\nSanitized Output:")
    print(json.dumps(result, indent=2))
    print()


def example_7_safe_text():
    """Example 7: Safe text with no secrets."""
    print("="*70)
    print("Example 7: Safe Text (No Secrets)")
    print("="*70)
    
    sanitizer = SecuritySanitizer()
    text = "Hello, how can I help you with your coding project today?"
    result = sanitizer.sanitize(text)
    
    print(f"Input: {text}")
    print(f"\nSanitized Output:")
    print(json.dumps(result, indent=2))
    print()


def example_8_specification_example():
    """Example 8: The exact example from the specification."""
    print("="*70)
    print("Example 8: Specification Example")
    print("="*70)
    
    sanitizer = SecuritySanitizer()
    text = "My API key is sk-abc123xyz and password=admin123"
    result = sanitizer.sanitize(text)
    
    print(f"Input: {text}")
    print(f"\nSanitized Output:")
    print(json.dumps(result, indent=2))
    print()


def example_9_entropy_detection():
    """Example 9: High entropy string detection."""
    print("="*70)
    print("Example 9: High Entropy String Detection")
    print("="*70)
    
    sanitizer = SecuritySanitizer()
    
    # Test entropy calculation
    low_entropy = "aaaaaaaaaaaaaaaa"
    high_entropy = "aB3xY9zQ2pL8mN4vC7"
    
    print(f"Low entropy string: {low_entropy}")
    print(f"Entropy: {sanitizer.calculate_entropy(low_entropy):.2f}")
    print(f"Is high entropy: {sanitizer.is_high_entropy(low_entropy)}")
    print()
    
    print(f"High entropy string: {high_entropy}")
    print(f"Entropy: {sanitizer.calculate_entropy(high_entropy):.2f}")
    print(f"Is high entropy: {sanitizer.is_high_entropy(high_entropy)}")
    print()


def example_10_json_output():
    """Example 10: JSON output format."""
    print("="*70)
    print("Example 10: JSON Output Format")
    print("="*70)
    
    sanitizer = SecuritySanitizer()
    text = "api_key=sk-123456"
    
    # Pretty JSON
    pretty_json = sanitizer.sanitize_to_json(text, pretty=True)
    print("Pretty JSON Output:")
    print(pretty_json)
    print()
    
    # Compact JSON
    compact_json = sanitizer.sanitize_to_json(text, pretty=False)
    print("Compact JSON Output:")
    print(compact_json)
    print()


def main():
    """Run all examples."""
    print("\n" + "="*70)
    print("SECURITY SANITIZER - EXAMPLE USAGE")
    print("="*70 + "\n")
    
    example_1_basic_api_key()
    example_2_multiple_secrets()
    example_3_pii_detection()
    example_4_ssh_keys()
    example_5_cloud_credentials()
    example_6_internal_infrastructure()
    example_7_safe_text()
    example_8_specification_example()
    example_9_entropy_detection()
    example_10_json_output()
    
    print("="*70)
    print("All examples completed!")
    print("="*70)


if __name__ == "__main__":
    main()
