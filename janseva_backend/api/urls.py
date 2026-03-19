from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'users', views.UserViewSet)
router.register(r'documents', views.DocumentViewSet)  # This line was missing

urlpatterns = [
    # Authentication
    path('auth/register/', views.register_citizen, name='register'),
    path('auth/register-admin/', views.register_admin, name='register-admin'),
    path('auth/login/', views.login_view, name='login'),
    path('auth/logout/', views.logout_view, name='logout'),
    path('auth/me/', views.get_current_user, name='current-user'),
    
    # Dashboard
    path('dashboard/stats/', views.dashboard_stats, name='dashboard-stats'),
    path('dashboard/charts/', views.chart_data, name='chart-data'),
    
    # Notifications
    path('notifications/', views.get_notifications, name='notifications'),
    path('notifications/<uuid:notification_id>/read/', views.mark_notification_read, name='mark-read'),
    
    # Document Management
    path('documents/upload-admin/', views.upload_document_admin, name='upload-document-admin'),
    path('documents/document-types/', views.get_document_types, name='document-types'),
    path('documents/bulk-upload/', views.bulk_upload_documents, name='bulk-upload'),
    path('documents/<uuid:document_id>/delete/', views.delete_document, name='delete-document'),
    # Include router URLs
    path('', include(router.urls)),
]