from datetime import datetime

def format_date(dt: datetime) -> str:
    if not dt:
        return ""
    return dt.strftime("%b %d, %Y")
