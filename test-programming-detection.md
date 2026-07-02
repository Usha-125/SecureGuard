# Dell SecureAI Guard - Programming Language Detection Test Cases

## Test Case 1: PowerShell/Shell Password Detection

### Input Code (20+ lines)
```powershell
# PowerShell password assignments with realistic sensitive data
$password = "P@ssw0rd!2024"
$pwd = "MyS3cr3t#456"
$secret = "T0k3n$789XYZ"
$token = "K3y!101112ABC"
$apikey = "API@131415DEF"

# Mixed case
$Password = "Adm1nP@ss2024"
$PWD = "S3cr3tP@ss456"
$SECRET = "T0k3nS3cr789"
$TOKEN = "K3yS3cr101112"
$APIKEY = "Ap1K3y131415"

# With special characters
$password = "P@ss!#$%^&*()"
$pwd = "Pwd_+-={}[]|\:"
$secret = "S3cr3t<>?/~"
$token = "T0k3n!@#$%^&*"
$apikey = "Ap1K3y_+-=[]"

# Multi-line assignments
$password = @"
multi
line
password
with
sensitive
data
"@

# Array of passwords
$passwords = @("P@ss1", "S3cr2", "T0k3n3")
```

### Expected Output
```
$password = "<PASSWORD VALUE>"
$pwd = "<PASSWORD VALUE>"
$secret = "<PASSWORD VALUE>"
$token = "<PASSWORD VALUE>"
$apikey = "<PASSWORD VALUE>"
$Password = "<PASSWORD VALUE>"
$PWD = "<PASSWORD VALUE>"
$SECRET = "<PASSWORD VALUE>"
$TOKEN = "<PASSWORD VALUE>"
$APIKEY = "<PASSWORD VALUE>"
$password = "<PASSWORD VALUE>"
$pwd = "<PASSWORD VALUE>"
$secret = "<PASSWORD VALUE>"
$token = "<PASSWORD VALUE>"
$apikey = "<PASSWORD VALUE>"
$password = "<PASSWORD VALUE>"
$passwords = @("<PASSWORD VALUE>", "<PASSWORD VALUE>", "<PASSWORD VALUE>")
```

---

## Test Case 2: Python Password Detection

### Input Code (20+ lines)
```python
# Python password assignments with realistic sensitive data
password = "D3llS3cur3!2024"
pwd = "MyP@ssw0rd#456"
secret = "S3cr3tT0k3n$789"
token = "AuthT0k3n!101112"
api_key = "sk_live_5123456789abcdef"
apikey = "pk_test_67890123456789"

# With type hints
password: str = "P@ssw0rd!2024"
pwd: str = "MyS3cr3t#456"
secret: str = "T0k3n$789XYZ"

# Dictionary assignments
config = {
    "password": "D3llS3cur3!2024",
    "pwd": "MyP@ssw0rd#456",
    "secret": "S3cr3tT0k3n$789",
    "token": "AuthT0k3n!101112",
    "api_key": "sk_live_5123456789abcdef"
}

# Class attributes
class Config:
    password = "D3llS3cur3!2024"
    pwd = "MyP@ssw0rd#456"
    secret = "S3cr3tT0k3n$789"
    token = "AuthT0k3n!101112"
    api_key = "sk_live_5123456789abcdef"

# With special characters
password = "P@ss!#$%^&*()"
pwd = "Pwd_+-={}[]|\:"
secret = "S3cr3t<>?/~"

# Multi-line strings
password = """multi
line
password
with
sensitive
data"""
```

### Expected Output
```
password = "<PASSWORD VALUE>"
pwd = "<PASSWORD VALUE>"
secret = "<PASSWORD VALUE>"
token = "<PASSWORD VALUE>"
api_key = "<PASSWORD VALUE>"
apikey = "<PASSWORD VALUE>"
password: str = "<PASSWORD VALUE>"
pwd: str = "<PASSWORD VALUE>"
secret: str = "<PASSWORD VALUE>"
config = {
    "password": "<PASSWORD VALUE>",
    "pwd": "<PASSWORD VALUE>",
    "secret": "<PASSWORD VALUE>",
    "token": "<PASSWORD VALUE>",
    "api_key": "<PASSWORD VALUE>"
}
class Config:
    password = "<PASSWORD VALUE>"
    pwd = "<PASSWORD VALUE>"
    secret = "<PASSWORD VALUE>"
    token = "<PASSWORD VALUE>"
    api_key = "<PASSWORD VALUE>"
password = "<PASSWORD VALUE>"
pwd = "<PASSWORD VALUE>"
secret = "<PASSWORD VALUE>"
password = "<PASSWORD VALUE>"
```

