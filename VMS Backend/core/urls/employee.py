from django.urls import path
from core.views import EmployeeViewSet

employee_urlpatterns = [
    path('pending-visitors/', EmployeeViewSet.as_view({'get': 'pending_visitors'}), name='employee-pending-visitors'),
    path('approve/<int:visit_request_id>/', EmployeeViewSet.as_view({'post': 'approve'}), name='employee-approve-visit'),
    path('reject/<int:visit_request_id>/', EmployeeViewSet.as_view({'post': 'reject'}), name='employee-reject-visit'),
    path('blacklist/<int:visit_request_id>/', EmployeeViewSet.as_view({'post': 'blacklist'}), name='employee-blacklist-visit'),
    path('visit-history/', EmployeeViewSet.as_view({'get': 'visit_history'}), name='employee-visit-history'),
    path('calendar/', EmployeeViewSet.as_view({'get': 'calendar'}), name='employee-calendar'),
]
 