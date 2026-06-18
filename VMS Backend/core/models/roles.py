from django.db import models

class Role(models.Model):
    name = models.CharField(max_length=50, unique=True, help_text="e.g., admin, security, employee, visitor")
    description = models.TextField(blank=True, null=True)

    def __str__(self):
        return self.name
