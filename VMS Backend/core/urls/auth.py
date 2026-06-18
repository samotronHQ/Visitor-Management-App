from django.urls import path
from core.views import AuthViewSet

auth_urlpatterns = [
    path('register/', AuthViewSet.as_view({'post': 'register'}), name='register'),
    path('login/', AuthViewSet.as_view({'post': 'login'}), name='login'),
    path('logout/', AuthViewSet.as_view({'post': 'logout'}), name='logout'),
    path('me/', AuthViewSet.as_view({'get': 'me'}), name='me'),
    path('update-profile/', AuthViewSet.as_view({'patch': 'update_profile'}), name='update-profile'),
    path('token/refresh/', AuthViewSet.as_view({'post': 'refresh'}), name='token-refresh'),
]
 