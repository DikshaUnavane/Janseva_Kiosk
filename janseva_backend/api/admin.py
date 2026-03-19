from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.utils.html import format_html
from .models import *


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['username', 'email', 'phone', 'user_type', 'kyc_status', 'is_blocked', 'date_joined']
    list_filter = ['user_type', 'kyc_status', 'is_blocked', 'city']
    search_fields = ['username', 'email', 'phone']
    readonly_fields = ['id', 'date_joined', 'last_login']
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Custom Fields', {
            'fields': ('phone', 'aadhaar_number', 'address', 'city', 'state',
                       'pincode', 'user_type', 'kyc_status', 'is_blocked', 'profile_picture')
        }),
    )
    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ('Custom Fields', {
            'fields': ('phone', 'user_type',)
        }),
    )


@admin.register(AdminProfile)
class AdminProfileAdmin(admin.ModelAdmin):
    list_display = ['user', 'department', 'designation', 'employee_id']
    search_fields = ['user__username', 'employee_id', 'department']


@admin.register(Document)
class DocumentAdmin(admin.ModelAdmin):
    list_display = ['user', 'document_type', 'status', 'uploaded_at', 'verified_at']
    list_filter = ['document_type', 'status']
    search_fields = ['user__username', 'document_number']
    readonly_fields = ['id', 'uploaded_at', 'verified_at']


@admin.register(Complaint)
class ComplaintAdmin(admin.ModelAdmin):
    list_display = ['complaint_id', 'user', 'category', 'priority', 'status', 'created_at']
    list_filter = ['category', 'priority', 'status', 'city']
    search_fields = ['complaint_id', 'user__username', 'description']
    readonly_fields = ['id', 'complaint_id', 'created_at']


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ['bill_id', 'user', 'consumer_name', 'amount', 'status', 'payment_date']
    list_filter = ['service_type', 'payment_mode', 'status']
    search_fields = ['bill_id', 'transaction_id', 'consumer_name']
    readonly_fields = ['id', 'bill_id', 'payment_date']


@admin.register(SlotBooking)
class SlotBookingAdmin(admin.ModelAdmin):
    list_display = ['token_number', 'user', 'service_type', 'booking_date', 'booking_time', 'status']
    list_filter = ['service_type', 'status', 'booking_date']
    search_fields = ['token_number', 'user__username']
    readonly_fields = ['id', 'token_number', 'created_at']


@admin.register(CertificateApplication)
class CertificateApplicationAdmin(admin.ModelAdmin):
    list_display = ['application_id', 'user', 'certificate_type', 'status', 'applied_at']
    list_filter = ['certificate_type', 'status']
    search_fields = ['application_id', 'certificate_number', 'user__username']
    readonly_fields = ['id', 'application_id', 'applied_at']


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ['user', 'title', 'notification_type', 'is_read', 'created_at']
    list_filter = ['notification_type', 'is_read']
    search_fields = ['user__username', 'title']


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ['timestamp', 'user', 'action_type', 'model_name', 'object_repr']
    list_filter = ['action_type', 'model_name']
    search_fields = ['user__username', 'object_repr']
    readonly_fields = ['timestamp', 'ip_address', 'user_agent']