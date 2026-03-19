from rest_framework import status, generics, permissions, viewsets
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from django.contrib.auth import login, logout, authenticate
from django.db.models import Q, Count, Sum
from django.utils import timezone
from datetime import timedelta
from .models import *
from .serializers import *
import logging
import os
# Set up logger
logger = logging.getLogger(__name__)

# ========== Authentication Views ==========

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def register_citizen(request):
    """Register a new citizen"""
    try:
        logger.info(f"Registration attempt with data: {request.data}")
        serializer = UserRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            
            # Create welcome notification
            Notification.objects.create(
                user=user,
                notification_type='inapp',
                title='Welcome to Janseva',
                message='Your account has been created successfully. Please complete your KYC.'
            )
            
            return Response({
                'success': True,
                'message': 'Registration successful',
                'user': UserSerializer(user).data
            }, status=status.HTTP_201_CREATED)
        else:
            logger.error(f"Validation errors: {serializer.errors}")
            return Response({
                'success': False,
                'errors': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        logger.error(f"Registration error: {str(e)}")
        return Response({
            'success': False,
            'error': f'Registration failed: {str(e)}'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def register_admin(request):
    """Register a new admin"""
    try:
        logger.info(f"Admin registration attempt with data: {request.data}")
        serializer = AdminRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            
            # Create notification for admin
            Notification.objects.create(
                user=user,
                notification_type='inapp',
                title='Admin Account Created',
                message='Your admin account has been created successfully.'
            )
            
            return Response({
                'success': True,
                'message': 'Admin registration successful',
                'user': UserSerializer(user).data
            }, status=status.HTTP_201_CREATED)
        else:
            logger.error(f"Validation errors: {serializer.errors}")
            return Response({
                'success': False,
                'errors': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        logger.error(f"Admin registration error: {str(e)}")
        return Response({
            'success': False,
            'error': f'Registration failed: {str(e)}'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])

def login_view(request):
    """
    Handle user login
    Accepts username/email and password
    """
    print("="*50)
    print("Login attempt received")
    print("Request data:", request.data)
    
    serializer = LoginSerializer(data=request.data, context={'request': request})
    
    if serializer.is_valid():
        user = serializer.validated_data['user']
        
        # Log the user in (creates session)
        login(request, user)
        
        # Serialize user data to return
        user_data = {
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'phone': getattr(user, 'phone', ''),
            'user_type': getattr(user, 'user_type', 'citizen'),
            'is_blocked': getattr(user, 'is_blocked', False),
            'is_active': user.is_active,
            'date_joined': user.date_joined.isoformat() if hasattr(user, 'date_joined') else None,
        }
        
        return Response({
            'success': True,
            'user': user_data,
            'message': 'Login successful'
        }, status=status.HTTP_200_OK)
    
    print("Login validation errors:", serializer.errors)
    return Response({
        'success': False,
        'errors': serializer.errors
    }, status=status.HTTP_400_BAD_REQUEST)
    
@api_view(['POST'])
def logout_view(request):
    """Logout user"""
    try:
        if request.user.is_authenticated:
            AuditLog.objects.create(
                user=request.user,
                action_type='logout',
                model_name='User',
                object_id=str(request.user.id),
                object_repr=str(request.user),
                ip_address=request.META.get('REMOTE_ADDR')
            )
            logout(request)
        return Response({
            'success': True,
            'message': 'Logout successful'
        })
    except Exception as e:
        logger.error(f"Logout error: {str(e)}")
        return Response({
            'success': False,
            'error': 'Logout failed'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
def get_current_user(request):
    """Get current logged in user"""
    try:
        if request.user.is_authenticated:
            return Response({
                'success': True,
                'user': UserSerializer(request.user).data
            })
        return Response({
            'success': False,
            'error': 'Not authenticated'
        }, status=status.HTTP_401_UNAUTHORIZED)
    except Exception as e:
        logger.error(f"Get current user error: {str(e)}")
        return Response({
            'success': False,
            'error': 'Failed to get user info'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# ========== Dashboard Views ==========

@api_view(['GET'])
def dashboard_stats(request):
    """Get dashboard statistics"""
    try:
        if not request.user.is_authenticated:
            return Response({
                'success': False,
                'error': 'Authentication required'
            }, status=status.HTTP_401_UNAUTHORIZED)
        
        # User stats
        total_users = User.objects.filter(user_type='citizen').count()
        active_users = User.objects.filter(user_type='citizen', is_blocked=False).count()
        blocked_users = User.objects.filter(user_type='citizen', is_blocked=True).count()
        
        # KYC stats
        pending_kyc = User.objects.filter(user_type='citizen', kyc_status='pending').count()
        verified_kyc = User.objects.filter(user_type='citizen', kyc_status='verified').count()
        rejected_kyc = User.objects.filter(user_type='citizen', kyc_status='rejected').count()
        
        # Complaint stats
        complaints = Complaint.objects.aggregate(
            total=Count('id'),
            pending=Count('id', filter=Q(status='pending')),
            in_progress=Count('id', filter=Q(status='in_progress')),
            resolved=Count('id', filter=Q(status='resolved')),
            high_priority=Count('id', filter=Q(priority='high'))
        )
        
        # Payment stats
        today = timezone.now().date()
        payments_today = Payment.objects.filter(
            payment_date__date=today,
            status='success'
        ).aggregate(
            total=Sum('amount'),
            count=Count('id')
        )
        
        payments_total = Payment.objects.filter(status='success').aggregate(
            total=Sum('amount')
        )
        
        # Document stats
        documents = Document.objects.aggregate(
            total=Count('id'),
            pending=Count('id', filter=Q(status='pending')),
            verified=Count('id', filter=Q(status='verified')),
            rejected=Count('id', filter=Q(status='rejected'))
        )
        
        return Response({
            'success': True,
            'users': {
                'total': total_users,
                'active': active_users,
                'blocked': blocked_users,
            },
            'kyc': {
                'pending': pending_kyc,
                'verified': verified_kyc,
                'rejected': rejected_kyc,
            },
            'complaints': complaints,
            'payments': {
                'today': float(payments_today['total'] or 0),
                'today_count': payments_today['count'] or 0,
                'total': float(payments_total['total'] or 0),
            },
            'documents': documents,
        })
    except Exception as e:
        logger.error(f"Dashboard stats error: {str(e)}")
        return Response({
            'success': False,
            'error': 'Failed to load dashboard statistics'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
def chart_data(request):
    """Get data for charts"""
    try:
        if not request.user.is_authenticated:
            return Response({
                'success': False,
                'error': 'Authentication required'
            }, status=status.HTTP_401_UNAUTHORIZED)
        
        # Daily transactions for last 7 days
        end_date = timezone.now().date()
        start_date = end_date - timedelta(days=6)
        
        daily_transactions = []
        labels = []
        
        for i in range(7):
            date = start_date + timedelta(days=i)
            count = Payment.objects.filter(
                payment_date__date=date
            ).count()
            daily_transactions.append(count)
            labels.append(date.strftime('%a'))
        
        # Service usage distribution
        service_usage = Payment.objects.filter(
            status='success'
        ).values('service_type').annotate(
            count=Count('id')
        ).order_by('-count')[:5]
        
        service_labels = []
        service_counts = []
        for item in service_usage:
            service_labels.append(dict(Payment.SERVICE_TYPE).get(item['service_type'], item['service_type']))
            service_counts.append(item['count'])
        
        # If no data, provide sample data
        if not service_labels:
            service_labels = ['Water', 'Electricity', 'Gas', 'Certificate']
            service_counts = [45, 30, 15, 10]
        
        # Complaint categories
        complaint_categories = Complaint.objects.values('category').annotate(
            count=Count('id')
        ).order_by('-count')
        
        complaint_labels = []
        complaint_counts = []
        for item in complaint_categories:
            complaint_labels.append(dict(Complaint.CATEGORY_CHOICES).get(item['category'], item['category']))
            complaint_counts.append(item['count'])
        
        # If no data, provide sample data
        if not complaint_labels:
            complaint_labels = ['Water', 'Electricity', 'Municipal']
            complaint_counts = [22, 17, 8]
        
        return Response({
            'success': True,
            'daily_transactions': {
                'labels': labels,
                'data': daily_transactions
            },
            'service_usage': {
                'labels': service_labels,
                'data': service_counts
            },
            'complaint_categories': {
                'labels': complaint_labels,
                'data': complaint_counts
            }
        })
    except Exception as e:
        logger.error(f"Chart data error: {str(e)}")
        return Response({
            'success': False,
            'error': 'Failed to load chart data'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# ========== User Management Views ==========

# Make sure your UserViewSet has these actions properly defined:

class UserViewSet(viewsets.ModelViewSet):
    """ViewSet for User management"""
    queryset = User.objects.all().order_by('-date_joined')
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filter by status
        status = self.request.query_params.get('status', None)
        if status == 'active':
            queryset = queryset.filter(is_blocked=False)
        elif status == 'blocked':
            queryset = queryset.filter(is_blocked=True)
        elif status == 'pending_kyc':
            queryset = queryset.filter(kyc_status='pending')
        elif status == 'verified_kyc':
            queryset = queryset.filter(kyc_status='verified')
        
        # Search
        search = self.request.query_params.get('search', None)
        if search:
            queryset = queryset.filter(
                Q(username__icontains=search) |
                Q(email__icontains=search) |
                Q(first_name__icontains=search) |
                Q(last_name__icontains=search) |
                Q(phone__icontains=search) |
                Q(aadhaar_number__icontains=search)
            )
        
        return queryset
    
    @action(detail=True, methods=['post'])
    def block(self, request, pk=None):
        try:
            user = self.get_object()
            if user.is_blocked:
                return Response({
                    'success': False,
                    'error': 'User is already blocked'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            user.is_blocked = True
            user.save()
            
            # Create audit log
            AuditLog.objects.create(
                user=request.user,
                action_type='block',
                model_name='User',
                object_id=str(user.id),
                object_repr=str(user),
                ip_address=request.META.get('REMOTE_ADDR')
            )
            
            # Create notification for user
            Notification.objects.create(
                user=user,
                notification_type='inapp',
                title='Account Blocked',
                message='Your account has been blocked. Please contact support for more information.'
            )
            
            return Response({
                'success': True,
                'message': f'User {user.username} blocked successfully'
            })
        except Exception as e:
            logger.error(f"Block user error: {str(e)}")
            return Response({
                'success': False,
                'error': 'Failed to block user'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    @action(detail=True, methods=['post'])
    def unblock(self, request, pk=None):
        try:
            user = self.get_object()
            if not user.is_blocked:
                return Response({
                    'success': False,
                    'error': 'User is not blocked'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            user.is_blocked = False
            user.save()
            
            # Create audit log
            AuditLog.objects.create(
                user=request.user,
                action_type='unblock',
                model_name='User',
                object_id=str(user.id),
                object_repr=str(user),
                ip_address=request.META.get('REMOTE_ADDR')
            )
            
            # Create notification for user
            Notification.objects.create(
                user=user,
                notification_type='inapp',
                title='Account Unblocked',
                message='Your account has been unblocked. You can now login normally.'
            )
            
            return Response({
                'success': True,
                'message': f'User {user.username} unblocked successfully'
            })
        except Exception as e:
            logger.error(f"Unblock user error: {str(e)}")
            return Response({
                'success': False,
                'error': 'Failed to unblock user'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
# ========== Document Views ==========

class DocumentViewSet(viewsets.ModelViewSet):
    """ViewSet for Document management"""
    queryset = Document.objects.all().order_by('-uploaded_at')
    serializer_class = DocumentSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filter by status
        status = self.request.query_params.get('status', None)
        if status:
            queryset = queryset.filter(status=status)
        
        # Filter by user
        user_id = self.request.query_params.get('user_id', None)
        if user_id:
            queryset = queryset.filter(user_id=user_id)
        
        # Search
        search = self.request.query_params.get('search', None)
        if search:
            queryset = queryset.filter(
                Q(user__username__icontains=search) |
                Q(user__first_name__icontains=search) |
                Q(document_type__icontains=search) |
                Q(document_number__icontains=search)
            )
        
        return queryset
    
    @action(detail=True, methods=['post'])
    def verify(self, request, pk=None):
        try:
            document = self.get_object()
            document.status = 'verified'
            document.verified_by = request.user
            document.verified_at = timezone.now()
            document.remarks = request.data.get('remarks', '')
            document.save()
            
            # Check if user's KYC can be completed
            user = document.user
            required_docs = ['aadhaar', 'pan']
            verified_docs = Document.objects.filter(
                user=user,
                status='verified',
                document_type__in=required_docs
            ).count()
            
            if verified_docs >= 2 and user.kyc_status == 'pending':
                user.kyc_status = 'verified'
                user.save()
                
                Notification.objects.create(
                    user=user,
                    notification_type='inapp',
                    title='KYC Verified',
                    message='Your KYC has been successfully verified.'
                )
            
            AuditLog.objects.create(
                user=request.user,
                action_type='verify',
                model_name='Document',
                object_id=str(document.id),
                object_repr=str(document)
            )
            
            return Response({
                'success': True,
                'message': 'Document verified successfully'
            })
        except Exception as e:
            logger.error(f"Verify document error: {str(e)}")
            return Response({
                'success': False,
                'error': 'Failed to verify document'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        try:
            document = self.get_object()
            document.status = 'rejected'
            document.verified_by = request.user
            document.verified_at = timezone.now()
            document.remarks = request.data.get('remarks', '')
            document.save()
            
            AuditLog.objects.create(
                user=request.user,
                action_type='reject',
                model_name='Document',
                object_id=str(document.id),
                object_repr=str(document)
            )
            
            return Response({
                'success': True,
                'message': 'Document rejected'
            })
        except Exception as e:
            logger.error(f"Reject document error: {str(e)}")
            return Response({
                'success': False,
                'error': 'Failed to reject document'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    @action(detail=True, methods=['post'])
    def flag(self, request, pk=None):
        try:
            document = self.get_object()
            document.status = 'flagged'
            document.remarks = request.data.get('remarks', 'Flagged for review')
            document.save()
            
            return Response({
                'success': True,
                'message': 'Document flagged for review'
            })
        except Exception as e:
            logger.error(f"Flag document error: {str(e)}")
            return Response({
                'success': False,
                'error': 'Failed to flag document'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# ========== Document Upload Views ==========

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def upload_document_admin(request):
    """Admin uploads document for a citizen"""
    try:
        # Check if user is admin
        if request.user.user_type not in ['admin', 'officer']:
            return Response({
                'success': False,
                'error': 'Only admins can upload documents for citizens'
            }, status=status.HTTP_403_FORBIDDEN)
        
        # Get data from request
        user_id = request.data.get('user_id')
        document_type = request.data.get('document_type')
        document_number = request.data.get('document_number', '')
        file = request.FILES.get('file')
        
        # Validate required fields
        if not user_id or not document_type or not file:
            return Response({
                'success': False,
                'error': 'User ID, document type, and file are required'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Check if user exists
        try:
            citizen = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return Response({
                'success': False,
                'error': 'Citizen not found'
            }, status=status.HTTP_404_NOT_FOUND)
        
        # Validate file size (max 10MB)
        if file.size > 10 * 1024 * 1024:
            return Response({
                'success': False,
                'error': 'File size exceeds 10MB limit'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Validate file type
        allowed_types = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf']
        if file.content_type not in allowed_types:
            return Response({
                'success': False,
                'error': 'Only JPG, PNG, and PDF files are allowed'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Create document
        document = Document.objects.create(
            user=citizen,
            document_type=document_type,
            document_number=document_number,
            file=file,
            status='pending',
            remarks=f"Uploaded by admin: {request.user.username}"
        )
        
        # Create notification for citizen
        Notification.objects.create(
            user=citizen,
            notification_type='inapp',
            title='Document Uploaded by Admin',
            message=f'Admin has uploaded your {document.get_document_type_display()} document for verification.'
        )
        
        # Serialize and return response
        serializer = DocumentSerializer(document)
        
        return Response({
            'success': True,
            'message': 'Document uploaded successfully',
            'document': serializer.data
        }, status=status.HTTP_201_CREATED)
        
    except Exception as e:
        logger.error(f"Admin document upload error: {str(e)}")
        import traceback; traceback.print_exc()
        return Response({
            'success': False,
            'error': f'Failed to upload document: {str(e)}'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def get_document_types(request):
    """Get list of document types for dropdown"""
    try:
        # Return document type choices
        document_types = [
            {'value': 'aadhaar', 'label': 'Aadhaar Card'},
            {'value': 'pan', 'label': 'PAN Card'},
            {'value': 'voter', 'label': 'Voter ID'},
            {'value': 'driving', 'label': 'Driving License'},
            {'value': 'passport', 'label': 'Passport'},
            {'value': 'ration', 'label': 'Ration Card'},
            {'value': 'income', 'label': 'Income Certificate'},
            {'value': 'property', 'label': 'Property Document'},
            {'value': 'electricity', 'label': 'Electricity Bill'},
            {'value': 'water', 'label': 'Water Bill'},
            {'value': 'gas', 'label': 'Gas Bill'},
            {'value': 'birth', 'label': 'Birth Certificate'},
            {'value': 'death', 'label': 'Death Certificate'},
            {'value': 'marriage', 'label': 'Marriage Certificate'},
            {'value': 'caste', 'label': 'Caste Certificate'},
            {'value': 'other', 'label': 'Other'}
        ]
        
        return Response({
            'success': True,
            'document_types': document_types
        })
    except Exception as e:
        logger.error(f"Get document types error: {str(e)}")
        return Response({
            'success': False,
            'error': 'Failed to get document types'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def bulk_upload_documents(request):
    """Bulk upload multiple documents for a citizen"""
    try:
        if request.user.user_type not in ['admin', 'officer']:
            return Response({
                'success': False,
                'error': 'Only admins can upload documents'
            }, status=status.HTTP_403_FORBIDDEN)
        
        user_id = request.data.get('user_id')
        files = request.FILES.getlist('files')
        document_types = request.data.getlist('document_types')
        
        if not user_id or not files:
            return Response({
                'success': False,
                'error': 'User ID and files are required'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            citizen = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return Response({
                'success': False,
                'error': 'Citizen not found'
            }, status=status.HTTP_404_NOT_FOUND)
        
        uploaded_documents = []
        errors = []
        
        for i, file in enumerate(files):
            try:
                document_type = document_types[i] if i < len(document_types) else 'other'
                
                # Validate file
                if file.size > 10 * 1024 * 1024:
                    errors.append(f"{file.name}: File size exceeds 10MB")
                    continue
                
                allowed_types = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf']
                if file.content_type not in allowed_types:
                    errors.append(f"{file.name}: Invalid file type")
                    continue
                
                # Create document
                document = Document.objects.create(
                    user=citizen,
                    document_type=document_type,
                    file=file,
                    status='pending',
                    remarks=f"Bulk uploaded by admin: {request.user.username}"
                )
                
                uploaded_documents.append({
                    'name': file.name,
                    'type': document_type,
                    'id': str(document.id)
                })
                
            except Exception as e:
                errors.append(f"{file.name}: {str(e)}")
        
        # Create notification
        if uploaded_documents:
            Notification.objects.create(
                user=citizen,
                notification_type='inapp',
                title='Documents Uploaded by Admin',
                message=f'{len(uploaded_documents)} document(s) have been uploaded by admin for verification.'
            )
        
        return Response({
            'success': True,
            'message': f'{len(uploaded_documents)} documents uploaded successfully',
            'uploaded': uploaded_documents,
            'errors': errors
        })
        
    except Exception as e:
        logger.error(f"Bulk upload error: {str(e)}")
        return Response({
            'success': False,
            'error': 'Failed to upload documents'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['DELETE'])
@permission_classes([permissions.IsAuthenticated])
def delete_document(request, document_id):
    """Delete a document"""
    try:
        if request.user.user_type not in ['admin', 'officer']:
            return Response({
                'success': False,
                'error': 'Permission denied'
            }, status=status.HTTP_403_FORBIDDEN)
        
        try:
            document = Document.objects.get(id=document_id)
        except Document.DoesNotExist:
            return Response({
                'success': False,
                'error': 'Document not found'
            }, status=status.HTTP_404_NOT_FOUND)
        
        # Delete file from storage
        if document.file:
            if os.path.isfile(document.file.path):
                os.remove(document.file.path)
        
        document.delete()
        
        return Response({
            'success': True,
            'message': 'Document deleted successfully'
        })
        
    except Exception as e:
        logger.error(f"Delete document error: {str(e)}")
        return Response({
            'success': False,
            'error': 'Failed to delete document'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# ========== Notification Views ==========

@api_view(['GET'])
def get_notifications(request):
    """Get user notifications"""
    try:
        if not request.user.is_authenticated:
            return Response({
                'success': False,
                'error': 'Authentication required'
            }, status=status.HTTP_401_UNAUTHORIZED)
        
        notifications = Notification.objects.filter(user=request.user)[:50]
        unread_count = Notification.objects.filter(user=request.user, is_read=False).count()
        
        serializer = NotificationSerializer(notifications, many=True)
        
        return Response({
            'success': True,
            'notifications': serializer.data,
            'unread_count': unread_count
        })
    except Exception as e:
        logger.error(f"Get notifications error: {str(e)}")
        return Response({
            'success': False,
            'error': 'Failed to load notifications'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
def mark_notification_read(request, notification_id):
    """Mark notification as read"""
    try:
        if not request.user.is_authenticated:
            return Response({
                'success': False,
                'error': 'Authentication required'
            }, status=status.HTTP_401_UNAUTHORIZED)
        
        notification = Notification.objects.get(id=notification_id, user=request.user)
        notification.is_read = True
        notification.save()
        
        return Response({
            'success': True,
            'message': 'Notification marked as read'
        })
    except Notification.DoesNotExist:
        return Response({
            'success': False,
            'error': 'Notification not found'
        }, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        logger.error(f"Mark notification read error: {str(e)}")
        return Response({
            'success': False,
            'error': 'Failed to mark notification as read'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
def mark_all_read(request):
    """Mark all notifications as read"""
    try:
        if not request.user.is_authenticated:
            return Response({
                'success': False,
                'error': 'Authentication required'
            }, status=status.HTTP_401_UNAUTHORIZED)
        
        Notification.objects.filter(user=request.user, is_read=False).update(is_read=True)
        
        return Response({
            'success': True,
            'message': 'All notifications marked as read'
        })
    except Exception as e:
        logger.error(f"Mark all read error: {str(e)}")
        return Response({
            'success': False,
            'error': 'Failed to mark notifications as read'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# ========== Bulk Actions ==========

@api_view(['POST'])
def bulk_user_action(request):
    """Perform bulk actions on users"""
    try:
        if not request.user.is_authenticated or request.user.user_type != 'admin':
            return Response({
                'success': False,
                'error': 'Admin access required'
            }, status=status.HTTP_403_FORBIDDEN)
        
        action = request.data.get('action')
        user_ids = request.data.get('user_ids', [])
        
        if not action or not user_ids:
            return Response({
                'success': False,
                'error': 'Action and user IDs are required'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        users = User.objects.filter(id__in=user_ids)
        count = users.count()
        
        if action == 'block':
            users.update(is_blocked=True)
            message = f'{count} users blocked successfully'
        elif action == 'unblock':
            users.update(is_blocked=False)
            message = f'{count} users unblocked successfully'
        elif action == 'send_notification':
            title = request.data.get('title', 'Notification')
            message_text = request.data.get('message', '')
            for user in users:
                Notification.objects.create(
                    user=user,
                    notification_type='inapp',
                    title=title,
                    message=message_text
                )
            message = f'Notification sent to {count} users'
        else:
            return Response({
                'success': False,
                'error': 'Invalid action'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        return Response({
            'success': True,
            'message': message
        })
    except Exception as e:
        logger.error(f"Bulk action error: {str(e)}")
        return Response({
            'success': False,
            'error': 'Failed to perform bulk action'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)