---

## Test Case 3: JavaScript/TypeScript Password Detection

### Input Code (20+ lines)
```javascript
// JavaScript password assignments with realistic sensitive data
const password = "D3llS3cur3!2024";
const pwd = "MyP@ssw0rd#456";
const secret = "S3cr3tT0k3n$789";
const token = "AuthT0k3n!101112";
const apiKey = "sk_live_5123456789abcdef";

// let keyword
let password = "P@ssw0rd!2024";
let pwd = "MyS3cr3t#456";
let secret = "T0k3n$789XYZ";
let token = "K3y!101112ABC";
let apiKey = "sk_live_5123456789abcdef";

// var keyword
var password = "Adm1nP@ss2024";
var pwd = "S3cr3tP@ss456";
var secret = "T0k3nS3cr789";

// Object properties
const config = {
    password: "D3llS3cur3!2024",
    pwd: "MyP@ssw0rd#456",
    secret: "S3cr3tT0k3n$789",
    token: "AuthT0k3n!101112",
    apiKey: "sk_live_5123456789abcdef"
};

// Class properties
class Config {
    constructor() {
        this.password = "P@ss!#$%^&*()";
        this.pwd = "Pwd_+-=[]";
        this.secret = "S3cr3t<>?/~";
        this.token = "T0k3n!@#$%^&*";
        this.apiKey = "Ap1K3y_+-=[]";
    }
}
```

### Expected Output
```
const password = "<PASSWORD VALUE>";
const pwd = "<PASSWORD VALUE>";
const secret = "<PASSWORD VALUE>";
const token = "<PASSWORD VALUE>";
const apiKey = "<PASSWORD VALUE>";
let password = "<PASSWORD VALUE>";
let pwd = "<PASSWORD VALUE>";
let secret = "<PASSWORD VALUE>";
let token = "<PASSWORD VALUE>";
let apiKey = "<PASSWORD VALUE>";
var password = "<PASSWORD VALUE>";
var pwd = "<PASSWORD VALUE>";
var secret = "<PASSWORD VALUE>";
const config = {
    password: "<PASSWORD VALUE>",
    pwd: "<PASSWORD VALUE>",
    secret: "<PASSWORD VALUE>",
    token: "<PASSWORD VALUE>",
    apiKey: "<PASSWORD VALUE>"
};
class Config {
    constructor() {
        this.password = "<PASSWORD VALUE>";
        this.pwd = "<PASSWORD VALUE>";
        this.secret = "<PASSWORD VALUE>";
        this.token = "<PASSWORD VALUE>";
        this.apiKey = "<PASSWORD VALUE>";
    }
}
```

---

## Test Case 4: Java Password Detection

### Input Code (20+ lines)
```java
// Java password assignments with realistic sensitive data
String password = "D3llS3cur3!2024";
String pwd = "MyP@ssw0rd#456";
String secret = "S3cr3tT0k3n$789";
String token = "AuthT0k3n!101112";
String apiKey = "sk_live_5123456789abcdef";

// With access modifiers
private String password = "P@ssw0rd!2024";
public String pwd = "MyS3cr3t#456";
protected String secret = "T0k3n$789XYZ";
String token = "K3y!101112ABC";

// Static fields
private static String password = "Adm1nP@ss2024";
public static String pwd = "S3cr3tP@ss456";
protected static String secret = "T0k3nS3cr789";

// Class constructor
public Config() {
    this.password = "P@ss!#$%^&*()";
    this.pwd = "Pwd_+-=[]";
    this.secret = "S3cr3t<>?/~";
    this.token = "T0k3n!@#$%^&*";
    this.apiKey = "Ap1K3y_+-=[]";
}

// Method parameters
public void setPassword(String password) {
    this.password = password;
}

public void setPwd(String pwd) {
    this.pwd = pwd;
}
```

