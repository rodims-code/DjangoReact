from django.contrib import admin
from django.urls import path
from . import views
from .views import *

urlpatterns = [
    path('transaction/', TransactionListCreateView.as_view()),
path('transaction/<uuid:id>/', TrasactionRetrieveUpdateDestroyView.as_view())
]
