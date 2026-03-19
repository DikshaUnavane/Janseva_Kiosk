from rest_framework import serializers
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from .models import User, AdminProfile, Document, Complaint, Payment, SlotBooking, CertificateApplication, Notification, AuditLog
from .encryption import decrypt_aadhaar
import re
from .models import User

# ========== User Serializers ==========

class UserSerializer(serializers.ModelSerializer):
    """Serializer for User model"""
    full_name = serializers.SerializerMethodField()
    aadhaar_display = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'full_name', 'phone', 
                  'aadhaar_display', 'address', 'city', 'state', 'pincode', 
                  'user_type', 'kyc_status', 'is_blocked', 'profile_picture', 
                  'date_joined', 'last_login']
        read_only_fields = ['id', 'date_joined', 'last_login']
    
    def get_full_name(self, obj):
        return f"{obj.first_name} {obj.last_name}".strip()

    def get_aadhaar_display(self, obj):
        """Return masked Aadhaar: XXXX-XXXX-1234 (last 4 digits visible)"""
        if not obj.aadhaar_number:
            return "N/A"
        # Try decrypting — handles single and double-encrypted values
        plain = obj.aadhaar_number
        for _ in range(2):
            try:
                result = decrypt_aadhaar(plain)
                if result and len(result) == 12 and result.isdigit():
                    return f"XXXX-XXXX-{result[-4:]}"
                plain = result
            except Exception:
                break
        return "XXXX-XXXX-XXXX"


class UserRegistrationSerializer(serializers.ModelSerializer):
    """Serializer for citizen registration"""
    password = serializers.CharField(write_only=True, required=True, style={'input_type': 'password'})
    password2 = serializers.CharField(write_only=True, required=True, style={'input_type': 'password'})
    
    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'password2', 'first_name', 'last_name', 
                  'phone', 'aadhaar_number', 'address', 'city', 'state', 'pincode']
        extra_kwargs = {
            'first_name': {'required': True},
            'last_name': {'required': True},
            'phone': {'required': True},
            'email': {'required': True},
            'username': {'required': True},
        }
    
    def validate(self, attrs):
        # Check if passwords match
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({"password": "Password fields didn't match."})
        
        # Validate phone number
        phone = attrs.get('phone', '')
        if phone and not re.match(r'^\d{10}$', phone):
            raise serializers.ValidationError({"phone": "Phone number must be 10 digits."})
        
        # Validate email format
        email = attrs.get('email', '')
        if email and not re.match(r'^[^\s@]+@[^\s@]+\.[^\s@]+$', email):
            raise serializers.ValidationError({"email": "Enter a valid email address."})
        
        # Check if username already exists
        username = attrs.get('username')
        if User.objects.filter(username=username).exists():
            raise serializers.ValidationError({"username": "Username already exists."})
        
        # Check if email already exists
        if User.objects.filter(email=email).exists():
            raise serializers.ValidationError({"email": "Email already exists."})
        
        # Check if phone already exists
        if User.objects.filter(phone=phone).exists():
            raise serializers.ValidationError({"phone": "Phone number already exists."})
        
        # Validate aadhaar (if provided)
        aadhaar = attrs.get('aadhaar_number')
        if aadhaar:
            # Clean aadhaar (remove any non-digits)
            cleaned_aadhaar = ''.join(filter(str.isdigit, aadhaar))
            if len(cleaned_aadhaar) != 12:
                raise serializers.ValidationError({"aadhaar_number": "Aadhaar must be 12 digits."})
            attrs['aadhaar_number'] = cleaned_aadhaar
        
        return attrs
    
    def create(self, validated_data):
        validated_data.pop('password2')
        password = validated_data.pop('password')
        
        # create_user already hashes the password and calls save() once.
        # Do NOT call set_password + save() again — it triggers model.save()
        # a second time and double-encrypts the Aadhaar number in the DB.
        user = User.objects.create_user(
            password=password,
            user_type='citizen',
            **validated_data,
        )
        
        return user