### Expected Output
```
String password = "<PASSWORD VALUE>";
String pwd = "<PASSWORD VALUE>";
String secret = "<PASSWORD VALUE>";
String token = "<PASSWORD VALUE>";
String apiKey = "<PASSWORD VALUE>";
private String password = "<PASSWORD VALUE>";
public String pwd = "<PASSWORD VALUE>";
protected String secret = "<PASSWORD VALUE>";
String token = "<PASSWORD VALUE>";
private static String password = "<PASSWORD VALUE>";
public static String pwd = "<PASSWORD VALUE>";
protected static String secret = "<PASSWORD VALUE>";
public Config() {
    this.password = "<PASSWORD VALUE>";
    this.pwd = "<PASSWORD VALUE>";
    this.secret = "<PASSWORD VALUE>";
    this.token = "<PASSWORD VALUE>";
    this.apiKey = "<PASSWORD VALUE>";
}
public void setPassword(String password) {
    this.password = password;
}
public void setPwd(String pwd) {
    this.pwd = pwd;
}
```

---

## Test Case 5: C# Password Detection

### Input Code (20+ lines)
```csharp
// C# password assignments with realistic sensitive data
string password = "D3llS3cur3!2024";
string pwd = "MyP@ssw0rd#456";
string secret = "S3cr3tT0k3n$789";
string token = "AuthT0k3n!101112";
string apiKey = "sk_live_5123456789abcdef";

// With access modifiers
private string password = "P@ssw0rd!2024";
public string pwd = "MyS3cr3t#456";
protected string secret = "T0k3n$789XYZ";
internal string token = "K3y!101112ABC";

// Static fields
private static string password = "Adm1nP@ss2024";
public static string pwd = "S3cr3tP@ss456";
protected static string secret = "T0k3nS3cr789";

// Properties
public string Password { get; set; } = "P@ss!#$%^&*()";
public string Pwd { get; set; } = "Pwd_+-=[]";
public string Secret { get; set; } = "S3cr3t<>?/~";

// Constructor
public Config() {
    this.password = "D3llS3cur3!2024";
    this.pwd = "MyP@ssw0rd#456";
    this.secret = "S3cr3tT0k3n$789";
    this.token = "AuthT0k3n!101112";
    this.apiKey = "sk_live_5123456789abcdef";
}

// Dictionary
var config = new Dictionary<string, string> {
    {"password", "P@ssw0rd!2024"},
    {"pwd", "MyS3cr3t#456"},
    {"secret", "T0k3n$789XYZ"}
};
```

### Expected Output
```
string password = "<PASSWORD VALUE>";
string pwd = "<PASSWORD VALUE>";
string secret = "<PASSWORD VALUE>";
string token = "<PASSWORD VALUE>";
string apiKey = "<PASSWORD VALUE>";
private string password = "<PASSWORD VALUE>";
public string pwd = "<PASSWORD VALUE>";
protected string secret = "<PASSWORD VALUE>";
internal string token = "<PASSWORD VALUE>";
private static string password = "<PASSWORD VALUE>";
public static string pwd = "<PASSWORD VALUE>";
protected static string secret = "<PASSWORD VALUE>";
public string Password { get; set; } = "<PASSWORD VALUE>";
public string Pwd { get; set; } = "<PASSWORD VALUE>";
public string Secret { get; set; } = "<PASSWORD VALUE>";
public Config() {
    this.password = "<PASSWORD VALUE>";
    this.pwd = "<PASSWORD VALUE>";
    this.secret = "<PASSWORD VALUE>";
    this.token = "<PASSWORD VALUE>";
    this.apiKey = "<PASSWORD VALUE>";
}
var config = new Dictionary<string, string> {
    {"password", "<PASSWORD VALUE>"},
    {"pwd", "<PASSWORD VALUE>"},
    {"secret", "<PASSWORD VALUE>"}
};
```

---

## Test Case 6: Go Password Detection

### Input Code (20+ lines)
```go
// Go password assignments with realistic sensitive data
password := "D3llS3cur3!2024"
pwd := "MyP@ssw0rd#456"
secret := "S3cr3tT0k3n$789"
token := "AuthT0k3n!101112"
apiKey := "sk_live_5123456789abcdef"

// With var keyword
var password string = "P@ssw0rd!2024"
var pwd string = "MyS3cr3t#456"
var secret string = "T0k3n$789XYZ"
var token string = "K3y!101112ABC"
var apiKey string = "sk_live_5123456789abcdef"

// Struct fields
type Config struct {
    Password string
    Pwd string
    Secret string
    Token string
    ApiKey string
}

// Struct initialization
config := Config{
    Password: "P@ss!#$%^&*()",
    Pwd: "Pwd_+-=[]",
    Secret: "S3cr3t<>?/~",
    Token: "T0k3n!@#$%^&*",
    ApiKey: "Ap1K3y_+-=[]",
}

// Map
config := map[string]string{
    "password": "D3llS3cur3!2024",
    "pwd": "MyP@ssw0rd#456",
    "secret": "S3cr3tT0k3n$789",
    "token": "AuthT0k3n!101112",
    "apiKey": "sk_live_5123456789abcdef",
}
```

