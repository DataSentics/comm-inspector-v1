/* Self-check card animation (homepage #self-check). Plays once, then holds.
   The HTML is already the final state ("3 of 5", full bars, "Look here first").
   With reduced motion, no IntersectionObserver or no JS, nothing is armed and the
   static card shows. Animates transform/opacity only (steps fade colour). The
   card is aria-hidden, so the number change is never announced. */
(function () {
  var card = document.querySelector('.sc-card');
  if (!card) return;
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var band = document.getElementById('self-check');
  var num = card.querySelector('.sc-card__of b');
  var revealedAt = 0;
  var played = false;

  // Record when the band's fade-in starts, so the card never plays on top of it.
  var rmo = null;
  if (band && !band.classList.contains('is-in')) {
    rmo = new MutationObserver(function () {
      if (band.classList.contains('is-in')) { revealedAt = Date.now(); rmo.disconnect(); }
    });
    rmo.observe(band, { attributes: true, attributeFilter: ['class'] });
  }

  card.classList.add('is-armed');
  if (num) num.textContent = '1';

  function play() {
    if (played) return;
    played = true;
    card.classList.add('is-playing');
    if (num) {
      setTimeout(function () { num.textContent = '2'; }, 600);
      setTimeout(function () { num.textContent = '3'; }, 1200);
    }
  }

  function startAfterReveal() {
    var revealed = !band || band.classList.contains('is-in');
    if (revealed) {
      var wait = Math.max(0, revealedAt + 250 - Date.now());
      setTimeout(play, wait);
      return;
    }
    // Wait for the band's fade-in to start, then 250 ms. Fallback if it never does.
    var mo = new MutationObserver(function () {
      if (band.classList.contains('is-in')) {
        mo.disconnect();
        revealedAt = Date.now();
        setTimeout(play, 250);
      }
    });
    mo.observe(band, { attributes: true, attributeFilter: ['class'] });
    setTimeout(function () { mo.disconnect(); play(); }, 2500);
  }

  var io = new IntersectionObserver(function (entries) {
    for (var i = 0; i < entries.length; i++) {
      if (entries[i].isIntersecting) {
        io.disconnect();
        startAfterReveal();
        return;
      }
    }
  }, { threshold: 0.5 });
  io.observe(card);
})();
