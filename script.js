(function () {
  'use strict';

  var doc = document;
  var header = doc.getElementById('site-header');
  var toggle = doc.querySelector('.nav-toggle');
  var nav = doc.getElementById('primary-nav');
  var body = doc.body;

  /* Header state */
  function setScrolled() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  }
  setScrolled();
  window.addEventListener('scroll', setScrolled, { passive: true });

  /* Mobile menu */
  function setMenu(open) {
    if (!header || !toggle) return;
    header.classList.toggle('nav-open', open);
    body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  if (toggle && header) {
    toggle.addEventListener('click', function () {
      setMenu(!header.classList.contains('nav-open'));
    });

    if (nav) {
      nav.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
          setMenu(false);
        });
      });
    }

    doc.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && header.classList.contains('nav-open')) {
        setMenu(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 960 && header.classList.contains('nav-open')) {
        setMenu(false);
      }
    });
  }

  /* Scroll reveal */
  var revealItems = Array.prototype.slice.call(doc.querySelectorAll('[data-reveal]'));
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if ('IntersectionObserver' in window && !reduceMotion) {
    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.08 });

    revealItems.forEach(function (item) {
      observer.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add('is-visible');
    });
  }

  /* Quote form: build a message and open WhatsApp */
  var form = doc.getElementById('quote-form');
  if (!form) return;

  var nameInput = doc.getElementById('quote-name');
  var phoneInput = doc.getElementById('quote-phone');
  var serviceInput = doc.getElementById('quote-service');
  var detailsInput = doc.getElementById('quote-details');
  var errorBox = doc.getElementById('quote-error');
  var statusBox = doc.getElementById('quote-status');
  var whatsappNumber = '971506572046';

  function clearError() {
    if (errorBox) {
      errorBox.hidden = true;
      errorBox.textContent = '';
    }
    [nameInput, serviceInput].forEach(function (field) {
      field.classList.remove('is-invalid');
      field.removeAttribute('aria-invalid');
    });
  }

  function showError(message, field) {
    clearError();
    if (errorBox) {
      errorBox.textContent = message;
      errorBox.hidden = false;
    }
    if (field) {
      field.classList.add('is-invalid');
      field.setAttribute('aria-invalid', 'true');
      field.focus();
    }
  }

  function clearStatus() {
    if (statusBox) {
      statusBox.hidden = true;
      statusBox.textContent = '';
    }
  }

  [nameInput, phoneInput, serviceInput, detailsInput].forEach(function (field) {
    field.addEventListener('input', function () {
      if (field === nameInput || field === serviceInput) {
        field.classList.remove('is-invalid');
        field.removeAttribute('aria-invalid');
      }
      clearError();
      clearStatus();
    });
    field.addEventListener('change', function () {
      if (field === serviceInput) {
        field.classList.remove('is-invalid');
        field.removeAttribute('aria-invalid');
      }
      clearError();
      clearStatus();
    });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    clearError();
    clearStatus();

    var name = nameInput.value.trim().replace(/\s+/g, ' ');
    var phone = phoneInput.value.trim();
    var service = serviceInput.value;
    var details = detailsInput.value.trim();

    if (!name) {
      showError('Please add your name so we know who to reply to.', nameInput);
      return;
    }
    if (!service) {
      showError('Please choose the service you need.', serviceInput);
      return;
    }

    var lines = [
      'Hello Seyaj Al Amal LLC, I would like a quote.',
      '',
      'Name: ' + name,
      'Phone: ' + (phone || 'Not provided'),
      'Service: ' + service,
      'Details: ' + (details || 'Not provided')
    ];
    var url = 'https://wa.me/' + whatsappNumber + '?text=' + encodeURIComponent(lines.join('\n'));

    var opened = window.open(url, '_blank');
    if (opened) {
      try { opened.opener = null; } catch (err) { /* ignore */ }
    }

    if (statusBox) {
      statusBox.textContent = opened
        ? 'WhatsApp opened in a new tab. Press send there to deliver your request.'
        : 'Opening WhatsApp with your message ready to send.';
      statusBox.hidden = false;
    }

    if (!opened) {
      window.location.href = url;
    }
  });
})();