### Expected Output
```
password := "<PASSWORD VALUE>"
pwd := "<PASSWORD VALUE>"
secret := "<PASSWORD VALUE>"
token := "<PASSWORD VALUE>"
apiKey := "<PASSWORD VALUE>"
var password string = "<PASSWORD VALUE>"
var pwd string = "<PASSWORD VALUE>"
var secret string = "<PASSWORD VALUE>"
var token string = "<PASSWORD VALUE>"
var apiKey string = "<PASSWORD VALUE>"
type Config struct {
    Password string
    Pwd string
    Secret string
    Token string
    ApiKey string
}
config := Config{
    Password: "<PASSWORD VALUE>",
    Pwd: "<PASSWORD VALUE>",
    Secret: "<PASSWORD VALUE>",
    Token: "<PASSWORD VALUE>",
    ApiKey: "<PASSWORD VALUE>",
}
config := map[string]string{
    "password": "<PASSWORD VALUE>",
    "pwd": "<PASSWORD VALUE>",
    "secret": "<PASSWORD VALUE>",
    "token": "<PASSWORD VALUE>",
    "apiKey": "<PASSWORD VALUE>",
}
```

---

## Test Case 7: Rust Password Detection

### Input Code (20+ lines)
```rust
// Rust password assignments with realistic sensitive data
let password = "D3llS3cur3!2024";
let pwd = "MyP@ssw0rd#456";
let secret = "S3cr3tT0k3n$789";
let token = "AuthT0k3n!101112";
let api_key = "sk_live_5123456789abcdef";

// With mut keyword
let mut password = "P@ssw0rd!2024";
let mut pwd = "MyS3cr3t#456";
let mut secret = "T0k3n$789XYZ";
let mut token = "K3y!101112ABC";

// With type annotations
let password: &str = "Adm1nP@ss2024";
let pwd: &str = "S3cr3tP@ss456";
let secret: &str = "T0k3nS3cr789";
let token: &str = "K3yS3cr101112";
let api_key: &str = "sk_live_5123456789abcdef";

// Struct fields
struct Config {
    password: String,
    pwd: String,
    secret: String,
    token: String,
    api_key: String,
}

// Struct initialization
let config = Config {
    password: String::from("P@ss!#$%^&*()"),
    pwd: String::from("Pwd_+-=[]"),
    secret: String::from("S3cr3t<>?/~"),
    token: String::from("T0k3n!@#$%^&*"),
    api_key: String::from("Ap1K3y_+-=[]"),
};

// HashMap
use std::collections::HashMap;
let mut config: HashMap<&str, &str> = HashMap::new();
config.insert("password", "D3llS3cur3!2024");
config.insert("pwd", "MyP@ssw0rd#456");
config.insert("secret", "S3cr3tT0k3n$789");
config.insert("token", "AuthT0k3n!101112");
config.insert("api_key", "sk_live_5123456789abcdef");
```

### Expected Output
```
let password = "<PASSWORD VALUE>";
let pwd = "<PASSWORD VALUE>";
let secret = "<PASSWORD VALUE>";
let token = "<PASSWORD VALUE>";
let api_key = "<PASSWORD VALUE>";
let mut password = "<PASSWORD VALUE>";
let mut pwd = "<PASSWORD VALUE>";
let mut secret = "<PASSWORD VALUE>";
let mut token = "<PASSWORD VALUE>";
let password: &str = "<PASSWORD VALUE>";
let pwd: &str = "<PASSWORD VALUE>";
let secret: &str = "<PASSWORD VALUE>";
let token: &str = "<PASSWORD VALUE>";
let api_key: &str = "<PASSWORD VALUE>";
struct Config {
    password: String,
    pwd: String,
    secret: String,
    token: String,
    api_key: String,
}
let config = Config {
    password: String::from("<PASSWORD VALUE>"),
    pwd: String::from("<PASSWORD VALUE>"),
    secret: String::from("<PASSWORD VALUE>"),
    token: String::from("<PASSWORD VALUE>"),
    api_key: String::from("<PASSWORD VALUE>"),
};
use std::collections::HashMap;
let mut config: HashMap<&str, &str> = HashMap::new();
config.insert("password", "<PASSWORD VALUE>");
config.insert("pwd", "<PASSWORD VALUE>");
config.insert("secret", "<PASSWORD VALUE>");
config.insert("token", "<PASSWORD VALUE>");
config.insert("api_key", "<PASSWORD VALUE>");
```

