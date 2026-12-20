from django import forms


class CustomWidgetMixin(forms.Form):
    """Custom form mixin with form-control classes
    and placeholder with label information."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)

        for visible in self.visible_fields():
            visible.field.widget.attrs["class"] = "form-control form-control-lg"
            visible.field.widget.attrs["placeholder"] = visible.field.label

        if "captcha" in self.fields:
            self.fields["captcha"].widget.attrs["class"] = "g-recaptcha"


class MultipleImageInput(forms.ClearableFileInput):
    allow_multiple_selected = True


class MultipleImageField(forms.ImageField):
    widget = MultipleImageInput

    def __init__(self, *args, max_files=None, **kwargs):
        self.max_files = max_files
        super().__init__(*args, **kwargs)

    def clean(self, data, initial=None):
        if not data:
            return super().clean(data, initial)

        files = data if isinstance(data, (list, tuple)) else [data]
        if self.max_files is not None and len(files) > self.max_files:
            raise forms.ValidationError(
                "Можно загрузить не более %(limit)s фотографий.",
                code="too_many_images",
                params={"limit": self.max_files},
            )
        return [super(MultipleImageField, self).clean(file) for file in files]
