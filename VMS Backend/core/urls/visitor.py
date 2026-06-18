from django.urls import path
from core.views import VisitorViewSet

visitor_urlpatterns = [
    path('request-visit/', VisitorViewSet.as_view({'post': 'request_visit'}), name='visitor-request-visit'),
    path('my-visits/', VisitorViewSet.as_view({'get': 'my_visits'}), name='visitor-my-visits'),
    path('employees-list/', VisitorViewSet.as_view({'get': 'employees_list'}), name='visitor-employees-list'),
    path('my-qr/<int:visit_id>/', VisitorViewSet.as_view({'get': 'my_qr'}), name='visitor-my-qr'),
]
 