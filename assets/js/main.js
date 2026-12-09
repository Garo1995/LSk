(function () {
  'use strict';

  var doc = document;

  function qs(sel, root) {
    return (root || doc).querySelector(sel);
  }

  function qsa(sel, root) {
    return Array.prototype.slice.call((root || doc).querySelectorAll(sel));
  }

  function isDesktop() {
    return window.matchMedia('(min-width: 768px)').matches;
  }

  doc.addEventListener('click', function (e) {
    var link = e.target.closest('a[href="#"]');
    if (link) {
      e.preventDefault();
    }
  });


  /* ---------- Dropdowns (city, phones) ---------- */

  function initDropdowns() {
    var dropdowns = qsa('.dropdown');

    dropdowns.forEach(function (dropdown) {
      var toggle = qs('.dropdown-toggle', dropdown);
      if (!toggle) {
        return;
      }
      toggle.addEventListener('click', function (e) {
        e.preventDefault();
        var wasActive = dropdown.classList.contains('active');
        dropdowns.forEach(function (item) {
          item.classList.remove('active');
        });
        if (!wasActive) {
          dropdown.classList.add('active');
        }
      });
    });

    doc.addEventListener('click', function (e) {
      if (!e.target.closest('.dropdown')) {
        dropdowns.forEach(function (item) {
          item.classList.remove('active');
        });
      }
    });

    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        dropdowns.forEach(function (item) {
          item.classList.remove('active');
        });
      }
    });
  }


  /* ---------- Mobile burger + main menu ---------- */

  function initMenu() {
    var burger = qs('#menu-toggle');
    var navbar = qs('.navbar');

    if (burger && navbar) {
      burger.addEventListener('click', function () {
        var open = !burger.classList.contains('is-active');
        burger.classList.toggle('is-active', open);
        navbar.classList.toggle('active', open);
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }

    var menu = qs('.primary-menu');
    if (!menu) {
      return;
    }

    var closeTimer = null;

    function closeSiblings(item) {
      Array.prototype.forEach.call(item.parentNode.children, function (other) {
        if (other !== item && other.classList.contains('dropit-open')) {
          closeBranch(other);
        }
      });
    }

    function closeBranch(item) {
      item.classList.remove('dropit-open');
      qsa('.dropit-open', item).forEach(function (child) {
        child.classList.remove('dropit-open');
      });
    }

    function openItem(item) {
      closeSiblings(item);
      item.classList.add('dropit-open');
      if (isDesktop() && item.parentNode.classList.contains('nav')) {
        var firstChild = qs(':scope > .sub-menu > li.menu-item-has-children', item);
        if (firstChild && !qs(':scope > .sub-menu > li.dropit-open', item)) {
          firstChild.classList.add('dropit-open');
        }
      }
    }

    qsa('li.menu-item-has-children', menu).forEach(function (item) {
      var link = qs(':scope > a', item);

      if (link) {
        link.addEventListener('click', function (e) {
          // Десктоп: меню открывается по hover, клик = обычный переход по ссылке
          if (isDesktop()) {
            return;
          }

          // Мобильные: если ссылка пустая ("#") или подменю закрыто — работает как переключатель
          var href = link.getAttribute('href');
          var isDummy = !href || href === '#' || href.indexOf('javascript:') === 0;

          if (isDummy || !item.classList.contains('dropit-open')) {
            e.preventDefault();
            if (item.classList.contains('dropit-open')) {
              closeBranch(item);
            } else {
              openItem(item);
            }
          }
          // Если подменю уже открыто и ссылка настоящая — второй тап переходит по ссылке
        });
      }

      item.addEventListener('mouseenter', function () {
        if (!isDesktop()) {
          return;
        }
        clearTimeout(closeTimer);
        if (!item.classList.contains('dropit-open')) {
          openItem(item);
        }
      });

      item.addEventListener('mouseleave', function () {
        if (!isDesktop()) {
          return;
        }
        if (item.parentNode.classList.contains('nav')) {
          closeTimer = setTimeout(function () {
            closeBranch(item);
          }, 200);
        }
      });
    });

    doc.addEventListener('click', function (e) {
      if (!e.target.closest('.primary-menu')) {
        qsa('.dropit-open', menu).forEach(function (item) {
          item.classList.remove('dropit-open');
        });
      }
    });
  }


  /* ---------- FAQ accordion ---------- */

  function initFaq() {
    var items = qsa('.faq-item');

    items.forEach(function (item) {
      var header = qs('.collapsible-header', item);
      var body = qs('.collapsible-body', item);
      if (!header || !body) {
        return;
      }
      header.addEventListener('click', function () {
        var open = item.classList.contains('active');
        items.forEach(function (other) {
          var otherBody = qs('.collapsible-body', other);
          other.classList.remove('active');
          if (otherBody) {
            otherBody.style.display = 'none';
          }
        });
        if (!open) {
          item.classList.add('active');
          body.style.display = 'block';
        }
      });
    });
  }


  /* ---------- "More / Less" text block ---------- */

  function initCollapsibleText() {
    var toggle = qs('.toggle-collapsible-text a');
    var content = qs('#section-seo_text-collapsible-text');
    if (!toggle || !content) {
      return;
    }
    var shortLabel = qs('.text-short', toggle);
    var fullLabel = qs('.text-full', toggle);

    toggle.addEventListener('click', function (e) {
      e.preventDefault();
      var opened = content.classList.toggle('opened');
      if (shortLabel) {
        shortLabel.style.display = opened ? 'inline' : '';
      }
      if (fullLabel) {
        fullLabel.style.display = opened ? 'none' : '';
      }
    });
  }


  /* ---------- Modal windows ---------- */

  var CLOSE_ICON =
      '<svg class="svg-icon svg-icon-close" aria-hidden="true" focusable="false" width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M8.23849 7.00015L13.744 1.49459C14.0861 1.15283 14.0861 0.598303 13.744 0.256541C13.402 -0.0855136 12.848 -0.0855136 12.506 0.256541L7.00044 5.7621L1.49459 0.256541C1.15254 -0.0855136 0.598595 -0.0855136 0.256541 0.256541C-0.0855136 0.598303 -0.0855136 1.15283 0.256541 1.49459L5.76239 7.00015L0.256541 12.5057C-0.0855136 12.8475 -0.0855136 13.402 0.256541 13.7438C0.427568 13.9145 0.651713 14 0.875565 14C1.09942 14 1.32356 13.9145 1.49459 13.7435L7.00044 8.2379L12.506 13.7435C12.677 13.9145 12.9012 14 13.125 14C13.3489 14 13.573 13.9145 13.744 13.7435C14.0861 13.4017 14.0861 12.8472 13.744 12.5054L8.23849 7.00015Z" fill="white"/>' +
      '</svg>';

  function addCloseButton(modal) {
    var box = qs('.modal-dialog', modal) || modal;
    if (qs('.fancybox-close-small', box)) {
      return;
    }
    var button = doc.createElement('button');
    button.type = 'button';
    button.className = 'fancybox-button fancybox-close-small';
    button.setAttribute('data-fancybox-close', '');
    button.title = 'Закрыть';
    button.innerHTML = CLOSE_ICON;
    box.appendChild(button);
  }

  function initModals() {
    var current = null;

    function close() {
      if (!current) {
        return;
      }
      var box = current;
      current = null;
      box.container.classList.remove('fancybox-is-open');
      box.source.classList.add('hide');
      box.home.appendChild(box.source);
      if (box.container.parentNode) {
        box.container.parentNode.removeChild(box.container);
      }
      doc.documentElement.classList.remove('fancybox-active');
      doc.body.classList.remove('compensate-for-scrollbar');
      doc.body.style.paddingRight = '';
    }

    function open(id) {
      var source = doc.getElementById(id);
      if (!source) {
        return;
      }
      close();

      var scrollbar = window.innerWidth - doc.documentElement.clientWidth;

      var container = doc.createElement('div');
      container.className = 'fancybox-container fancybox-is-open';
      container.setAttribute('role', 'dialog');
      container.setAttribute('aria-modal', 'true');
      container.innerHTML =
          '<div class="fancybox-bg"></div>' +
          '<div class="fancybox-inner">' +
          '<div class="fancybox-stage">' +
          '<div class="fancybox-slide fancybox-slide--html fancybox-slide--current">' +
          '<div class="fancybox-content"></div>' +
          '</div>' +
          '</div>' +
          '</div>';

      addCloseButton(source);

      qs('.fancybox-slide', container).style.paddingTop = '60px';

      var home = source.parentNode;
      qs('.fancybox-content', container).appendChild(source);
      source.classList.remove('hide');
      doc.body.appendChild(container);

      doc.documentElement.classList.add('fancybox-active');
      if (scrollbar > 0) {
        doc.body.classList.add('compensate-for-scrollbar');
        doc.body.style.paddingRight = scrollbar + 'px';
      }

      container.addEventListener('click', function (e) {
        if (e.target.closest('[data-fancybox-close]') ||
            e.target.classList.contains('fancybox-slide') ||
            e.target.classList.contains('fancybox-bg')) {
          close();
        }
      });

      current = {container: container, source: source, home: home};
    }

    qsa('.toggle-modal').forEach(function (trigger) {
      trigger.addEventListener('click', function (e) {
        e.preventDefault();
        var id = trigger.getAttribute('data-modal') || trigger.getAttribute('data-src') || '';
        id = id.replace(/^#/, '');
        if (!id) {
          return;
        }
        var source = doc.getElementById(id);
        var field = source && qs('input[name="stock_id"]', source);
        if (field) {
          field.value = trigger.getAttribute('data-stock-id') || '';
        }
        open(id);
      });
    });

    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        close();
      }
    });

  }


  /* ---------- Sliders (без библиотек: перетаскивание + плавная инерция) ---------- */

  var EASE = 'cubic-bezier(.22, .61, .36, 1)';
  var SPEED = 500;

  function Slider(container, options) {
    var self = this;
    this.container = container;
    this.wrapper = qs('.swiper-wrapper', container);
    this.slides = qsa('.swiper-slide', this.wrapper);
    this.options = options || {};
    this.index = 0;
    this.x = 0;

    container.classList.add('swiper-container-initialized', 'swiper-container-horizontal');
    this.wrapper.style.touchAction = 'pan-y';
    this.wrapper.style.transitionTimingFunction = EASE;
    qsa('img', container).forEach(function (img) { img.draggable = false; });

    this.resize = function () {
      var perView = typeof self.options.perView === 'function' ? self.options.perView() : (self.options.perView || 1);
      self.perView = perView;
      self.slideWidth = container.clientWidth / perView;
      self.slides.forEach(function (slide) { slide.style.width = self.slideWidth + 'px'; });
      if (self.options.fade) {
        self.slides.forEach(function (slide, i) {
          slide.style.transform = 'translate3d(' + (-i * self.slideWidth) + 'px, 0, 0)';
          slide.style.transition = 'opacity ' + SPEED + 'ms ' + EASE;
        });
      }
      self.maxIndex = Math.max(0, self.slides.length - Math.floor(perView));
      self.index = Math.min(self.index, self.maxIndex);
      self.update(true);
    };
    window.addEventListener('resize', this.resize);
    this.resize();
    this.enableDrag();
  }

  Slider.prototype.move = function (x, duration) {
    this.x = x;
    this.wrapper.style.transitionDuration = duration + 'ms';
    this.wrapper.style.transform = 'translate3d(' + x + 'px, 0, 0)';
  };

  Slider.prototype.update = function (silent) {
    var self = this;
    if (this.options.fade) {
      this.slides.forEach(function (slide, i) {
        if (silent) { slide.style.transition = 'none'; }
        slide.style.opacity = i === self.index ? 1 : 0;
        slide.style.pointerEvents = i === self.index ? 'auto' : 'none';
        if (silent) { void slide.offsetWidth; slide.style.transition = 'opacity ' + SPEED + 'ms ' + EASE; }
      });
    } else {
      this.move(-this.index * this.slideWidth, silent ? 0 : SPEED);
    }
    var active = this.options.activeIndex ? this.options.activeIndex() : this.index;
    this.slides.forEach(function (slide, i) {
      slide.classList.toggle('swiper-slide-active', i === active);
    });
    if (this.options.onChange) { this.options.onChange(this.index, this); }
  };

  Slider.prototype.slideTo = function (index, silent) {
    this.index = Math.max(0, Math.min(this.maxIndex, index));
    this.update(silent);
  };

  Slider.prototype.next = function () {
    this.slideTo(this.options.loop && this.index >= this.maxIndex ? 0 : this.index + 1);
  };

  Slider.prototype.prev = function () {
    this.slideTo(this.index - 1);
  };

  Slider.prototype.enableDrag = function () {
    if (this.options.fade) { return; }
    var self = this;
    var startX, startY, startPos, lastX, lastT, velocity, id = null, dragging = false, suppressClick = false;

    this.container.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) { return; }
      id = e.pointerId;
      startX = lastX = e.clientX;
      startY = e.clientY;
      startPos = self.x;
      lastT = e.timeStamp;
      velocity = 0;
      dragging = false;
    });

    this.container.addEventListener('pointermove', function (e) {
      if (id !== e.pointerId) { return; }
      var dx = e.clientX - startX;
      if (!dragging) {
        if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - startY)) { return; }
        dragging = true;
        try { self.container.setPointerCapture(id); } catch (err) {}
      }
      var dt = e.timeStamp - lastT;
      if (dt > 0) { velocity = (e.clientX - lastX) / dt; }
      lastX = e.clientX;
      lastT = e.timeStamp;
      var min = -self.maxIndex * self.slideWidth;
      var pos = startPos + dx;
      if (pos > 0) { pos *= 0.35; }                       // «резинка» на краях
      else if (pos < min) { pos = min + (pos - min) * 0.35; }
      self.move(pos, 0);
    });

    function end(e) {
      if (id !== e.pointerId) { return; }
      id = null;
      if (!dragging) { return; }
      dragging = false;
      suppressClick = true;
      setTimeout(function () { suppressClick = false; }, 0);
      var target = Math.round(-self.x / self.slideWidth);
      if (Math.abs(velocity) > 0.3) { target = self.index + (velocity < 0 ? 1 : -1); }
      self.slideTo(target);
    }
    this.container.addEventListener('pointerup', end);
    this.container.addEventListener('pointercancel', end);

    // после перетаскивания не считаем отпускание кликом
    this.container.addEventListener('click', function (e) {
      if (suppressClick) { e.stopPropagation(); e.preventDefault(); }
    }, true);
  };

  function initHeroSlider() {
    var container = qs('#subtitle-slider');
    if (!container) { return; }
    var pagination = qs('.swiper-pagination', container);
    var bullets = [];
    var timer = null;

    var slider = new Slider(container, {
      perView: 1,
      loop: true,
      onChange: function (index) {
        bullets.forEach(function (bullet, i) {
          bullet.classList.toggle('swiper-pagination-bullet-active', i === index);
        });
      }
    });

    function restart() {
      clearInterval(timer);
      timer = setInterval(function () { slider.next(); }, 4000);
    }

    if (pagination) {
      pagination.classList.add('swiper-pagination-clickable', 'swiper-pagination-bullets');
      slider.slides.forEach(function (slide, i) {
        var bullet = doc.createElement('span');
        bullet.className = 'swiper-pagination-bullet';
        bullet.addEventListener('click', function () { slider.slideTo(i); restart(); });
        pagination.appendChild(bullet);
        bullets.push(bullet);
      });
      slider.update(true);
    }
    container.addEventListener('pointerdown', restart);
    restart();
  }

  function initClientsSliders() {
    var logosBox = qs('#clients-logo-list');
    var listBox = qs('#clients-list');
    if (!logosBox || !listBox) { return; }

    var list;
    var logos = new Slider(logosBox, {
      perView: function () {
        var w = window.innerWidth;
        return w < 576 ? 2.5 : (w < 992 ? 4 : 6);
      },
      activeIndex: function () { return list ? list.index : 0; }
    });

    list = new Slider(listBox, {
      perView: 1,
      fade: true,
      onChange: function (index, self) {
        logos.slides.forEach(function (slide, i) {
          slide.classList.toggle('swiper-slide-thumb-active', i === index);
        });
        qsa('.swiper-clients-button-prev', listBox).forEach(function (b) {
          b.classList.toggle('swiper-button-disabled', index === 0);
        });
        qsa('.swiper-clients-button-next', listBox).forEach(function (b) {
          b.classList.toggle('swiper-button-disabled', index === self.maxIndex);
        });
        if (logos.maxIndex > 0) {
          logos.slideTo(index - Math.floor(logos.perView / 2));
        }
      }
    });

    logos.slides.forEach(function (slide, i) {
      slide.addEventListener('click', function () { list.slideTo(i); });
    });

    listBox.addEventListener('click', function (e) {
      if (e.target.closest('.swiper-clients-button-next')) { list.next(); }
      else if (e.target.closest('.swiper-clients-button-prev')) { list.prev(); }
    });
    list.update(true);
  }


  /* ---------- Телефон (+7 (XXX) XXX-XX-XX) и формы ---------- */

  var PREFIX = '+7';
  var PHONE_MIN_POS = 4; // длина «+7 (»

  function nationalDigits(raw) {
    var digits = raw.replace(/\D/g, '');
    if (digits.charAt(0) === '7' || digits.charAt(0) === '8') { digits = digits.slice(1); }
    return digits.slice(0, 10);
  }

  function formatPhone(d) {
    var out = PREFIX;
    if (d.length > 0) { out += ' (' + d.slice(0, 3); }
    if (d.length >= 3) { out += ')'; }
    if (d.length > 3) { out += ' ' + d.slice(3, 6); }
    if (d.length > 6) { out += '-' + d.slice(6, 8); }
    if (d.length > 8) { out += '-' + d.slice(8, 10); }
    return out;
  }

  function caretFor(value, digitsBefore) {
    if (digitsBefore <= 0) { return Math.min(value.length, PHONE_MIN_POS); }
    var seen = 0;
    for (var i = PREFIX.length; i < value.length; i++) {
      if (/\d/.test(value.charAt(i)) && ++seen === digitsBefore) { return i + 1; }
    }
    return value.length;
  }

  function initPhoneMask(input) {
    input.setAttribute('inputmode', 'tel');
    input.setAttribute('autocomplete', 'tel');
    input.setAttribute('maxlength', '18');
    input.setAttribute('placeholder', PREFIX + ' (___) ___-__-__');

    input.addEventListener('input', function () {
      var raw = input.value;
      var pos = input.selectionStart === null ? raw.length : input.selectionStart;
      var digitsBefore = Math.min(nationalDigits(raw.slice(0, pos)).length, nationalDigits(raw).length);
      var formatted = formatPhone(nationalDigits(raw));
      input.value = formatted;
      if (doc.activeElement === input) {
        var caret = caretFor(formatted, digitsBefore);
        input.setSelectionRange(caret, caret);
      }
    });

    input.addEventListener('focus', function () {
      if (input.value === '') {
        input.value = PREFIX + ' (';
        setTimeout(function () { input.setSelectionRange(input.value.length, input.value.length); }, 0);
      }
    });

    input.addEventListener('blur', function () {
      if (nationalDigits(input.value).length === 0) { input.value = ''; }
    });

    input.addEventListener('keydown', function (e) {
      if (e.key !== 'Backspace' || input.selectionStart !== input.selectionEnd) { return; }
      var pos = input.selectionStart;
      while (pos > PHONE_MIN_POS && !/\d/.test(input.value.charAt(pos - 1))) { pos--; }
      if (pos <= PHONE_MIN_POS) {
        e.preventDefault();
        input.setSelectionRange(PHONE_MIN_POS, PHONE_MIN_POS);
      } else if (pos !== input.selectionStart) {
        input.setSelectionRange(pos, pos);
      }
    });

    input.addEventListener('paste', function (e) {
      var text = (e.clipboardData || window.clipboardData).getData('text');
      if (!text) { return; }
      e.preventDefault();
      input.value = formatPhone(nationalDigits(text));
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }

  function setInvalid(field, invalid) {
    field.classList.toggle('wpcf7-not-valid', invalid);
  }

  /* Заявки уходят на send.php, который пересылает их в Telegram */
  var FORM_ENDPOINT = 'send.php';

  function initForms() {
    qsa('form').forEach(function (form) {
      var nameInput = qs('input[name="username"]', form);
      var phoneInput = qs('input[name="phone"]', form);
      var agree = qs('input[name="personal-data-acceptance"]', form);
      var acceptance = qs('.wpcf7-acceptance', form);
      var output = qs('.wpcf7-response-output', form);
      var button = qs('button[type="submit"]', form);

      if (!nameInput || !phoneInput) { return; }

      // скрытое поле-ловушка для ботов
      var trap = doc.createElement('input');
      trap.type = 'text';
      trap.name = 'website';
      trap.tabIndex = -1;
      trap.autocomplete = 'off';
      trap.setAttribute('aria-hidden', 'true');
      trap.style.cssText = 'position:absolute;left:-9999px;opacity:0;height:0;width:0';
      form.appendChild(trap);

      initPhoneMask(phoneInput);
      phoneInput.addEventListener('input', function () { setInvalid(phoneInput, false); });
      nameInput.addEventListener('input', function () { setInvalid(nameInput, false); });
      if (agree && acceptance) {
        agree.addEventListener('change', function () {
          acceptance.classList.toggle('wpcf7-not-valid', !agree.checked);
        });
      }

      function message(text, state) {
        form.classList.remove('sent', 'failed');
        if (state) { form.classList.add(state); }
        if (output) {
          output.textContent = text;
          output.style.display = text ? 'block' : '';
        }
      }

      form.addEventListener('submit', function (e) {
        e.preventDefault();

        var digits = nationalDigits(phoneInput.value);
        var okName = nameInput.value.trim().length >= 2;
        var okPhone = digits.length === 10;
        var okAgree = !agree || agree.checked;

        setInvalid(nameInput, !okName);
        setInvalid(phoneInput, !okPhone);
        if (acceptance) { acceptance.classList.toggle('wpcf7-not-valid', !okAgree); }

        if (!okName || !okPhone || !okAgree) {
          message('Проверьте правильность заполнения полей.', 'failed');
          (!okName ? nameInput : (!okPhone ? phoneInput : agree)).focus();
          return;
        }

        var data = new FormData(form);
        data.set('phone', PREFIX + digits);
        data.set('page', location.href);

        if (button) { button.disabled = true; }
        message('Отправляем…', '');

        fetch(FORM_ENDPOINT, { method: 'POST', body: data })
            .then(function (r) { return r.json(); })
            .then(function (res) {
              if (!res.ok) { throw new Error(); }
              message('Спасибо! Заявка отправлена, мы свяжемся с вами в ближайшее время.', 'sent');
              nameInput.value = '';
              phoneInput.value = '';
            })
            .catch(function () {
              message('Не удалось отправить заявку. Позвоните нам: +38 068 024-00-24', 'failed');
            })
            .then(function () { if (button) { button.disabled = false; } });
      });
    });
  }


  function init() {
    initDropdowns();
    initMenu();
    initFaq();
    initCollapsibleText();
    initModals();
    initHeroSlider();
    initClientsSliders();
    initForms();
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}());