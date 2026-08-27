import re

def validate_mobile(mobile: str) -> bool:
    clean = re.sub(r'[\s\-+]', '', mobile)
    if clean.startswith('91') and len(clean) == 12:
        clean = clean[2:]
    return len(clean) == 10 and clean.isdigit()

def validate_aadhaar(aadhaar: str) -> bool:
    clean = re.sub(r'[\s\-]', '', aadhaar)
    return len(clean) == 12 and clean.isdigit()
