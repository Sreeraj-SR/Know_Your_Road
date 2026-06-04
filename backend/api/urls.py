from django.urls import path
from . import views

urlpatterns = [
    path('health/', views.health_check, name='health_check'),
    path('analyze-road/', views.analyze_road, name='analyze_road'),
]
