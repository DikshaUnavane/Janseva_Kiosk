"""
Django Management Command: fix_aadhaar_db.py

Place this file at:
    api/management/commands/fix_aadhaar_db.py

Run with:
    python manage.py fix_aadhaar_db

What it does:
    Finds all users whose Aadhaar is double-encrypted (from the old double-save bug),
    decrypts it twice to recover the plain 12-digit number, then re-encrypts it
    correctly once. Users with N/A or no Aadhaar are skipped safely.
"""

from django.core.management.base import BaseCommand
from api.models import User
from api.encryption import encrypt_aadhaar, decrypt_aadhaar


class Command(BaseCommand):
    help = 'Repairs double-encrypted Aadhaar numbers in the database'

    def handle(self, *args, **options):
        self.stdout.write("=" * 50)
        self.stdout.write("Starting Aadhaar DB repair...")
        self.stdout.write("=" * 50)

        users = User.objects.exclude(aadhaar_number__isnull=True).exclude(aadhaar_number='')

        fixed = 0
        skipped = 0
        errors = 0

        for user in users:
            try:
                raw = user.aadhaar_number

                # Step 1: First decrypt pass
                pass1 = decrypt_aadhaar(raw)

                # Step 2: Check if pass1 is already plain 12-digit
                if pass1 and len(pass1) == 12 and pass1.isdigit():
                    # Already correctly single-encrypted — re-save cleanly
                    # Temporarily bypass the model's save() encryption guard
                    User.objects.filter(pk=user.pk).update(
                        aadhaar_number=encrypt_aadhaar(pass1)
                    )
                    self.stdout.write(f"  ✅ OK (single-encrypted): {user.username}")
                    skipped += 1
                    continue

                # Step 3: Second decrypt pass (was double-encrypted)
                pass2 = decrypt_aadhaar(pass1)

                if pass2 and len(pass2) == 12 and pass2.isdigit():
                    # Re-encrypt correctly once
                    User.objects.filter(pk=user.pk).update(
                        aadhaar_number=encrypt_aadhaar(pass2)
                    )
                    self.stdout.write(
                        f"  🔧 FIXED (double-encrypted → repaired): {user.username}"
                    )
                    fixed += 1
                else:
                    self.stdout.write(
                        f"  ⚠️  SKIP (unrecoverable data): {user.username}"
                    )
                    errors += 1

            except Exception as e:
                self.stdout.write(f"  ❌ ERROR for {user.username}: {e}")
                errors += 1

        self.stdout.write("=" * 50)
        self.stdout.write(f"Done. Fixed: {fixed} | Already OK: {skipped} | Unrecoverable: {errors}")
        self.stdout.write("=" * 50)
        self.stdout.write("Restart your Django server after running this command.")