/* Click-to-enlarge image viewer for the My Projects page.
   Any <a data-lightbox href="full-image.jpg" data-caption="Title — Description"> opens in the viewer.
   Without JavaScript the links simply open the full-size image. */
(function () {
  'use strict';
  var links = Array.prototype.slice.call(document.querySelectorAll('a[data-lightbox]'));
  if (!links.length) return;

  var index = 0, lastFocus = null, touchX = 0, touchY = 0;

  var box = document.createElement('div');
  box.className = 'lb';
  box.hidden = true;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Image viewer');
  box.innerHTML =
    '<div class="lb-count" aria-live="polite"></div>' +
    '<button type="button" class="lb-btn lb-close" aria-label="Close image viewer">&times;</button>' +
    '<button type="button" class="lb-btn lb-prev" aria-label="Previous image">&#8249;</button>' +
    '<figure class="lb-fig"><img class="lb-img" alt=""><figcaption class="lb-cap"></figcaption></figure>' +
    '<button type="button" class="lb-btn lb-next" aria-label="Next image">&#8250;</button>';
  document.body.appendChild(box);

  var img = box.querySelector('.lb-img');
  var cap = box.querySelector('.lb-cap');
  var count = box.querySelector('.lb-count');
  var btnClose = box.querySelector('.lb-close');
  var btnPrev = box.querySelector('.lb-prev');
  var btnNext = box.querySelector('.lb-next');
  var fig = box.querySelector('.lb-fig');

  if (links.length < 2) { btnPrev.hidden = true; btnNext.hidden = true; }

  function show(i) {
    index = (i + links.length) % links.length;
    var a = links[index];
    var text = a.getAttribute('data-caption') || '';
    var parts = text.split(' — ');
    img.classList.add('is-loading');
    img.onload = function () { img.classList.remove('is-loading'); };
    img.src = a.getAttribute('href');
    img.alt = a.getAttribute('data-alt') || parts[0] || '';
    cap.innerHTML = '';
    if (parts.length > 1) {
      var s = document.createElement('strong');
      s.textContent = parts[0];
      cap.appendChild(s);
      cap.appendChild(document.createTextNode(parts.slice(1).join(' — ')));
    } else {
      cap.textContent = text;
    }
    count.textContent = (index + 1) + ' / ' + links.length;
    // Preload neighbours so next/previous feels instant
    [index + 1, index - 1].forEach(function (n) {
      var p = new Image();
      p.src = links[(n + links.length) % links.length].getAttribute('href');
    });
  }

  function open(i) {
    lastFocus = document.activeElement;
    show(i);
    box.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    btnClose.focus();
  }

  function close() {
    box.hidden = true;
    img.removeAttribute('src');
    document.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  links.forEach(function (a, i) {
    a.addEventListener('click', function (e) {
      // keep normal behaviour for modified clicks (open in new tab etc.)
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
      e.preventDefault();
      open(i);
    });
  });

  btnClose.addEventListener('click', close);
  btnPrev.addEventListener('click', function () { show(index - 1); });
  btnNext.addEventListener('click', function () { show(index + 1); });
  box.addEventListener('click', function (e) { if (e.target === box || e.target === fig) close(); });

  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') { close(); }
    else if (e.key === 'ArrowRight') { show(index + 1); }
    else if (e.key === 'ArrowLeft') { show(index - 1); }
    else if (e.key === 'Tab') {
      // keep keyboard focus inside the viewer
      var f = [btnClose, btnPrev, btnNext].filter(function (b) { return !b.hidden; });
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // Swipe left/right on touch screens
  box.addEventListener('touchstart', function (e) {
    touchX = e.changedTouches[0].clientX; touchY = e.changedTouches[0].clientY;
  }, { passive: true });
  box.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - touchX;
    var dy = e.changedTouches[0].clientY - touchY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { show(index + (dx < 0 ? 1 : -1)); }
  }, { passive: true });
})();
