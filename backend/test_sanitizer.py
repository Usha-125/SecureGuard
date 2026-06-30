"""
Test suite for the SecuritySanitizer.
"""

import unittest
import json
from security_sanitizer import SecuritySanitizer


class TestSecuritySanitizer(unittest.TestCase):
    
    def setUp(self):
        self.sanitizer = SecuritySanitizer()
    
    def test_api_key_detection(self):
        """Test detection of API keys."""
        text = "My API key is sk-abc123xyz456789def456"
        result = self.sanitizer.sanitize(text)
        self.assertTrue(result['has_sensitive_data'])
        self.assertIn('[REDACTED_API_KEY]', result['sanitized_text'])
    
    def test_password_detection(self):
        """Test detection of passwords."""
        text = "password=admin123"
        result = self.sanitizer.sanitize(text)
        self.assertTrue(result['has_sensitive_data'])
        self.assertIn('[REDACTED_PASSWORD]', result['sanitized_text'])
    
    def test_token_detection(self):
        """Test detection of tokens."""
        text = "bearer_token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9"
        result = self.sanitizer.sanitize(text)
        self.assertTrue(result['has_sensitive_data'])
        self.assertIn('[REDACTED_TOKEN]', result['sanitized_text'])
    
    def test_database_url_detection(self):
        """Test detection of database URLs."""
        text = "database_url=mongodb://user:pass@localhost:27017/db"
        result = self.sanitizer.sanitize(text)
        self.assertTrue(result['has_sensitive_data'])
        self.assertIn('[REDACTED_DATABASE_URL]', result['sanitized_text'])
    
    def test_ssh_key_detection(self):
        """Test detection of SSH keys."""
        text = """-----BEGIN RSA PRIVATE KEY-----
MIIEpAIBAAKCAQEA2Z3qX2B8Y9N7v1K3m5P8Q4R6S9T2W7Y4C1F8D5E3G6H7I8J9
-----END RSA PRIVATE KEY-----"""
        result = self.sanitizer.sanitize(text)
        self.assertTrue(result['has_sensitive_data'])
        self.assertIn('[REDACTED_PRIVATE_KEY]', result['sanitized_text'])
    
    def test_pii_detection_ssn(self):
        """Test detection of SSN."""
        text = "My SSN is 123-45-6789"
        result = self.sanitizer.sanitize(text)
        self.assertTrue(result['has_sensitive_data'])
        self.assertIn('[REDACTED_SSN]', result['sanitized_text'])
    
    def test_pii_detection_email(self):
        """Test detection of email addresses."""
        text = "Contact me at john.doe@gmail.com"
        result = self.sanitizer.sanitize(text)
        self.assertTrue(result['has_sensitive_data'])
        self.assertIn('[REDACTED_EMAIL]', result['sanitized_text'])
    
    def test_private_ip_detection(self):
        """Test detection of private IP addresses."""
        text = "Server at 192.168.1.100"
        result = self.sanitizer.sanitize(text)
        self.assertTrue(result['has_sensitive_data'])
        self.assertIn('[REDACTED_IP]', result['sanitized_text'])
    
    def test_no_sensitive_data(self):
        """Test text with no sensitive data."""
        text = "Hello world, this is a safe message."
        result = self.sanitizer.sanitize(text)
        self.assertFalse(result['has_sensitive_data'])
        self.assertEqual(result['sanitized_text'], text)
    
    def test_specification_example(self):
        """Test the exact example from the specification."""
        text = "My API key is sk-abc123xyz and password=admin123"
        result = self.sanitizer.sanitize(text)
        
        self.assertTrue(result['has_sensitive_data'])
        self.assertEqual(result['risk_level'], 'HIGH')
        self.assertIn('[REDACTED_API_KEY]', result['sanitized_text'])
        self.assertIn('[REDACTED_PASSWORD]', result['sanitized_text'])
    
    def test_multiple_secrets(self):
        """Test detection of multiple secrets."""
        text = "api_key=sk-123, token=abc456, password=secret"
        result = self.sanitizer.sanitize(text)
        
        self.assertTrue(result['has_sensitive_data'])
        self.assertEqual(result['risk_level'], 'HIGH')
        self.assertGreaterEqual(len(result['detected_items']), 3)
    
    def test_entropy_calculation(self):
        """Test entropy calculation."""
        # Low entropy (repeating characters)
        low_entropy = self.sanitizer.calculate_entropy("aaaaaaaa")
        self.assertLess(low_entropy, 1.0)
        
        # High entropy (random string)
        high_entropy = self.sanitizer.calculate_entropy("aB3xY9zQ2pL8mN4vC7")
        self.assertGreater(high_entropy, 3.0)
    
    def test_high_entropy_detection(self):
        """Test high entropy string detection."""
        # Should be detected as high entropy
        self.assertTrue(self.sanitizer.is_high_entropy("aB3xY9zQ2pL8mN4vC7"))
        
        # Should not be detected (too short)
        self.assertFalse(self.sanitizer.is_high_entropy("aB3x"))
        
        # Should not be detected (low entropy)
        self.assertFalse(self.sanitizer.is_high_entropy("aaaaaaaaaaaaaaaa"))
    
    def test_json_output_format(self):
        """Test that JSON output matches required format."""
        text = "My API key is sk-abc123xyz"
        result = self.sanitizer.sanitize(text)
        
        # Check required fields
        self.assertIn('has_sensitive_data', result)
        self.assertIn('risk_level', result)
        self.assertIn('detected_items', result)
        self.assertIn('sanitized_text', result)
        self.assertIn('explanation', result)
        
        # Check types
        self.assertIsInstance(result['has_sensitive_data'], bool)
        self.assertIsInstance(result['risk_level'], str)
        self.assertIsInstance(result['detected_items'], list)
        self.assertIsInstance(result['sanitized_text'], str)
        self.assertIsInstance(result['explanation'], str)
    
    def test_detected_item_structure(self):
        """Test that detected items have correct structure."""
        text = "api_key=sk-abc123xyz"
        result = self.sanitizer.sanitize(text)
        
        if result['detected_items']:
            item = result['detected_items'][0]
            self.assertIn('type', item)
            self.assertIn('value', item)
            self.assertIn('replacement', item)
            
            self.assertIn(item['type'], ['API_KEY', 'TOKEN', 'PASSWORD', 'PII', 'INTERNAL', 'OTHER'])
            self.assertIsInstance(item['value'], str)
            self.assertIsInstance(item['replacement'], str)
    
    def test_risk_level_assessment(self):
        """Test risk level assessment."""
        # No secrets
        result = self.sanitizer.sanitize("Hello world")
        self.assertEqual(result['risk_level'], 'LOW')
        
        # One secret
        result = self.sanitizer.sanitize("api_key=sk-123")
        self.assertEqual(result['risk_level'], 'MEDIUM')
        
        # Multiple secrets
        result = self.sanitizer.sanitize("api_key=sk-123 token=abc password=secret")
        self.assertEqual(result['risk_level'], 'HIGH')


def run_tests():
    """Run all tests and display results."""
    suite = unittest.TestLoader().loadTestsFromTestCase(TestSecuritySanitizer)
    runner = unittest.TextTestRunner(verbosity=2)
    result = runner.run(suite)
    
    print("\n" + "="*70)
    print(f"Tests run: {result.testsRun}")
    print(f"Successes: {result.testsRun - len(result.failures) - len(result.errors)}")
    print(f"Failures: {len(result.failures)}")
    print(f"Errors: {len(result.errors)}")
    print("="*70)
    
    return result.wasSuccessful()


if __name__ == "__main__":
    run_tests()
