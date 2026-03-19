from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone
import uuid
import hashlib    
from .encryption import encrypt_aadhaar, decrypt_aadhaar

class User(AbstractUser):
    """Custom User model for citizens"""
    USER_TYPES = (
        ('citizen', 'Citizen'),
        ('admin', 'Admin'),
        ('officer', 'Officer'),
    )
    
    KYC_STATUS = (
        ('pending', 'Pending'),
        ('verified', 'Verified'),
        ('rejected', 'Rejected'),
    )
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user_type = models.CharField(max_length=20, choices=USER_TYPES, default='citizen')
    phone = models.CharField(max_length=15, unique=True, null=True, blank=True)
    aadhaar_number = models.CharField(max_length=500, unique=True, null=True, blank=True)
    address = models.TextField(blank=True)
    city = models.CharField(max_length=100, blank=True)
    state = models.CharField(max_length=100, blank=True)
    pincode = models.CharField(max_length=6, blank=True)
    kyc_status = models.CharField(max_length=20, choices=KYC_STATUS, default='pending')
    is_blocked = models.BooleanField(default=False)
    profile_picture = models.ImageField(upload_to='profiles/', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.username} - {self.get_user_type_display()}"

    def save(self, *args, **kwargs):        
        if self.aadhaar_number and len(self.aadhaar_number) == 12 and self.aadhaar_number.isdigit():
            from .encryption import encrypt_aadhaar
            self.aadhaar_number = encrypt_aadhaar(self.aadhaar_number)
        super().save(*args, **kwargs)
    
    def get_aadhaar_plain(self):
        """Get decrypted Aadhaar number (for internal use only)"""
        if self.aadhaar_number:
            return decrypt_aadhaar(self.aadhaar_number)
        return None
     # ========== ADD THIS MISSING METHOD HERE ==========
    def get_masked_aadhaar(self):
        """Get masked Aadhaar for display (XXXX-XXXX-1234)"""
        plain = self.get_aadhaar_plain()
        if plain and len(plain) == 12 and plain.isdigit():
            return f"XXXX-XXXX-{plain[-4:]}"
        elif self.aadhaar_number and len(self.aadhaar_number) > 20:
            # It's encrypted but we can't decrypt? Show generic mask
            return "XXXX-XXXX-XXXX"
        return "N/A"
    
class AdminProfile(models.Model):
    """Extended profile for admin users"""
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='admin_profile')
    department = models.CharField(max_length=100)
    designation = models.CharField(max_length=100)
    employee_id = models.CharField(max_length=50, unique=True)
    two_factor_enabled = models.BooleanField(default=False)
    
    def __str__(self):
        return f"{self.user.username} - {self.department}"

class Document(models.Model):
    """Document uploads for KYC"""
    DOCUMENT_TYPES = (
        ('aadhaar', 'Aadhaar Card'),
        ('pan', 'PAN Card'),
        ('voter', 'Voter ID'),
        ('driving', 'Driving License'),
        ('passport', 'Passport'),
        ('ration', 'Ration Card'),
        ('income', 'Income Certificate'),
        ('property', 'Property Document'),
        ('electricity', 'Electricity Bill'),
        ('water', 'Water Bill'),
        ('gas', 'Gas Bill'),
        ('other', 'Other'),
    )
    
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('verified', 'Verified'),
        ('rejected', 'Rejected'),
        ('flagged', 'Flagged'),
    )
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='documents')
    document_type = models.CharField(max_length=20, choices=DOCUMENT_TYPES)
    document_number = models.CharField(max_length=100, blank=True)
    file = models.FileField(upload_to='documents/%Y/%m/%d/')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    remarks = models.TextField(blank=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)
    verified_by = models.ForeignKey(User, null=True, blank=True, on_delete=models.SET_NULL, related_name='verified_documents')
    verified_at = models.DateTimeField(null=True, blank=True)
    
    def __str__(self):
        return f"{self.user.username} - {self.get_document_type_display()}"

class Complaint(models.Model):
    """Citizen complaints"""
    PRIORITY_CHOICES = (
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
        ('critical', 'Critical'),
    )
    
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('in_progress', 'In Progress'),
        ('resolved', 'Resolved'),
        ('closed', 'Closed'),
        ('rejected', 'Rejected'),
    )
    
    CATEGORY_CHOICES = (
        ('water', 'Water Supply'),
        ('electricity', 'Electricity'),
        ('gas', 'Gas'),
        ('road', 'Road & Infrastructure'),
        ('sewage', 'Sewage & Drainage'),
        ('waste', 'Waste Management'),
        ('other', 'Other'),
    )
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    complaint_id = models.CharField(max_length=20, unique=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='complaints')
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES)
    subcategory = models.CharField(max_length=100, blank=True)
    description = models.TextField()
    address = models.TextField()
    area = models.CharField(max_length=100)
    city = models.CharField(max_length=100)
    pincode = models.CharField(max_length=6)
    priority = models.CharField(max_length=20, choices=PRIORITY_CHOICES, default='medium')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    assigned_to = models.ForeignKey(User, null=True, blank=True, on_delete=models.SET_NULL, related_name='assigned_complaints')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    resolved_at = models.DateTimeField(null=True, blank=True)
    
    def save(self, *args, **kwargs):
        if not self.complaint_id:
            # Generate complaint ID like CMP001
            last_complaint = Complaint.objects.order_by('-created_at').first()
            if last_complaint and last_complaint.complaint_id:
                last_num = int(last_complaint.complaint_id[3:])
                self.complaint_id = f"CMP{str(last_num + 1).zfill(3)}"
            else:
                self.complaint_id = "CMP001"
        super().save(*args, **kwargs)
    
    def __str__(self):
        return f"{self.complaint_id} - {self.get_category_display()}"