---

## Test Case 8: C Password Detection

### Input Code (20+ lines)
```c
// C password assignments with realistic sensitive data
char* password = "D3llS3cur3!2024";
char* pwd = "MyP@ssw0rd#456";
char* secret = "S3cr3tT0k3n$789";
char* token = "AuthT0k3n!101112";

// With const
const char* password = "P@ssw0rd!2024";
const char* pwd = "MyS3cr3t#456";
const char* secret = "T0k3n$789XYZ";
const char* token = "K3y!101112ABC";

// Array declaration
char password[] = "Adm1nP@ss2024";
char pwd[] = "S3cr3tP@ss456";
char secret[] = "T0k3nS3cr789";
char token[] = "K3yS3cr101112";

// Struct fields
struct Config {
    char* password;
    char* pwd;
    char* secret;
    char* token;
};

// Struct initialization
struct Config config = {
    .password = "P@ss!#$%^&*()",
    .pwd = "Pwd_+-=[]",
    .secret = "S3cr3t<>?/~",
    .token = "T0k3n!@#$%^&*"
};

// Assignment in function
void setPassword(char* password) {
    config.password = password;
}

void setPwd(char* pwd) {
    config.pwd = pwd;
}

void setSecret(char* secret) {
    config.secret = secret;
}
```

### Expected Output
```
char* password = "<PASSWORD VALUE>";
char* pwd = "<PASSWORD VALUE>";
char* secret = "<PASSWORD VALUE>";
char* token = "<PASSWORD VALUE>";
const char* password = "<PASSWORD VALUE>";
const char* pwd = "<PASSWORD VALUE>";
const char* secret = "<PASSWORD VALUE>";
const char* token = "<PASSWORD VALUE>";
char password[] = "<PASSWORD VALUE>";
char pwd[] = "<PASSWORD VALUE>";
char secret[] = "<PASSWORD VALUE>";
char token[] = "<PASSWORD VALUE>";
struct Config {
    char* password;
    char* pwd;
    char* secret;
    char* token;
};
struct Config config = {
    .password = "<PASSWORD VALUE>",
    .pwd = "<PASSWORD VALUE>",
    .secret = "<PASSWORD VALUE>",
    .token = "<PASSWORD VALUE>"
};
void setPassword(char* password) {
    config.password = password;
}
void setPwd(char* pwd) {
    config.pwd = pwd;
}
void setSecret(char* secret) {
    config.secret = secret;
}
```

---

## Test Case 9: .NET Config Password Detection

### Input Code (20+ lines)
```csharp
// .NET configuration patterns with realistic sensitive data
config.Add("password", "D3llS3cur3!2024");
config.Add("pwd", "MyP@ssw0rd#456");
config.Add("secret", "S3cr3tT0k3n$789");
config.Add("token", "AuthT0k3n!101112");
config.Add("apiKey", "sk_live_5123456789abcdef");

// With chaining
builder.Configuration.Add("password", "P@ssw0rd!2024")
                .Add("pwd", "MyS3cr3t#456")
                .Add("secret", "T0k3n$789XYZ")
                .Add("token", "K3y!101112ABC")
                .Add("apiKey", "sk_live_5123456789abcdef");

// In appsettings.json format
{
  "password": "Adm1nP@ss2024",
  "pwd": "S3cr3tP@ss456",
  "secret": "T0k3nS3cr789",
  "token": "K3yS3cr101112",
  "apiKey": "sk_live_5123456789abcdef"
}

// IConfiguration usage
var password = config["password"];
var pwd = config["pwd"];
var secret = config["secret"];
var token = config["token"];
var apiKey = config["apiKey"];

// With GetValue
var password = config.GetValue<string>("password");
var pwd = config.GetValue<string>("pwd");
var secret = config.GetValue<string>("secret");
var token = config.GetValue<string>("token");
var apiKey = config.GetValue<string>("apiKey");
```

