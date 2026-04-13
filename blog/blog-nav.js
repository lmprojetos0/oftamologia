(function () {
    'use strict';

    var btn = document.getElementById('blog-btn-menu');
    var nav = document.getElementById('blog-navegacao');

    if (!btn || !nav) return;

    function abrirMenu() {
        nav.classList.add('menu-aberto');
        btn.setAttribute('aria-expanded', 'true');
        btn.classList.add('aberto');
    }

    function fecharMenu() {
        nav.classList.remove('menu-aberto');
        btn.setAttribute('aria-expanded', 'false');
        btn.classList.remove('aberto');
    }

    btn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (nav.classList.contains('menu-aberto')) {
            fecharMenu();
        } else {
            abrirMenu();
        }
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') fecharMenu();
    });

    document.addEventListener('click', function (e) {
        if (!nav.contains(e.target) && e.target !== btn && !btn.contains(e.target)) {
            fecharMenu();
        }
    });

    /* Fecha o menu ao clicar em qualquer link dentro dele */
    nav.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', fecharMenu);
    });
}());
