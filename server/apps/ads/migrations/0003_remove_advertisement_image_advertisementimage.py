import django.db.models.deletion
from django.db import migrations, models


def move_advertisement_images_to_separate_model(apps, schema_editor):
    advertisement_model = apps.get_model("ads", "Advertisement")
    advertisement_image_model = apps.get_model("ads", "AdvertisementImage")
    images_to_create = []
    for advertisement in advertisement_model.objects.filter(
        models.Q(image__isnull=False) & ~models.Q(image="")
    ):
        images_to_create.append(
            advertisement_image_model(advertisement=advertisement, image=advertisement.image)
        )

    if images_to_create:
        advertisement_image_model.objects.bulk_create(images_to_create, batch_size=1000)


def move_images_from_separate_model_to_advertisement_model(apps, schema_editor):
    advertisement_image_model = apps.get_model("ads", "AdvertisementImage")
    advertisements_to_update = []
    for image in advertisement_image_model.objects.select_related("advertisement").all():
        image_advertisement = image.advertisement
        image_advertisement.image = image.image
        advertisements_to_update.append(image_advertisement)

    if advertisements_to_update:
        advertisement_model = apps.get_model("ads", "Advertisement")
        advertisement_model.objects.bulk_update(
            advertisements_to_update, ["image"], batch_size=1000
        )


class Migration(migrations.Migration):
    dependencies = [
        ("ads", "0002_add_animal_species"),
    ]

    operations = [
        migrations.CreateModel(
            name="AdvertisementImage",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                (
                    "created_at",
                    models.DateTimeField(auto_now_add=True, verbose_name="Дата создания"),
                ),
                ("updated_at", models.DateTimeField(auto_now=True, verbose_name="Дата обновления")),
                (
                    "image",
                    models.ImageField(
                        blank=True,
                        help_text="Прикрепите фотографию питомца",
                        upload_to="main/img",
                        verbose_name="Фотография",
                    ),
                ),
                ("position", models.PositiveSmallIntegerField(default=0, verbose_name="Порядок")),
                (
                    "advertisement",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="images",
                        to="ads.advertisement",
                    ),
                ),
            ],
            options={
                "verbose_name": "Изображение",
                "verbose_name_plural": "Изображения",
                "ordering": ["position", "pk"],
            },
        ),
        migrations.RunPython(
            move_advertisement_images_to_separate_model,
            move_images_from_separate_model_to_advertisement_model,
        ),
        migrations.RemoveField(
            model_name="advertisement",
            name="image",
        ),
    ]
