(function () {
  const body = document.body;

  function closeDropdowns() {
    document.querySelectorAll('.dropdown.open').forEach((dropdown) => {
      dropdown.classList.remove('open');
      const button = dropdown.querySelector('[data-dropdown-toggle]');
      if (button) {
        button.setAttribute('aria-expanded', 'false');
      }
    });
  }

  function closeMenus() {
    document.querySelectorAll('.navbar-menu.open').forEach((menu) => {
      menu.classList.remove('open');
      const toggle = document.querySelector(`[data-menu-target="${menu.id}"]`);
      if (toggle) {
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Открыть меню');
      }
    });
  }

  function showModal(target) {
    const modal = typeof target === 'string' ? document.getElementById(target) : target;
    if (!modal) {
      return;
    }
    modal.classList.add('show');
    modal.setAttribute('aria-hidden', 'false');
    body.style.overflow = 'hidden';
    document.dispatchEvent(new CustomEvent('paui:modal-open', { detail: { modalId: modal.id } }));
  }

  function hideModal(target) {
    const modal = typeof target === 'string' ? document.getElementById(target) : target;
    if (!modal) {
      return;
    }
    modal.classList.remove('show');
    modal.setAttribute('aria-hidden', 'true');
    if (!document.querySelector('.modal.show')) {
      body.style.overflow = '';
    }
    document.dispatchEvent(new CustomEvent('paui:modal-close', { detail: { modalId: modal.id } }));
  }

  window.PAUI = {
    showModal,
    hideModal,
  };

  document.addEventListener('click', (event) => {
    const menuToggle = event.target.closest('[data-menu-toggle]');
    if (menuToggle) {
      const menu = document.getElementById(menuToggle.getAttribute('data-menu-target'));
      if (!menu) {
        return;
      }

      const willOpen = !menu.classList.contains('open');
      closeMenus();
      menu.classList.toggle('open', willOpen);
      menuToggle.setAttribute('aria-expanded', String(willOpen));
      menuToggle.setAttribute('aria-label', willOpen ? 'Закрыть меню' : 'Открыть меню');
      return;
    }

    const dropdownToggle = event.target.closest('[data-dropdown-toggle]');
    if (dropdownToggle) {
      const dropdown = dropdownToggle.closest('.dropdown');
      const willOpen = !dropdown.classList.contains('open');
      closeDropdowns();
      dropdown.classList.toggle('open', willOpen);
      dropdownToggle.setAttribute('aria-expanded', String(willOpen));
      return;
    }

    const modalTrigger = event.target.closest('[data-modal-target]');
    if (modalTrigger) {
      showModal(modalTrigger.getAttribute('data-modal-target'));
      return;
    }

    const closeTrigger = event.target.closest('[data-modal-close]');
    if (closeTrigger) {
      hideModal(closeTrigger.closest('.modal'));
      return;
    }

    if (event.target.classList.contains('modal')) {
      hideModal(event.target);
      return;
    }

    if (!event.target.closest('.dropdown')) {
      closeDropdowns();
    }

    if (!event.target.closest('.navbar') || event.target.closest('.navbar-menu .nav-link, .navbar-menu .dropdown-item')) {
      closeMenus();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeMenus();
      closeDropdowns();
      document.querySelectorAll('.modal.show').forEach(hideModal);
    }
  });

  document.addEventListener('change', (event) => {
    if (event.target.closest('#species-form')) {
      event.target.form.submit();
    }
  });
})();

