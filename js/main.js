(function () {
  // Header shrinks on scroll
  var header = document.querySelector('.site-header');
  function onScroll() { header.classList.toggle('compact', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  var menuBtn = document.querySelector('.menu-btn');
  var nav = document.querySelector('.nav');
  menuBtn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  });

  // Reveal sections once
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
    // Mobile bottom bar after the first screen
    var bar = document.querySelector('.mbar');
    var hero = document.querySelector('.hero');
    new IntersectionObserver(function (en) { bar.classList.toggle('show', !en[0].isIntersecting); }).observe(hero);
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Form
  var form = document.getElementById('quote-form');
  var box = document.querySelector('.form-box');
  var params = new URLSearchParams(location.search);
  if (params.get('sent') === '1') {
    box.innerHTML = '<div class="sent"><h3>Thank you!</h3><p>Your request has been sent. Tama will get back to you soon.</p></div>';
    return;
  }
  form.querySelector('[name="_next"]').value = location.origin + location.pathname + '?sent=1#contact';

  var picker = document.getElementById('photos');
  var slots = form.querySelector('.slots');
  var thumbs = form.querySelector('.thumbs');
  var errorEl = form.querySelector('.form-error');
  var MAX_FILES = 5, MAX_TOTAL = 9.5 * 1024 * 1024;
  var canAssign = (function () { try { return !!new DataTransfer(); } catch (e) { return false; } })();
  if (!canAssign) return; // old browsers: the picker keeps name="attachment" and sends one file

  picker.removeAttribute('name');
  var processed = [];

  function shrink(file) {
    return new Promise(function (resolve) {
      if (!/^image\//.test(file.type) || file.size < 600 * 1024) { resolve(file); return; }
      var img = new Image();
      var url = URL.createObjectURL(file);
      img.onload = function () {
        var scale = Math.min(1, 1600 / Math.max(img.width, img.height));
        var c = document.createElement('canvas');
        c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(function (blob) {
          if (!blob) { resolve(file); return; }
          resolve(new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }));
        }, 'image/jpeg', 0.8);
      };
      img.onerror = function () { URL.revokeObjectURL(url); resolve(file); };
      img.src = url;
    });
  }

  picker.addEventListener('change', function () {
    errorEl.textContent = '';
    var files = Array.prototype.slice.call(picker.files, 0, MAX_FILES);
    if (picker.files.length > MAX_FILES) errorEl.textContent = 'Only the first ' + MAX_FILES + ' photos will be attached.';
    Promise.all(files.map(shrink)).then(function (out) {
      processed = out;
      slots.innerHTML = ''; thumbs.innerHTML = '';
      var total = 0;
      out.forEach(function (f, i) {
        total += f.size;
        var input = document.createElement('input');
        input.type = 'file'; input.name = i === 0 ? 'attachment' : 'attachment' + (i + 1); input.hidden = true;
        var dt = new DataTransfer(); dt.items.add(f); input.files = dt.files;
        slots.appendChild(input);
        if (/^image\//.test(f.type)) {
          var t = document.createElement('img'); t.alt = ''; t.src = URL.createObjectURL(f); thumbs.appendChild(t);
        }
      });
      if (total > MAX_TOTAL) errorEl.textContent = 'Photos are too large in total (max 10 MB). Please choose fewer photos.';
    });
  });

  form.addEventListener('submit', function (e) {
    var total = processed.reduce(function (s, f) { return s + f.size; }, 0);
    if (total > MAX_TOTAL) { e.preventDefault(); errorEl.textContent = 'Photos are too large in total (max 10 MB). Please choose fewer photos.'; }
  });
})();
