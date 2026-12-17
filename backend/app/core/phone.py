def national_number(raw) -> str:
    """A phone number's digits without Pakistan's country code or the leading 0,
    or "" if it can't be a phone number.

    Members have saved theirs in different styles, so compare numbers through
    this: "+92 300 1234567", "0300-1234567" and "3001234567" are all "3001234567".
    """
    digits = "".join(ch for ch in str(raw or "") if ch in "0123456789")
    if digits.startswith("00"):
        digits = digits[2:]
    if digits.startswith("92") and len(digits) >= 12:
        digits = digits[2:]
    if digits.startswith("0"):
        digits = digits[1:]
    return digits if 10 <= len(digits) <= 15 else ""