// Native scrolling keeps galleries usable with touch and without JavaScript.
document.querySelectorAll('[data-image-slider]').forEach((slider) => {
  const track = slider.querySelector('.ad-slider__track');
  const slides = Array.from(track.children).filter((slide) => !slide.classList.contains('ad-slider__fallback'));
  if (slides.length < 2) return;

  const controls = slider.querySelector('.ad-slider__controls');
  const previous = controls.querySelector('[data-slide-direction="-1"]');
  const next = controls.querySelector('[data-slide-direction="1"]');
  const counter = controls.querySelector('[data-slide-counter]');
  const currentIndex = () => Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / track.clientWidth)));
  const update = () => {
    const index = currentIndex();
    counter.textContent = `${index + 1} / ${slides.length}`;
    previous.disabled = index === 0;
    next.disabled = index === slides.length - 1;
  };

  controls.hidden = false;
  controls.addEventListener('click', (event) => {
    const button = event.target.closest('[data-slide-direction]');
    if (!button) return;
    const index = Math.max(0, Math.min(slides.length - 1, currentIndex() + Number(button.dataset.slideDirection)));
    track.scrollTo({
      left: index * track.clientWidth,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  });
  track.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
});

// Keep the accumulated selection in the file input for a normal multipart POST.
document.querySelectorAll('[data-image-upload]').forEach((upload) => {
  const input = upload.querySelector('input[type="file"]');
  if (!input || typeof DataTransfer === 'undefined') return;
  try {
    input.files = new DataTransfer().files;
  } catch (_) {
    return; // Keep the native input available in older browsers.
  }
  const limit = Number(input.dataset.maxFiles);
  const status = document.getElementById(`${input.id}-status`);
  const previews = upload.querySelector('[data-image-previews]');
  const addButton = upload.querySelector('[data-image-add]');
  const dropzone = upload.querySelector('[data-image-dropzone]');
  let files = [];
  let urls = [];

  function render(message = '') {
    const transfer = new DataTransfer();
    files.forEach((file) => transfer.items.add(file));
    input.files = transfer.files;
    urls.forEach((url) => URL.revokeObjectURL(url));
    urls = [];
    previews.replaceChildren();
    files.forEach((file, index) => {
      const card = document.createElement('div');
      card.className = 'image-upload__preview';
      const image = document.createElement('img');
      const url = URL.createObjectURL(file);
      urls.push(url);
      image.src = url;
      image.alt = file.name;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'image-upload__remove';
      remove.textContent = '×';
      remove.setAttribute('aria-label', `Удалить фотографию ${file.name}`);
      remove.addEventListener('click', () => {
        files.splice(index, 1);
        render();
        const buttons = previews.querySelectorAll('button');
        (buttons[Math.min(index, buttons.length - 1)] || addButton).focus();
      });
      const caption = document.createElement('span');
      caption.textContent = file.name;
      card.append(image, remove, caption);
      previews.append(card);
    });
    addButton.disabled = files.length >= limit;
    status.textContent = message || `Добавлено фотографий: ${files.length} из ${limit}.`;
    status.classList.toggle('text-danger', Boolean(message));
  }

  function addFiles(selection) {
    const incoming = Array.from(selection);
    if (incoming.some((file) => file.type && !file.type.startsWith('image/'))) {
      render('Выберите изображения. Остальные файлы не добавлены.');
      return;
    }
    if (files.length + incoming.length > limit) {
      render(`Можно добавить не более ${limit} фотографий. Уже добавлено: ${files.length}. Выберите меньше файлов.`);
      return;
    }
    files.push(...incoming);
    render();
  }

  input.hidden = true;
  upload.querySelector('.image-upload__label').removeAttribute('for');
  upload.querySelector('.image-upload__enhanced').hidden = false;
  addButton.addEventListener('click', () => input.click());
  input.addEventListener('change', () => addFiles(input.files));
  ['dragenter', 'dragover'].forEach((name) => dropzone.addEventListener(name, (event) => {
    event.preventDefault();
    dropzone.classList.add('is-dragging');
  }));
  dropzone.addEventListener('dragleave', (event) => {
    if (!dropzone.contains(event.relatedTarget)) dropzone.classList.remove('is-dragging');
  });
  dropzone.addEventListener('drop', (event) => {
    event.preventDefault();
    dropzone.classList.remove('is-dragging');
    addFiles(event.dataTransfer.files);
  });
  input.form.addEventListener('reset', () => {
    files = [];
    render();
  });
  render();
});
