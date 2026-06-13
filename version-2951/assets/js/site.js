(function () {
    function ready(fn) {
        if (document.readyState !== 'loading') {
            fn();
        } else {
            document.addEventListener('DOMContentLoaded', fn);
        }
    }

    ready(function () {
        var toggle = document.querySelector('[data-nav-toggle]');
        var menu = document.querySelector('[data-mobile-menu]');
        if (toggle && menu) {
            toggle.addEventListener('click', function () {
                menu.classList.toggle('is-open');
            });
        }

        var hero = document.querySelector('[data-hero]');
        if (hero) {
            var slides = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-slide]'));
            var dots = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-dot]'));
            var prev = hero.querySelector('[data-hero-prev]');
            var next = hero.querySelector('[data-hero-next]');
            var index = 0;
            var timer = null;

            function show(nextIndex) {
                if (!slides.length) {
                    return;
                }
                index = (nextIndex + slides.length) % slides.length;
                slides.forEach(function (slide, i) {
                    slide.classList.toggle('is-active', i === index);
                });
                dots.forEach(function (dot, i) {
                    dot.classList.toggle('is-active', i === index);
                });
            }

            function restart() {
                window.clearInterval(timer);
                timer = window.setInterval(function () {
                    show(index + 1);
                }, 5000);
            }

            dots.forEach(function (dot) {
                dot.addEventListener('click', function () {
                    show(parseInt(dot.getAttribute('data-hero-dot'), 10) || 0);
                    restart();
                });
            });

            if (prev) {
                prev.addEventListener('click', function () {
                    show(index - 1);
                    restart();
                });
            }

            if (next) {
                next.addEventListener('click', function () {
                    show(index + 1);
                    restart();
                });
            }

            restart();
        }

        var filterArea = document.querySelector('[data-filter-area]');
        if (filterArea) {
            var searchInput = filterArea.querySelector('[data-search-input]');
            var filters = Array.prototype.slice.call(filterArea.querySelectorAll('[data-filter]'));
            var cards = Array.prototype.slice.call(document.querySelectorAll('[data-movie-card]'));
            var emptyState = document.querySelector('[data-empty-state]');
            var params = new URLSearchParams(window.location.search);
            var initialQuery = params.get('q');

            if (searchInput && initialQuery) {
                searchInput.value = initialQuery;
            }

            function matchText(card, query) {
                if (!query) {
                    return true;
                }
                return card.textContent.toLowerCase().indexOf(query) !== -1;
            }

            function matchFilter(card, filter) {
                var key = filter.getAttribute('data-filter');
                var value = filter.value;
                if (!value) {
                    return true;
                }
                var data = (card.getAttribute('data-' + key) || '').toLowerCase();
                return data.indexOf(value.toLowerCase()) !== -1;
            }

            function applyFilters() {
                var query = searchInput ? searchInput.value.trim().toLowerCase() : '';
                var visible = 0;
                cards.forEach(function (card) {
                    var ok = matchText(card, query) && filters.every(function (filter) {
                        return matchFilter(card, filter);
                    });
                    card.classList.toggle('is-hidden', !ok);
                    if (ok) {
                        visible += 1;
                    }
                });
                if (emptyState) {
                    emptyState.classList.toggle('is-visible', visible === 0);
                }
            }

            if (searchInput) {
                searchInput.addEventListener('input', applyFilters);
            }
            filters.forEach(function (filter) {
                filter.addEventListener('change', applyFilters);
            });
            applyFilters();
        }

        function prepareVideo(video, src) {
            if (!video || !src || video.getAttribute('data-ready') === '1') {
                return;
            }
            if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = src;
            } else if (window.Hls && window.Hls.isSupported()) {
                var hls = new window.Hls({
                    maxBufferLength: 30
                });
                hls.loadSource(src);
                hls.attachMedia(video);
            } else {
                video.src = src;
            }
            video.setAttribute('data-ready', '1');
        }

        document.querySelectorAll('[data-player-shell]').forEach(function (shell) {
            var video = shell.querySelector('video[data-hls]');
            var button = shell.querySelector('[data-player-start]');
            var src = video ? video.getAttribute('data-hls') : '';

            function start() {
                prepareVideo(video, src);
                shell.classList.add('is-playing');
                if (video) {
                    var promise = video.play();
                    if (promise && promise.catch) {
                        promise.catch(function () {});
                    }
                }
            }

            if (button) {
                button.addEventListener('click', start);
            }
            if (video) {
                video.addEventListener('click', function () {
                    prepareVideo(video, src);
                }, { once: true });
                video.addEventListener('play', function () {
                    shell.classList.add('is-playing');
                });
            }
        });
    });
})();