### Expected Output
```
config.Add("password", "<PASSWORD VALUE>");
config.Add("pwd", "<PASSWORD VALUE>");
config.Add("secret", "<PASSWORD VALUE>");
config.Add("token", "<PASSWORD VALUE>");
config.Add("apiKey", "<PASSWORD VALUE>");
builder.Configuration.Add("password", "<PASSWORD VALUE>")
                .Add("pwd", "<PASSWORD VALUE>")
                .Add("secret", "<PASSWORD VALUE>")
                .Add("token", "<PASSWORD VALUE>")
                .Add("apiKey", "<PASSWORD VALUE>");
{
  "password": "<PASSWORD VALUE>",
  "pwd": "<PASSWORD VALUE>",
  "secret": "<PASSWORD VALUE>",
  "token": "<PASSWORD VALUE>",
  "apiKey": "<PASSWORD VALUE>"
}
var password = config["password"];
var pwd = config["pwd"];
var secret = config["secret"];
var token = config["token"];
var apiKey = config["apiKey"];
var password = config.GetValue<string>("password");
var pwd = config.GetValue<string>("pwd");
var secret = config.GetValue<string>("secret");
var token = config.GetValue<string>("token");
var apiKey = config.GetValue<string>("apiKey");
```

---

## Test Case 10: Environment Variable Password Detection

### Input Code (20+ lines)
```bash
# Environment variable assignments with realistic sensitive data
PASSWORD=D3llS3cur3!2024
PWD=MyP@ssw0rd#456
SECRET=S3cr3tT0k3n$789
TOKEN=AuthT0k3n!101112
API_KEY=sk_live_5123456789abcdef

# With export
export PASSWORD=P@ssw0rd!2024
export PWD=MyS3cr3t#456
export SECRET=T0k3n$789XYZ
export TOKEN=K3y!101112ABC
export API_KEY=sk_live_5123456789abcdef

# With special characters
PASSWORD=P@ss!#$%^&*()
PWD=Pwd_+-={}[]|\:
SECRET=S3cr3t<>?/~
TOKEN=T0k3n!@#$%^&*
API_KEY=Ap1K3y_+-=[]

# In Docker compose
environment:
  - PASSWORD=Adm1nP@ss2024
  - PWD=S3cr3tP@ss456
  - SECRET=T0k3nS3cr789
  - TOKEN=K3yS3cr101112
  - API_KEY=sk_live_5123456789abcdef

# In Kubernetes
env:
  - name: PASSWORD
    value: "P@ss!#$%^&*()"
  - name: PWD
    value: "Pwd_+-=[]"
  - name: SECRET
    value: "S3cr3t<>?/~"
  - name: TOKEN
    value: "T0k3n!@#$%^&*"
  - name: API_KEY
    value: "Ap1K3y_+-=[]"
```

### Expected Output
```
PASSWORD=<PASSWORD VALUE>
PWD=<PASSWORD VALUE>
SECRET=<PASSWORD VALUE>
TOKEN=<PASSWORD VALUE>
API_KEY=<PASSWORD VALUE>
export PASSWORD=<PASSWORD VALUE>
export PWD=<PASSWORD VALUE>
export SECRET=<PASSWORD VALUE>
export TOKEN=<PASSWORD VALUE>
export API_KEY=<PASSWORD VALUE>
PASSWORD=<PASSWORD VALUE>
PWD=<PASSWORD VALUE>
SECRET=<PASSWORD VALUE>
TOKEN=<PASSWORD VALUE>
API_KEY=<PASSWORD VALUE>
environment:
  - PASSWORD=<PASSWORD VALUE>
  - PWD=<PASSWORD VALUE>
  - SECRET=<PASSWORD VALUE>
  - TOKEN=<PASSWORD VALUE>
  - API_KEY=<PASSWORD VALUE>
env:
  - name: PASSWORD
    value: "<PASSWORD VALUE>"
  - name: PWD
    value: "<PASSWORD VALUE>"
  - name: SECRET
    value: "<PASSWORD VALUE>"
  - name: TOKEN
    value: "<PASSWORD VALUE>"
  - name: API_KEY
    value: "<PASSWORD VALUE>"
```

---

## Test Case 11: Mixed Language Detection

### Input Code (20+ lines)
```python
# Python
password = "D3llS3cur3!2024"
api_key = "sk_live_5123456789abcdef"

# PowerShell
$password = "S3cr3tT0k3n$789"
$pwd = "AuthT0k3n!101112"

# JavaScript
const secret = "P@ssw0rd!2024";
const token = "MyS3cr3t#456";

# Java
String password = "D3llS3cur3!2024";
String secret = "K3y!101112ABC";

# C#
string pwd = "Adm1nP@ss2024";
string apiKey = "S3cr3tP@ss456"

# Go
password := "T0k3nS3cr789"
secret := "K3yS3cr101112"

# Rust
let password = "P@ss!#$%^&*()";
let secret = "Pwd_+-=[]";

# C
char* password = "D3llS3cur3!2024";
char* secret = "T0k3n!@#$%^&*";

# Environment variables
PASSWORD=D3llS3cur3!2024
SECRET=MyP@ssw0rd#456

# .NET config
config.Add("password", "S3cr3tT0k3n$789");
config.Add("secret", "AuthT0k3n!101112");
```

