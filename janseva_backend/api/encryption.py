from cryptography.fernet import Fernet
from django.conf import settings


def _get_fernet():
    key = settings.AADHAAR_ENCRYPTION_KEY
    if isinstance(key, str):
        key = key.encode()
    return Fernet(key)


def encrypt_aadhaar(plain_number):
    """Encrypts plain 12-digit Aadhaar. Stores result in DB."""
    if not plain_number:
        return plain_number
    return _get_fernet().encrypt(plain_number.encode()).decode()


def decrypt_aadhaar(encrypted_value):
    """Decrypts encrypted Aadhaar back to plain number."""
    if not encrypted_value:
        return encrypted_value
    try:
        return _get_fernet().decrypt(encrypted_value.encode()).decode()
    except Exception:
        return encrypted_value  # already plain text (old data)


def mask_aadhaar(aadhaar_number):
    """
    Takes any aadhaar value (plain or encrypted) and returns XXXX-XXXX-1234 format.
    Decrypts first so last 4 digits are always visible.

    Examples:
        123456789011        ->  XXXX-XXXX-9011
        <encrypted string>  ->  XXXX-XXXX-9011
        None                ->  N/A
    """
    if not aadhaar_number:
        return 'N/A'

    value = str(aadhaar_number).strip()

    # Already plain 12-digit number
    if len(value) == 12 and value.isdigit():
        return f"XXXX-XXXX-{value[-4:]}"

    # Encrypted — try to decrypt (up to 2 passes for double-encrypted data)
    if len(value) > 12:
        plain = value
        for _ in range(2):
            try:
                result = _get_fernet().decrypt(plain.encode()).decode()
                if result and len(result) == 12 and result.isdigit():
                    return f"XXXX-XXXX-{result[-4:]}"
                plain = result
            except Exception:
                break
        return 'XXXX-XXXX-XXXX'

    return 'N/A'