class AdminRegistrationSerializer(serializers.ModelSerializer):
    """Serializer for admin registration"""
    password = serializers.CharField(write_only=True, required=True, style={'input_type': 'password'})
    password2 = serializers.CharField(write_only=True, required=True, style={'input_type': 'password'})
    department = serializers.CharField(write_only=True, required=True)
    employee_id = serializers.CharField(write_only=True, required=True)
    designation = serializers.CharField(write_only=True, required=True)
    
    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'password2', 'first_name', 'last_name', 
                  'phone', 'department', 'employee_id', 'designation']
        extra_kwargs = {
            'first_name': {'required': True},
            'last_name': {'required': True},
            'phone': {'required': True},
            'email': {'required': True},
            'username': {'required': True},
        }
    
    def validate(self, attrs):
        # Check if passwords match
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({"password": "Password fields didn't match."})
        
        # Validate password strength
        try:
            validate_password(attrs['password'])
        except ValidationError as e:
            raise serializers.ValidationError({"password": list(e.messages)})
        
        # Check if username already exists
        username = attrs.get('username')
        if User.objects.filter(username=username).exists():
            raise serializers.ValidationError({"username": "Username already exists."})
        
        # Check if email already exists
        email = attrs.get('email')
        if User.objects.filter(email=email).exists():
            raise serializers.ValidationError({"email": "Email already exists."})
        
        # Validate phone
        phone = attrs.get('phone')
        if phone and not re.match(r'^\d{10}$', phone):
            raise serializers.ValidationError({"phone": "Phone number must be 10 digits."})
        
        # Check if phone already exists
        if User.objects.filter(phone=phone).exists():
            raise serializers.ValidationError({"phone": "Phone number already exists."})
        
        # Check if employee_id already exists
        employee_id = attrs.get('employee_id')
        if AdminProfile.objects.filter(employee_id=employee_id).exists():
            raise serializers.ValidationError({"employee_id": "Employee ID already exists."})
        
        return attrs
    
    def create(self, validated_data):
        validated_data.pop('password2')
        department = validated_data.pop('department')
        employee_id = validated_data.pop('employee_id')
        designation = validated_data.pop('designation')
        password = validated_data.pop('password')
        
        # Create user
        user = User.objects.create_user(
            password=password,
            user_type='admin',
            is_staff=True,
            **validated_data,
        )
        
        # Create admin profile
        AdminProfile.objects.create(
            user=user,
            department=department,
            employee_id=employee_id,
            designation=designation
        )
        
        return user


class LoginSerializer(serializers.Serializer):
    """Serializer for user login - accepts username OR email"""
    username = serializers.CharField(required=True, write_only=True)
    password = serializers.CharField(required=True, write_only=True, style={'input_type': 'password'})
    
    def validate(self, attrs):
        username_or_email = attrs.get('username')
        password = attrs.get('password')
        
        print(f"Login attempt for: {username_or_email}")  # Debug print
        
        if not username_or_email or not password:
            raise serializers.ValidationError("Must include username/email and password")
        
        # Try to find user by username first
        try:
            user = User.objects.get(username=username_or_email)
            print(f"Found user by username: {user.username}")
        except User.DoesNotExist:
            # If not found by username, try email
            try:
                user = User.objects.get(email=username_or_email)
                print(f"Found user by email: {user.username}")
            except User.DoesNotExist:
                print("User not found")
                raise serializers.ValidationError("Invalid credentials")
        
        # Check password
        if not user.check_password(password):
            print("Password incorrect")
            raise serializers.ValidationError("Invalid credentials")
        
        # Check if user is blocked
        if hasattr(user, 'is_blocked') and user.is_blocked:
            print("User is blocked")
            raise serializers.ValidationError("Your account has been blocked")
        
        if not user.is_active:
            print("User is inactive")
            raise serializers.ValidationError("Your account is inactive")
        
        print(f"Login successful for: {user.username}")
        attrs['user'] = user
        return attrs


# ========== Document Serializers ==========

