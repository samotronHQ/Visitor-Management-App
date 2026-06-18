from django.urls import path, include
from .auth import auth_urlpatterns
from .admin import admin_urlpatterns
from .visitor import visitor_urlpatterns
from .employee import employee_urlpatterns
from .security import security_urlpatterns
from .notifications import notification_urlpatterns
from .roles import roles_urlpatterns
urlpatterns = [
    path('auth/', include(auth_urlpatterns)),
    path('admin/', include(admin_urlpatterns)),
    path('visitor/', include(visitor_urlpatterns)),
    path('employee/', include(employee_urlpatterns)),
    path('security/', include(security_urlpatterns)),
    path('notifications/', include(notification_urlpatterns)),
    path('roles/', include(roles_urlpatterns)),
]
 