class Payment(models.Model):
    """Payment transactions"""
    PAYMENT_MODE = (
        ('upi', 'UPI'),
        ('card', 'Card'),
        ('netbanking', 'Net Banking'),
        ('cash', 'Cash'),
        ('wallet', 'Wallet'),
    )
    
    PAYMENT_STATUS = (
        ('pending', 'Pending'),
        ('success', 'Success'),
        ('failed', 'Failed'),
        ('refunded', 'Refunded'),
    )
    
    SERVICE_TYPE = (
        ('electricity', 'Electricity Bill'),
        ('water', 'Water Bill'),
        ('gas', 'Gas Bill'),
        ('tax', 'Property Tax'),
        ('fee', 'Service Fee'),
        ('fine', 'Fine/Penalty'),
    )
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    bill_id = models.CharField(max_length=20, unique=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='payments')
    consumer_name = models.CharField(max_length=200)
    service_type = models.CharField(max_length=20, choices=SERVICE_TYPE)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    payment_mode = models.CharField(max_length=20, choices=PAYMENT_MODE)
    transaction_id = models.CharField(max_length=100, unique=True, null=True, blank=True)
    status = models.CharField(max_length=20, choices=PAYMENT_STATUS, default='pending')
    payment_date = models.DateTimeField(default=timezone.now)
    remarks = models.TextField(blank=True)
    
    def __str__(self):
        return f"{self.bill_id} - ₹{self.amount}"

class SlotBooking(models.Model):
    """Appointment/Slot booking"""
    SERVICE_CHOICES = (
        ('water', 'Water Connection'),
        ('electricity', 'Electricity Connection'),
        ('gas', 'Gas Connection'),
        ('certificate', 'Certificate Application'),
        ('license', 'License Application'),
        ('other', 'Other'),
    )
    
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('cancelled', 'Cancelled'),
        ('completed', 'Completed'),
        ('noshow', 'No Show'),
    )
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='slot_bookings')
    service_type = models.CharField(max_length=20, choices=SERVICE_CHOICES)
    booking_date = models.DateField()
    booking_time = models.TimeField()
    duration = models.IntegerField(default=30)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    token_number = models.CharField(max_length=20)
    remarks = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ['booking_date', 'booking_time']
    
    def __str__(self):
        return f"{self.token_number} - {self.user.username} - {self.booking_date}"

class CertificateApplication(models.Model):
    """Certificate applications"""
    CERTIFICATE_TYPES = (
        ('income', 'Income Certificate'),
        ('domicile', 'Domicile Certificate'),
        ('birth', 'Birth Certificate'),
        ('death', 'Death Certificate'),
        ('caste', 'Caste Certificate'),
        ('ews', 'EWS Certificate'),
        ('marriage', 'Marriage Certificate'),
    )
    
    STATUS_CHOICES = (
        ('draft', 'Draft'),
        ('submitted', 'Submitted'),
        ('processing', 'Processing'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
        ('issued', 'Issued'),
    )
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    application_id = models.CharField(max_length=20, unique=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='certificate_applications')
    certificate_type = models.CharField(max_length=20, choices=CERTIFICATE_TYPES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='submitted')
    application_data = models.JSONField()
    certificate_file = models.FileField(upload_to='certificates/%Y/%m/%d/', null=True, blank=True)
    certificate_number = models.CharField(max_length=50, unique=True, null=True, blank=True)
    applied_at = models.DateTimeField(auto_now_add=True)
    processed_at = models.DateTimeField(null=True, blank=True)
    issued_at = models.DateTimeField(null=True, blank=True)
    processed_by = models.ForeignKey(User, null=True, blank=True, on_delete=models.SET_NULL, related_name='processed_certificates')
    remarks = models.TextField(blank=True)
    
    def save(self, *args, **kwargs):
        if not self.application_id:
            prefix = self.certificate_type[:3].upper()
            last_app = CertificateApplication.objects.filter(certificate_type=self.certificate_type).order_by('-applied_at').first()
            if last_app and last_app.application_id:
                last_num = int(last_app.application_id[3:])
                self.application_id = f"{prefix}{str(last_num + 1).zfill(3)}"
            else:
                self.application_id = f"{prefix}001"
        super().save(*args, **kwargs)
    
    def __str__(self):
        return f"{self.application_id} - {self.get_certificate_type_display()}"

class Notification(models.Model):
    """System notifications"""
    NOTIFICATION_TYPES = (
        ('sms', 'SMS'),
        ('email', 'Email'),
        ('push', 'Push Notification'),
        ('inapp', 'In-App'),
    )
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    notification_type = models.CharField(max_length=20, choices=NOTIFICATION_TYPES)
    title = models.CharField(max_length=200)
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    action_url = models.CharField(max_length=500, blank=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user.username} - {self.title}"

class AuditLog(models.Model):
    """Audit trail for all actions"""
    ACTION_TYPES = (
        ('login', 'Login'),
        ('logout', 'Logout'),
        ('create', 'Create'),
        ('update', 'Update'),
        ('delete', 'Delete'),
        ('verify', 'Verify'),
        ('reject', 'Reject'),
        ('block', 'Block'),
        ('unblock', 'Unblock'),
    )
    
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='audit_logs')
    action_type = models.CharField(max_length=20, choices=ACTION_TYPES)
    model_name = models.CharField(max_length=100)
    object_id = models.CharField(max_length=100)
    object_repr = models.CharField(max_length=200)
    changes = models.JSONField(null=True, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-timestamp']
    
    def __str__(self):
        return f"{self.timestamp} - {self.user} - {self.action_type}"