class DocumentSerializer(serializers.ModelSerializer):
    """Serializer for Document model"""
    user_name = serializers.CharField(source='user.username', read_only=True)
    document_type_display = serializers.CharField(source='get_document_type_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = Document
        fields = ['id', 'user', 'user_name', 'document_type', 'document_type_display', 
                  'document_number', 'file', 'status', 'status_display', 'remarks', 
                  'uploaded_at', 'verified_at']
        read_only_fields = ['id', 'uploaded_at', 'verified_at']


# ========== Complaint Serializers ==========

class ComplaintSerializer(serializers.ModelSerializer):
    """Serializer for Complaint model"""
    user_name = serializers.CharField(source='user.username', read_only=True)
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    priority_display = serializers.CharField(source='get_priority_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = Complaint
        fields = ['id', 'complaint_id', 'user', 'user_name', 'category', 'category_display',
                  'subcategory', 'description', 'address', 'area', 'city', 'pincode', 
                  'priority', 'priority_display', 'status', 'status_display', 'assigned_to',
                  'created_at', 'updated_at', 'resolved_at']
        read_only_fields = ['id', 'complaint_id', 'created_at', 'updated_at']


# ========== Payment Serializers ==========

class PaymentSerializer(serializers.ModelSerializer):
    """Serializer for Payment model"""
    user_name = serializers.CharField(source='user.username', read_only=True)
    service_type_display = serializers.CharField(source='get_service_type_display', read_only=True)
    payment_mode_display = serializers.CharField(source='get_payment_mode_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = Payment
        fields = ['id', 'bill_id', 'user', 'user_name', 'consumer_name', 'service_type',
                  'service_type_display', 'amount', 'payment_mode', 'payment_mode_display',
                  'transaction_id', 'status', 'status_display', 'payment_date', 'remarks']
        read_only_fields = ['id', 'bill_id', 'payment_date']


# ========== Slot Booking Serializers ==========

class SlotBookingSerializer(serializers.ModelSerializer):
    """Serializer for SlotBooking model"""
    user_name = serializers.CharField(source='user.username', read_only=True)
    service_type_display = serializers.CharField(source='get_service_type_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = SlotBooking
        fields = ['id', 'user', 'user_name', 'service_type', 'service_type_display', 
                  'booking_date', 'booking_time', 'duration', 'status', 'status_display',
                  'token_number', 'remarks', 'created_at']
        read_only_fields = ['id', 'token_number', 'created_at']


# ========== Certificate Serializers ==========

class CertificateApplicationSerializer(serializers.ModelSerializer):
    """Serializer for CertificateApplication model"""
    user_name = serializers.CharField(source='user.username', read_only=True)
    certificate_type_display = serializers.CharField(source='get_certificate_type_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = CertificateApplication
        fields = ['id', 'application_id', 'user', 'user_name', 'certificate_type',
                  'certificate_type_display', 'status', 'status_display', 'application_data',
                  'certificate_file', 'certificate_number', 'applied_at', 'processed_at',
                  'issued_at', 'remarks']
        read_only_fields = ['id', 'application_id', 'applied_at']


# ========== Notification Serializers ==========

class NotificationSerializer(serializers.ModelSerializer):
    """Serializer for Notification model"""
    notification_type_display = serializers.CharField(source='get_notification_type_display', read_only=True)
    
    class Meta:
        model = Notification
        fields = ['id', 'user', 'notification_type', 'notification_type_display', 
                  'title', 'message', 'is_read', 'created_at', 'action_url']
        read_only_fields = ['id', 'created_at']


# ========== Admin Profile Serializer ==========

class AdminProfileSerializer(serializers.ModelSerializer):
    """Serializer for AdminProfile model"""
    username = serializers.CharField(source='user.username', read_only=True)
    email = serializers.CharField(source='user.email', read_only=True)
    
    class Meta:
        model = AdminProfile
        fields = ['id', 'user', 'username', 'email', 'department', 'designation', 
                  'employee_id', 'two_factor_enabled']


# ========== Audit Log Serializer ==========

class AuditLogSerializer(serializers.ModelSerializer):
    """Serializer for AuditLog model"""
    username = serializers.CharField(source='user.username', read_only=True)
    
    class Meta:
        model = AuditLog
        fields = ['id', 'user', 'username', 'action_type', 'model_name', 'object_id',
                  'object_repr', 'changes', 'ip_address', 'user_agent', 'timestamp']
        read_only_fields = ['id', 'timestamp']