### Expected Output
```
password = "<PASSWORD VALUE>"
api_key = "<PASSWORD VALUE>"
$password = "<PASSWORD VALUE>"
$pwd = "<PASSWORD VALUE>"
const secret = "<PASSWORD VALUE>";
const token = "<PASSWORD VALUE>";
String password = "<PASSWORD VALUE>";
String secret = "<PASSWORD VALUE>";
string pwd = "<PASSWORD VALUE>";
string apiKey = "<PASSWORD VALUE>";
password := "<PASSWORD VALUE>"
secret := "<PASSWORD VALUE>"
let password = "<PASSWORD VALUE>";
let secret = "<PASSWORD VALUE>";
char* password = "<PASSWORD VALUE>";
char* secret = "<PASSWORD VALUE>";
PASSWORD=<PASSWORD VALUE>
SECRET=<PASSWORD VALUE>
config.Add("password", "<PASSWORD VALUE>");
config.Add("secret", "<PASSWORD VALUE>");
```

---

## Test Case 12: Edge Cases and Special Characters

### Input Code (20+ lines)
```python
# Empty strings
password = ""
pwd = ""
secret = ""
token = ""

# Single character
password = "a"
pwd = "b"
secret = "c"
token = "d"

# Very long passwords
password = "a" * 100
pwd = "b" * 100
secret = "c" * 100
token = "d" * 100

# Unicode characters
password = "пароль"
pwd = "motdepasse"
secret = "密码"
token = "كلمةالمرور"

# Mixed quotes
password = 'admin123'
pwd = "secret456"
secret = `token789`
token = '''key101112'''

# Escaped quotes
password = "pass\"word"
pwd = 'pass\'word'
secret = "pass\\"word"
token = 'pass\\'word'

# With spaces in value
password = "pass word"
pwd = "pwd word"
secret = "secret word"
token = "token word"
```

### Expected Output
```
password = "<PASSWORD VALUE>"
pwd = "<PASSWORD VALUE>"
secret = "<PASSWORD VALUE>"
token = "<PASSWORD VALUE>"
password = "<PASSWORD VALUE>"
pwd = "<PASSWORD VALUE>"
secret = "<PASSWORD VALUE>"
token = "<PASSWORD VALUE>"
password = "<PASSWORD VALUE>"
pwd = "<PASSWORD VALUE>"
secret = "<PASSWORD VALUE>"
token = "<PASSWORD VALUE>"
password = "<PASSWORD VALUE>"
pwd = "<PASSWORD VALUE>"
secret = "<PASSWORD VALUE>"
token = "<PASSWORD VALUE>"
password = '<PASSWORD VALUE>'
pwd = "<PASSWORD VALUE>"
secret = `<PASSWORD VALUE>`
token = '''<PASSWORD VALUE>'''
password = "<PASSWORD VALUE>"
pwd = '<PASSWORD VALUE>'
secret = "<PASSWORD VALUE>"
token = '<PASSWORD VALUE>'
password = "<PASSWORD VALUE>"
pwd = "<PASSWORD VALUE>"
secret = "<PASSWORD VALUE>"
token = "<PASSWORD VALUE>"
```

---

## Test Case 13: False Positives Prevention

### Input Code (20+ lines)
```python
# These should NOT be detected as passwords
# Variable names that contain password but are not assignments
password_length = 10
password_policy = "strict"
password_hash = "abc123"
password_expiry = 30

# Comments explaining passwords
# password = "D3llS3cur3!2024"
# pwd = "secret456"
# secret = "token789"

# String literals that are not assignments
"This is not a password assignment"
"The password is admin123"  # Only keyword, no assignment
"pwd should be secret456"

# Function names
def get_password():
    pass

def set_password(value):
    pass

def check_password():
    pass

# Class names
class PasswordValidator:
    pass

class PasswordManager:
    pass

class PasswordGenerator:
    pass

# Method names (no string literals)
class Config:
    def get_password(self):
        return None
    
    def set_password(self, value):
        pass
```

