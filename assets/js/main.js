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
      qsa(':scope > .sub-menu > li.dropit-open, :scope > ul > li.dropit-open', item.parentNode.parentNode).forEach(function (other) {
        if (other !== item) {
          closeBranch(other);
        }
      });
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
          e.preventDefault();
          if (item.classList.contains('dropit-open')) {
            closeBranch(item);
          } else {
            openItem(item);
          }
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
      container.className = 'fancybox-container fancybox-is-open fancybox-show-toolbar';
      container.setAttribute('role', 'dialog');
      container.setAttribute('aria-modal', 'true');
      container.innerHTML =
          '<div class="fancybox-bg"></div>' +
          '<div class="fancybox-inner">' +
          '<div class="fancybox-toolbar">' +
          '<button type="button" class="fancybox-button fancybox-button--close" title="Закрыть">' +
          '<svg viewBox="0 0 40 40"><path d="M10,10 L30,30 M30,10 L10,30" stroke="currentColor" stroke-width="3" fill="none"/></svg>' +
          '</button>' +
          '</div>' +
          '<div class="fancybox-stage">' +
          '<div class="fancybox-slide fancybox-slide--html fancybox-slide--current">' +
          '<div class="fancybox-content"></div>' +
          '</div>' +
          '</div>' +
          '</div>';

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
        if (e.target.closest('.fancybox-button--close') ||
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
        var id = trigger.getAttribute('data-modal');
        if (id) {
          open(id);
        }
      });
    });

    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        close();
      }
    });

    window.closeModal = close;
  }


  /* ---------- Sliders ---------- */

  function Slider(container, options) {
    var wrapper = qs('.swiper-wrapper', container);
    var slides = qsa('.swiper-slide', wrapper);
    var self = this;

    this.container = container;
    this.wrapper = wrapper;
    this.slides = slides;
    this.index = 0;
    this.options = options || {};
    this.listeners = [];
    this.timer = null;

    container.classList.add('swiper-container-initialized', 'swiper-container-horizontal');
    wrapper.style.transitionDuration = '300ms';

    this.resize = function () {
      var perView = typeof self.options.perView === 'function' ? self.options.perView() : (self.options.perView || 1);
      self.perView = perView;
      var width = container.clientWidth;
      var slideWidth = width / perView;
      slides.forEach(function (slide) {
        slide.style.width = slideWidth + 'px';
      });
      self.slideWidth = slideWidth;
      self.maxIndex = Math.max(0, slides.length - Math.floor(perView));
      if (self.index > self.maxIndex) {
        self.index = self.maxIndex;
      }
      self.update(true);
    };

    window.addEventListener('resize', this.resize);
    this.resize();
    this.enableDrag();
  }

  Slider.prototype.update = function (silent) {
    var x = -this.index * this.slideWidth;
    this.wrapper.style.transitionDuration = silent ? '0ms' : '300ms';
    this.wrapper.style.transform = 'translate3d(' + x + 'px, 0, 0)';
    var active = this.options.activeIndex !== undefined ? this.options.activeIndex() : this.index;
    this.slides.forEach(function (slide, i) {
      slide.classList.toggle('swiper-slide-active', i === active);
    });
    if (this.options.onChange) {
      this.options.onChange(this.index, this);
    }
  };

  Slider.prototype.slideTo = function (index, silent) {
    this.index = Math.max(0, Math.min(this.maxIndex, index));
    this.update(silent);
  };

  Slider.prototype.next = function () {
    if (this.options.loop && this.index >= this.maxIndex) {
      this.slideTo(0);
    } else {
      this.slideTo(this.index + 1);
    }
  };

  Slider.prototype.prev = function () {
    this.slideTo(this.index - 1);
  };

  Slider.prototype.enableDrag = function () {
    var self = this;
    var startX = 0;
    var startY = 0;
    var dragging = false;
    var moved = false;

    this.container.addEventListener('touchstart', function (e) {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      dragging = true;
      moved = false;
    }, {passive: true});

    this.container.addEventListener('touchmove', function (e) {
      if (!dragging) {
        return;
      }
      var dx = e.touches[0].clientX - startX;
      var dy = e.touches[0].clientY - startY;
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 10) {
        moved = true;
      }
    }, {passive: true});

    this.container.addEventListener('touchend', function (e) {
      if (!dragging) {
        return;
      }
      dragging = false;
      var dx = e.changedTouches[0].clientX - startX;
      if (moved && Math.abs(dx) > 40) {
        if (dx < 0) {
          self.next();
        } else {
          self.prev();
        }
      }
    });
  };

  function initHeroSlider() {
    var container = qs('#subtitle-slider');
    if (!container) {
      return;
    }
    var pagination = qs('.swiper-pagination', container);
    var bullets = [];

    var slider = new Slider(container, {
      perView: 1,
      loop: true,
      onChange: function (index) {
        bullets.forEach(function (bullet, i) {
          bullet.classList.toggle('swiper-pagination-bullet-active', i === index);
        });
      }
    });

    if (pagination) {
      pagination.classList.add('swiper-pagination-clickable', 'swiper-pagination-bullets');
      slider.slides.forEach(function (slide, i) {
        var bullet = doc.createElement('span');
        bullet.className = 'swiper-pagination-bullet';
        bullet.addEventListener('click', function () {
          slider.slideTo(i);
          restart();
        });
        pagination.appendChild(bullet);
        bullets.push(bullet);
      });
      slider.update(true);
    }

    function restart() {
      clearInterval(slider.timer);
      slider.timer = setInterval(function () {
        slider.next();
      }, 4000);
    }

    restart();
  }

  function initClientsSliders() {
    var logosBox = qs('#clients-logo-list');
    var listBox = qs('#clients-list');
    if (!logosBox || !listBox) {
      return;
    }

    var list;
    var logos;

    logos = new Slider(logosBox, {
      perView: function () {
        var w = window.innerWidth;
        if (w < 576) {
          return 2.5;
        }
        if (w < 992) {
          return 4;
        }
        return 6;
      },
      activeIndex: function () {
        return list ? list.index : 0;
      }
    });

    list = new Slider(listBox, {
      perView: 1,
      onChange: function (index, self) {
        logos.slides.forEach(function (slide, i) {
          slide.classList.toggle('swiper-slide-thumb-active', i === index);
        });
        qsa('.swiper-clients-button-prev', listBox).forEach(function (button) {
          button.classList.toggle('swiper-button-disabled', index === 0);
        });
        qsa('.swiper-clients-button-next', listBox).forEach(function (button) {
          button.classList.toggle('swiper-button-disabled', index === self.maxIndex);
        });
        if (logos.maxIndex > 0) {
          var offset = Math.max(0, Math.min(logos.maxIndex, index - Math.floor(logos.perView / 2)));
          logos.slideTo(offset);
        }
      }
    });

    logos.slides.forEach(function (slide, i) {
      slide.addEventListener('click', function () {
        list.slideTo(i);
      });
    });

    listBox.addEventListener('click', function (e) {
      if (e.target.closest('.swiper-clients-button-next')) {
        list.next();
      } else if (e.target.closest('.swiper-clients-button-prev')) {
        list.prev();
      }
    });

    list.update(true);
  }


  /* ---------- Phone mask +7 and forms ---------- */

  var PHONE_MIN_POS = 4;

  function nationalDigits(raw) {
    var digits = raw.replace(/\D/g, '');
    var stripped = false;
    if (digits.charAt(0) === '7' || digits.charAt(0) === '8') {
      digits = digits.slice(1);
      stripped = true;
    }
    return {digits: digits.slice(0, 10), stripped: stripped};
  }

  function formatPhone(d) {
    var out = '+7';
    if (d.length > 0) {
      out += ' (' + d.slice(0, 3);
    }
    if (d.length >= 3) {
      out += ')';
    }
    if (d.length > 3) {
      out += ' ' + d.slice(3, 6);
    }
    if (d.length > 6) {
      out += '-' + d.slice(6, 8);
    }
    if (d.length > 8) {
      out += '-' + d.slice(8, 10);
    }
    return out;
  }

  function caretFor(value, digitsBefore) {
    if (digitsBefore <= 0) {
      return Math.min(value.length, PHONE_MIN_POS);
    }
    var seen = 0;
    for (var i = 0; i < value.length; i++) {
      if (i >= 2 && /\d/.test(value.charAt(i))) {
        seen++;
        if (seen === digitsBefore) {
          return i + 1;
        }
      }
    }
    return value.length;
  }

  function initPhoneMask(input) {
    input.setAttribute('inputmode', 'tel');
    input.setAttribute('autocomplete', 'tel');
    input.setAttribute('maxlength', '18');
    input.setAttribute('placeholder', '+7 (___) ___-__-__');

    function apply() {
      var raw = input.value;
      var pos = input.selectionStart === null ? raw.length : input.selectionStart;
      var before = nationalDigits(raw.slice(0, pos));
      var all = nationalDigits(raw);
      var digitsBefore = Math.min(before.digits.length, all.digits.length);
      if (all.digits.length === 0 && raw.replace(/\D/g, '') === '') {
        input.value = '';
        return;
      }
      var formatted = formatPhone(all.digits);
      input.value = formatted;
      var caret = caretFor(formatted, digitsBefore);
      if (doc.activeElement === input) {
        input.setSelectionRange(caret, caret);
      }
    }

    input.addEventListener('input', apply);

    input.addEventListener('focus', function () {
      if (input.value === '') {
        input.value = '+7 (';
        setTimeout(function () {
          input.setSelectionRange(input.value.length, input.value.length);
        }, 0);
      }
    });

    input.addEventListener('blur', function () {
      if (nationalDigits(input.value).digits.length === 0) {
        input.value = '';
      }
    });

    input.addEventListener('keydown', function (e) {
      if (e.key !== 'Backspace' || input.selectionStart !== input.selectionEnd) {
        return;
      }
      var pos = input.selectionStart;
      var start = pos;
      while (pos > PHONE_MIN_POS && !/\d/.test(input.value.charAt(pos - 1))) {
        pos--;
      }
      if (pos <= PHONE_MIN_POS) {
        if (nationalDigits(input.value).digits.length === 0) {
          return;
        }
        e.preventDefault();
        input.setSelectionRange(PHONE_MIN_POS, PHONE_MIN_POS);
        return;
      }
      if (pos !== start) {
        input.setSelectionRange(pos, pos);
      }
    });

    input.addEventListener('paste', function (e) {
      var text = (e.clipboardData || window.clipboardData).getData('text');
      if (!text) {
        return;
      }
      e.preventDefault();
      var d = nationalDigits(text).digits;
      input.value = formatPhone(d);
      input.dispatchEvent(new Event('input', {bubbles: true}));
    });
  }

  function setInvalid(field, invalid) {
    field.classList.toggle('wpcf7-not-valid', invalid);
  }

  function initForms() {
    var endpoint = '';

    qsa('form').forEach(function (form) {
      var nameInput = qs('input[name="username"]', form);
      var phoneInput = qs('input[name="phone"]', form);
      var agree = qs('input[name="personal-data-acceptance"]', form);
      var acceptance = qs('.wpcf7-acceptance', form);
      var output = qs('.wpcf7-response-output', form);

      if (phoneInput) {
        initPhoneMask(phoneInput);
        phoneInput.addEventListener('input', function () {
          setInvalid(phoneInput, false);
        });
      }
      if (nameInput) {
        nameInput.addEventListener('input', function () {
          setInvalid(nameInput, false);
        });
      }
      if (agree && acceptance) {
        agree.addEventListener('change', function () {
          acceptance.classList.toggle('wpcf7-not-valid', !agree.checked);
        });
      }

      function message(text, state) {
        form.classList.remove('sent', 'failed');
        if (state) {
          form.classList.add(state);
        }
        if (output) {
          output.textContent = text;
          output.style.display = text ? 'block' : '';
        }
      }

      form.addEventListener('submit', function (e) {
        e.preventDefault();

        var okName = !nameInput || nameInput.value.trim().length >= 2;
        var okPhone = !phoneInput || nationalDigits(phoneInput.value).digits.length === 10;
        var okAgree = !agree || agree.checked;

        if (nameInput) {
          setInvalid(nameInput, !okName);
        }
        if (phoneInput) {
          setInvalid(phoneInput, !okPhone);
        }
        if (acceptance) {
          acceptance.classList.toggle('wpcf7-not-valid', !okAgree);
        }

        if (!okName || !okPhone || !okAgree) {
          message('Проверьте правильность заполнения полей.', 'failed');
          var firstBad = !okName ? nameInput : (!okPhone ? phoneInput : agree);
          if (firstBad) {
            firstBad.focus();
          }
          return;
        }

        var data = new FormData(form);
        var phone = '+7' + nationalDigits(phoneInput ? phoneInput.value : '').digits;
        data.set('phone', phone);

        var request = endpoint
            ? fetch(endpoint, {method: 'POST', body: data})
            : Promise.resolve();

        request.then(function () {
          message('Спасибо! Заявка отправлена, мы свяжемся с вами в ближайшее время.', 'sent');
          if (nameInput) {
            nameInput.value = '';
          }
          if (phoneInput) {
            phoneInput.value = '';
          }
        }).catch(function () {
          message('Не удалось отправить заявку. Попробуйте ещё раз.', 'failed');
        });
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
