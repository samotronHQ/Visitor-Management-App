from django.db import models
from django.contrib.auth.models import AbstractUser, BaseUserManager

class CustomUserManager(BaseUserManager):
    """Custom user manager that uses email as the unique identifier."""

    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('The Email field must be set')
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_approved', True)
        extra_fields.setdefault('role', 'admin')
        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True.')
        return self.create_user(email, password, **extra_fields)

class CustomUser(AbstractUser):
    """Custom user model with email as the primary identifier."""

    ROLE_CHOICES = [
        ('admin', 'Admin'),
        ('security', 'Security'),
        ('employee', 'Employee'),
        ('visitor', 'Visitor'),
    ]

    username = None
    email = models.EmailField(unique=True)
    first_name = models.CharField(max_length=100, blank=False)
    last_name = models.CharField(max_length=100, blank=False)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES)
    original_role = models.CharField(max_length=20, choices=ROLE_CHOICES, null=True, blank=True)
    roles = models.ManyToManyField('core.Role', related_name='users', blank=True)
    profile_picture = models.ImageField(upload_to='profile_pictures/')
    is_approved = models.BooleanField(default=False)
    is_rejected = models.BooleanField(default=False)
    is_blacklisted = models.BooleanField(default=False)
    rejection_reason = models.TextField(null=True, blank=True)
    phone_number = models.CharField(max_length=15, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['first_name', 'last_name', 'role']

    objects = CustomUserManager()

    @property
    def full_name(self):
        return f'{self.first_name} {self.last_name}'

    def save(self, *args, **kwargs):
        if self.role == 'admin':
            self.is_approved = True
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.full_name} ({self.email}) - {self.role}'

    class Meta:
        ordering = ['-created_at']
