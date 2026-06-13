(function () {
  var menuButton = document.querySelector('.menu-toggle');
  var mobileNav = document.querySelector('.mobile-nav');

  if (menuButton && mobileNav) {
    menuButton.addEventListener('click', function () {
      var open = mobileNav.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  var slides = Array.prototype.slice.call(document.querySelectorAll('[data-hero-slide]'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('[data-hero-dot]'));
  var currentSlide = 0;

  function activateSlide(index) {
    if (!slides.length) {
      return;
    }

    currentSlide = (index + slides.length) % slides.length;

    slides.forEach(function (slide, slideIndex) {
      slide.classList.toggle('active', slideIndex === currentSlide);
    });

    dots.forEach(function (dot, dotIndex) {
      dot.classList.toggle('active', dotIndex === currentSlide);
    });
  }

  dots.forEach(function (dot, index) {
    dot.addEventListener('click', function () {
      activateSlide(index);
    });
  });

  if (slides.length > 1) {
    window.setInterval(function () {
      activateSlide(currentSlide + 1);
    }, 5200);
  }

  var filterInputs = Array.prototype.slice.call(document.querySelectorAll('.js-card-filter'));

  function applyFilter(input) {
    var query = input.value.trim().toLowerCase();
    var scope = input.closest('section') || document;
    var cards = Array.prototype.slice.call(scope.querySelectorAll('.movie-card'));

    if (!cards.length) {
      cards = Array.prototype.slice.call(document.querySelectorAll('.movie-card'));
    }

    cards.forEach(function (card) {
      var text = card.textContent.toLowerCase() + ' ' + Array.prototype.slice.call(card.attributes).map(function (attr) {
        return attr.value.toLowerCase();
      }).join(' ');
      card.classList.toggle('is-hidden', query && text.indexOf(query) === -1);
    });
  }

  filterInputs.forEach(function (input) {
    input.addEventListener('input', function () {
      applyFilter(input);
    });
  });

  var params = new URLSearchParams(window.location.search);
  var q = params.get('q');

  if (q && filterInputs.length) {
    filterInputs[0].value = q;
    applyFilter(filterInputs[0]);
  }

  Array.prototype.slice.call(document.querySelectorAll('[data-filter-value]')).forEach(function (button) {
    button.addEventListener('click', function () {
      var targetInput = document.querySelector('.main-search-input') || document.querySelector('.js-card-filter');

      if (targetInput) {
        targetInput.value = button.getAttribute('data-filter-value') || '';
        applyFilter(targetInput);
        targetInput.focus();
      }
    });
  });
})();

function initMoviePlayer(streamUrl) {
  var video = document.querySelector('.movie-player');
  var button = document.querySelector('.play-overlay');
  var started = false;
  var hlsInstance = null;

  if (!video || !streamUrl) {
    return;
  }

  function bindStream() {
    if (started) {
      return;
    }

    started = true;

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = streamUrl;
    } else if (window.Hls && window.Hls.isSupported()) {
      hlsInstance = new Hls({
        enableWorker: true,
        lowLatencyMode: true
      });
      hlsInstance.loadSource(streamUrl);
      hlsInstance.attachMedia(video);
    } else {
      video.src = streamUrl;
    }
  }

  function startPlayback() {
    bindStream();

    if (button) {
      button.classList.add('hidden');
    }

    video.controls = true;

    var playPromise = video.play();

    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(function () {});
    }
  }

  if (button) {
    button.addEventListener('click', startPlayback);
  }

  video.addEventListener('click', function () {
    if (video.paused) {
      startPlayback();
    }
  });

  video.addEventListener('play', function () {
    if (button) {
      button.classList.add('hidden');
    }
  });

  window.addEventListener('beforeunload', function () {
    if (hlsInstance) {
      hlsInstance.destroy();
    }
  });
}
