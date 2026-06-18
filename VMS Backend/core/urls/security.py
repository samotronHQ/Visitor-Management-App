from django.urls import path
from core.views import SecurityViewSet

security_urlpatterns = [
    path('visitors-list/', SecurityViewSet.as_view({'get': 'visitors_list'}), name='security-visitors-list'),
    path('active-visits/', SecurityViewSet.as_view({'get': 'active_visits'}), name='security-active-visits'),
    path('checkin/', SecurityViewSet.as_view({'post': 'checkin'}), name='security-checkin'),
    path('checkout/', SecurityViewSet.as_view({'post': 'checkout'}), name='security-checkout'),
    path('calendar/', SecurityViewSet.as_view({'get': 'calendar'}), name='security-calendar'),
]
 