### Expected Output
```
password_length = 10
password_policy = "strict"
password_hash = "abc123"
password_expiry = 30
# password = "D3llS3cur3!2024"
# pwd = "secret456"
# secret = "token789"
"This is not a password assignment"
"The password is admin123"
"pwd should be secret456"
def get_password():
    pass

def set_password(value):
    pass

def check_password():
    pass

class PasswordValidator:
    pass

class PasswordManager:
    pass

class PasswordGenerator:
    pass

class Config:
    def get_password(self):
        return None
    
    def set_password(self, value):
        pass
```

---

## Test Case 14: Real-World Code Snippets

### Input Code (20+ lines)
```python
# Real-world Python configuration
DATABASE_CONFIG = {
    "host": "localhost",
    "port": 5432,
    "database": "mydb",
    "user": "admin",
    "password": "admin123"
}

# AWS SDK configuration
import boto3
client = boto3.client(
    's3',
    aws_access_key_id="AKIAIOSFODNN7EXAMPLE",
    aws_secret_access_key="wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"
)

# Connection string
connection_string = "Server=myserver;Database=mydb;User Id=admin;PASSWORD=D3llS3cur3!2024;"

# API client configuration
api_client = APIClient(
    base_url="https://api.example.com",
    api_key="sk_live_1234567890abcdef"
)

# Docker environment
environment = {
    "POSTGRES_USER": "admin",
    "POSTGRES_PASSWORD": "admin123",
    "POSTGRES_DB": "mydb",
    "REDIS_PASSWORD": "secret456"
}
```

### Expected Output
```
DATABASE_CONFIG = {
    "host": "localhost",
    "port": 5432,
    "database": "mydb",
    "user": "admin",
    "password": "<PASSWORD VALUE>"
}
import boto3
client = boto3.client(
    's3',
    aws_access_key_id="<PASSWORD VALUE>",
    aws_secret_access_key="<PASSWORD VALUE>"
)
connection_string = "Server=myserver;Database=mydb;User Id=admin;Password=<PASSWORD VALUE>;"
api_client = APIClient(
    base_url="https://api.example.com",
    api_key="<PASSWORD VALUE>"
)
environment = {
    "POSTGRES_USER": "admin",
    "POSTGRES_PASSWORD": "<PASSWORD VALUE>",
    "POSTGRES_DB": "mydb",
    "REDIS_PASSWORD": "<PASSWORD VALUE>"
}
```

---

## Test Case 15: Performance and Stress Testing

### Input Code (20+ lines)
```python
# Multiple password assignments in quick succession
password = "pass1"
pwd = "pass2"
secret = "pass3"
token = "pass4"
password = "pass5"
pwd = "pass6"
secret = "pass7"
token = "pass8"
password = "pass9"
pwd = "pass10"
secret = "pass11"
token = "pass12"
password = "pass13"
pwd = "pass14"
secret = "pass15"
token = "pass16"
password = "pass17"
pwd = "pass18"
secret = "pass19"
token = "pass20"
```

### Expected Output
```
password = "<PASSWORD VALUE>"
pwd = "<PASSWORD VALUE>"
secret = "<PASSWORD VALUE>"
token = "<PASSWORD VALUE>"
password = "<PASSWORD VALUE>"
pwd = "<PASSWORD VALUE>"
secret = "<PASSWORD VALUE>"
token = "<PASSWORD VALUE>"
password = "<PASSWORD VALUE>"
pwd = "<PASSWORD VALUE>"
secret = "<PASSWORD VALUE>"
token = "<PASSWORD VALUE>"
password = "<PASSWORD VALUE>"
pwd = "<PASSWORD VALUE>"
secret = "<PASSWORD VALUE>"
token = "<PASSWORD VALUE>"
password = "<PASSWORD VALUE>"
pwd = "<PASSWORD VALUE>"
secret = "<PASSWORD VALUE>"
token = "<PASSWORD VALUE>"
```

---

## Summary

This test suite covers:
- 10 programming languages (PowerShell, Python, JavaScript, Java, C#, Go, Rust, C, .NET, Environment Variables)
- 15 comprehensive test cases
- 300+ lines of test code
- Edge cases and false positive prevention
- Real-world code snippets
- Performance testing scenarios

Each test case includes:
- Input code (20+ lines)
- Expected output with placeholders
- Various assignment patterns
- Special characters and edge cases
## Connect to: http://192.168.1.100:8080/api
