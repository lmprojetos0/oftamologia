(function () {

    var cabecalho = document.getElementById('cabecalho');
    var botaoMenu = document.getElementById('botao-menu-mobile');
    var navegacao = document.getElementById('navegacao');


    /* ============================
       SOMBRA DO CABEÇALHO AO ROLAR
       ============================ */

    function atualizarCabecalho() {
        cabecalho.classList.toggle('cabecalho--rolado', window.scrollY > 20);
    }

    window.addEventListener('scroll', atualizarCabecalho, { passive: true });
    atualizarCabecalho();


    /* ============================
       MENU MOBILE
       ============================ */

    function fecharMenu() {
        navegacao.classList.remove('menu-aberto');
        botaoMenu.classList.remove('aberto');
        botaoMenu.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    }

    botaoMenu.addEventListener('click', function () {
        var estaAberto = navegacao.classList.toggle('menu-aberto');
        botaoMenu.classList.toggle('aberto', estaAberto);
        botaoMenu.setAttribute('aria-expanded', String(estaAberto));
        document.body.style.overflow = estaAberto ? 'hidden' : '';
    });

    document.querySelectorAll('.link-menu').forEach(function (link) {
        link.addEventListener('click', fecharMenu);
    });

    document.addEventListener('click', function (evento) {
        if (
            navegacao.classList.contains('menu-aberto') &&
            !cabecalho.contains(evento.target)
        ) {
            fecharMenu();
        }
    });

    document.addEventListener('keydown', function (evento) {
        if (evento.key === 'Escape' && navegacao.classList.contains('menu-aberto')) {
            fecharMenu();
            botaoMenu.focus();
        }
    });


    /* ============================
       SCROLL SUAVE
       ============================ */

    document.querySelectorAll('a[href^="#"]').forEach(function (ancora) {
        ancora.addEventListener('click', function (evento) {
            var seletor = this.getAttribute('href');
            var alvo = document.querySelector(seletor);
            if (!alvo) return;
            evento.preventDefault();
            var deslocamento = alvo.getBoundingClientRect().top + window.scrollY - cabecalho.offsetHeight;
            window.scrollTo({ top: deslocamento, behavior: 'smooth' });
        });
    });


    /* ============================
       LINK DE NAVEGAÇÃO ATIVO
       ============================ */

    var secoes = document.querySelectorAll('section[id]');
    var linksMenu = document.querySelectorAll('.link-menu');

    function destacarSecaoAtiva() {
        var posicao = window.scrollY + cabecalho.offsetHeight + 80;
        var secaoAtual = '';

        secoes.forEach(function (secao) {
            if (posicao >= secao.offsetTop) {
                secaoAtual = secao.getAttribute('id');
            }
        });

        linksMenu.forEach(function (link) {
            link.classList.toggle('ativo', link.getAttribute('href') === '#' + secaoAtual);
        });
    }

    window.addEventListener('scroll', destacarSecaoAtiva, { passive: true });
    destacarSecaoAtiva();


    /* ============================
       ANIMAÇÕES DE ENTRADA
       ============================ */

    var elementosAnimados = document.querySelectorAll('.animacao-entrada');

    if ('IntersectionObserver' in window) {
        var observador = new IntersectionObserver(
            function (entradas) {
                entradas.forEach(function (entrada) {
                    if (entrada.isIntersecting) {
                        entrada.target.classList.add('visivel');
                        observador.unobserve(entrada.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: '0px 0px -48px 0px' }
        );

        elementosAnimados.forEach(function (elemento) {
            observador.observe(elemento);
        });
    } else {
        elementosAnimados.forEach(function (elemento) {
            elemento.classList.add('visivel');
        });
    }


    /* ============================
       FORMULÁRIO DE CONTATO
       ============================ */

    var formulario = document.getElementById('formulario-contato');
    if (!formulario) return;

    var campoNome = document.getElementById('campo-nome');
    var campoEmail = document.getElementById('campo-email');
    var campoMensagem = document.getElementById('campo-mensagem');
    var erroNome = document.getElementById('erro-nome');
    var erroEmail = document.getElementById('erro-email');
    var erroMensagem = document.getElementById('erro-mensagem');
    var avisoFormulario = document.getElementById('aviso-formulario');
    var botaoEnviar = document.getElementById('botao-enviar');
    var textoBotao = botaoEnviar.querySelector('span');


    function marcarInvalido(campo, elementoErro, mensagem) {
        campo.classList.add('invalido');
        elementoErro.textContent = mensagem;
        return false;
    }

    function marcarValido(campo, elementoErro) {
        campo.classList.remove('invalido');
        elementoErro.textContent = '';
        return true;
    }

    function validarNome() {
        var valor = campoNome.value.trim();
        if (!valor) return marcarInvalido(campoNome, erroNome, 'Por favor, informe seu nome.');
        if (valor.length < 2) return marcarInvalido(campoNome, erroNome, 'Nome muito curto.');
        return marcarValido(campoNome, erroNome);
    }

    function validarEmail() {
        var valor = campoEmail.value.trim();
        if (!valor) return marcarInvalido(campoEmail, erroEmail, 'Por favor, informe seu e-mail.');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) {
            return marcarInvalido(campoEmail, erroEmail, 'Digite um e-mail válido.');
        }
        return marcarValido(campoEmail, erroEmail);
    }

    function validarMensagem() {
        var valor = campoMensagem.value.trim();
        if (!valor) return marcarInvalido(campoMensagem, erroMensagem, 'Por favor, escreva sua mensagem.');
        if (valor.length < 10) return marcarInvalido(campoMensagem, erroMensagem, 'Mensagem muito curta.');
        return marcarValido(campoMensagem, erroMensagem);
    }

    campoNome.addEventListener('blur', validarNome);
    campoEmail.addEventListener('blur', validarEmail);
    campoMensagem.addEventListener('blur', validarMensagem);

    [
        [campoNome, validarNome],
        [campoEmail, validarEmail],
        [campoMensagem, validarMensagem]
    ].forEach(function (par) {
        par[0].addEventListener('input', function () {
            if (par[0].classList.contains('invalido')) par[1]();
        });
    });

    formulario.addEventListener('submit', function (evento) {
        evento.preventDefault();

        var nomeValido = validarNome();
        var emailValido = validarEmail();
        var mensagemValida = validarMensagem();

        if (!nomeValido || !emailValido || !mensagemValida) {
            var primeiroCampoInvalido = formulario.querySelector('.invalido');
            if (primeiroCampoInvalido) primeiroCampoInvalido.focus();
            return;
        }

        botaoEnviar.disabled = true;
        textoBotao.textContent = 'Enviando...';
        avisoFormulario.className = 'formulario-aviso';

        var dados = new FormData(formulario);

        fetch('https://formsubmit.co/ajax/contato@oftalmologiamendes.com.br', {
            method: 'POST',
            body: dados,
            headers: { Accept: 'application/json' }
        })
            .then(function (resposta) {
                if (!resposta.ok) throw new Error('falha');
                return resposta.json();
            })
            .then(function () {
                avisoFormulario.textContent =
                    'Mensagem enviada com sucesso! Entraremos em contato em breve.';
                avisoFormulario.className = 'formulario-aviso sucesso';
                formulario.reset();
                [campoNome, campoEmail, campoMensagem].forEach(function (campo) {
                    campo.classList.remove('invalido');
                });
                [erroNome, erroEmail, erroMensagem].forEach(function (erro) {
                    erro.textContent = '';
                });
            })
            .catch(function () {
                avisoFormulario.textContent =
                    'Não foi possível enviar a mensagem. Tente novamente ou ligue para nós.';
                avisoFormulario.className = 'formulario-aviso erro';
            })
            .finally(function () {
                botaoEnviar.disabled = false;
                textoBotao.textContent = 'Enviar Mensagem';
            });
    });

}());
