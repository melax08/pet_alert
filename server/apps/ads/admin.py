from django.contrib import admin

from .models import AdvertisementImage, AnimalSpecies, Found, Lost


class AdvertisementImageInline(admin.TabularInline):
    model = AdvertisementImage


@admin.register(Lost)
class LostAdmin(admin.ModelAdmin):
    list_display = ("pk", "active", "pet_name", "author", "address", "species")
    list_editable = ("active",)
    search_fields = ("description", "pet_name", "address")
    list_filter = ("species", "author")
    empty_value_display = "-пусто-"
    inlines = [AdvertisementImageInline]


@admin.register(Found)
class FoundAdmin(admin.ModelAdmin):
    list_display = ("pk", "active", "condition", "author", "address", "species")
    list_editable = ("active",)
    search_fields = ("description", "address")
    list_filter = ("species", "author", "condition")
    empty_value_display = "-пусто-"
    inlines = [AdvertisementImageInline]


@admin.register(AnimalSpecies)
class AnimalSpeciesAdmin(admin.ModelAdmin):
    list_display = ("name", "slug")
