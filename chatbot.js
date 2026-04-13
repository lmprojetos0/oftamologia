(function () {

    var container = document.getElementById('chatbotContainer');
    var botaoAbrir = document.getElementById('chatbotBotaoAbrir');
    var janela = document.getElementById('chatbotJanela');
    var areaMensagens = document.getElementById('chatbotMensagens');
    var areaRespostasRapidas = document.getElementById('chatbotRespostasRapidas');

    var estaAberto = false;
    var conversaIniciada = false;

    var respostas = {
        saudacao: {
            texto: 'Olá! Sou o assistente virtual da clínica. Como posso ajudar você hoje?',
            opcoes: ['Horários de atendimento', 'Localização e endereço', 'Especialidades', 'Convênios aceitos', 'Quero agendar uma consulta', 'Falar com a equipe']
        },
        horarios: {
            texto: 'Nosso horário de atendimento é:\n\n📅 Segunda a Sexta: 8h às 18h\n📅 Sábado: 8h às 13h\n\nPara agendar sua consulta, é rápido e fácil!',
            opcoes: ['Quero agendar uma consulta', 'Outras dúvidas', 'Falar com a equipe']
        },
        endereco: {
            texto: 'Estamos localizados em:\n\n📍 [Rua e número], [Sala/Andar]\n[Bairro] — Uberaba, MG\n\nEstamos à disposição para atendê-lo(a)!',

            opcoes: ['Como chegar', 'Horários de atendimento', 'Quero agendar uma consulta']
        },
        comochegar: {
            texto: 'A clínica fica a 5 minutos a pé da estação Trianon-MASP (Linha 2 – Verde) e da estação Brigadeiro (Linha 2 – Verde).\n\nHá estacionamentos conveniados na região.',
            opcoes: ['Quero agendar uma consulta', 'Horários de atendimento', 'Outras dúvidas']
        },
        especialidades: {
            texto: 'Atendemos as seguintes especialidades:\n\n👁 Exame de vista completo\n👁 Glaucoma\n👁 Catarata\n👁 Lentes de contato\n👁 Cirurgia a laser (LASIK)\n👁 Oftalmologia pediátrica\n👁 Olho seco\n\nGostaria de saber mais sobre alguma?',
            opcoes: ['O que é glaucoma?', 'O que é catarata?', 'Cirurgia a laser', 'Quero agendar uma consulta']
        },
        glaucoma: {
            texto: 'O glaucoma é uma doença que danifica o nervo óptico, geralmente causada pela pressão elevada dentro do olho. Ela progride de forma silenciosa — por isso o diagnóstico precoce é fundamental.\n\nCom acompanhamento regular, é totalmente controlável!',
            opcoes: ['Quero agendar uma consulta', 'O que é catarata?', 'Outras dúvidas']
        },
        catarata: {
            texto: 'A catarata ocorre quando o cristalino (a lente natural do olho) fica turvo, deixando a visão embaçada. É muito comum com o envelhecimento.\n\nO tratamento é cirúrgico, rápido e seguro — a cirurgia dura em torno de 20 minutos e a recuperação é rápida!',
            opcoes: ['Quero agendar uma consulta', 'O que é glaucoma?', 'Outras dúvidas']
        },
        laser: {
            texto: 'A cirurgia a laser (LASIK) pode eliminar a dependência de óculos ou lentes de contato. O procedimento dura cerca de 15 minutos e a maioria dos pacientes enxerga com clareza já no dia seguinte.\n\nPrecisamos fazer uma avaliação prévia para verificar se você é bom candidato!',
            opcoes: ['Quero agendar uma avaliação', 'Convênios aceitos', 'Outras dúvidas']
        },
        convenios: {
            texto: 'Atendemos os principais convênios:\n\n✅ Unimed\n✅ Amil\n✅ SulAmérica\n✅ Bradesco Saúde\n✅ Porto Seguro Saúde\n✅ Hapvida\n✅ NotreDame Intermédica\n✅ Particular (sem convênio)\n\nSe seu convênio não estiver na lista, entre em contato — podemos verificar!',
            opcoes: ['Quero agendar uma consulta', 'Falar com a equipe', 'Outras dúvidas']
        },
        agendar: {
            texto: 'Ótimo! Para agendar sua consulta, você pode:\n\n1️⃣ Usar nosso formulário online (rápido e fácil)\n2️⃣ Ligar para (11) 3456-7890\n3️⃣ Enviar mensagem pelo WhatsApp\n\nQual prefere?',
            opcoes: ['Ir para o agendamento online', 'Ligar agora', 'Abrir WhatsApp']
        },
        equipe: {
            texto: 'Claro! Nossa equipe está pronta para atendê-lo.\n\n📞 (11) 3456-7890\n💬 WhatsApp disponível abaixo\n📧 contato@oftalmologiamendes.com.br\n\n',
            opcoes: ['Abrir WhatsApp', 'Outras dúvidas']
        },
        outras: {
            texto: 'Que mais posso ajudar? Escolha uma das opções ou entre em contato com nossa equipe.',
            opcoes: ['Horários de atendimento', 'Localização e endereço', 'Especialidades', 'Convênios aceitos', 'Quero agendar uma consulta', 'Falar com a equipe']
        }
    };

    var mapaRespostas = {
        'Horários de atendimento': 'horarios',
        'Localização e endereço': 'endereco',
        'Como chegar': 'comochegar',
        'Especialidades': 'especialidades',
        'O que é glaucoma?': 'glaucoma',
        'O que é catarata?': 'catarata',
        'Cirurgia a laser': 'laser',
        'Convênios aceitos': 'convenios',
        'Quero agendar uma consulta': 'agendar',
        'Quero agendar uma avaliação': 'agendar',
        'Falar com a equipe': 'equipe',
        'Outras dúvidas': 'outras',
        'Ir para o agendamento online': 'acao-agendar',
        'Ligar agora': 'acao-ligar',
        'Abrir WhatsApp': 'acao-whatsapp'
    };


    function criarBolha(texto, tipo) {
        var bolha = document.createElement('div');
        bolha.className = 'chatbot-bolha chatbot-bolha--' + tipo;
        bolha.setAttribute('role', 'log');

        var textoFormatado = texto.replace(/\n/g, '<br>');
        bolha.innerHTML = '<p>' + textoFormatado + '</p>';

        areaMensagens.appendChild(bolha);
        areaMensagens.scrollTop = areaMensagens.scrollHeight;
        return bolha;
    }

    function mostrarDigitando() {
        var indicador = document.createElement('div');
        indicador.className = 'chatbot-bolha chatbot-bolha--bot chatbot-digitando';
        indicador.setAttribute('aria-label', 'Digitando...');
        indicador.innerHTML = '<span></span><span></span><span></span>';
        areaMensagens.appendChild(indicador);
        areaMensagens.scrollTop = areaMensagens.scrollHeight;
        return indicador;
    }

    function renderizarOpcoes(opcoes) {
        areaRespostasRapidas.innerHTML = '';
        if (!opcoes || opcoes.length === 0) return;

        opcoes.forEach(function (opcao) {
            var botao = document.createElement('button');
            botao.type = 'button';
            botao.className = 'chatbot-opcao';
            botao.textContent = opcao;
            botao.addEventListener('click', function (evento) {
                evento.stopPropagation();
                processarOpcao(opcao);
            });
            areaRespostasRapidas.appendChild(botao);
        });
    }

    function processarOpcao(textoOpcao) {
        areaRespostasRapidas.innerHTML = '';
        criarBolha(textoOpcao, 'usuario');

        var chave = mapaRespostas[textoOpcao];

        if (chave === 'acao-agendar') {
            setTimeout(function () {
                window.location.href = 'agendamento.html';
            }, 600);
            return;
        }

        if (chave === 'acao-ligar') {
            setTimeout(function () {
                window.location.href = 'tel:+551134567890';
            }, 600);
            return;
        }

        if (chave === 'acao-whatsapp') {
            setTimeout(function () {
                window.open('https://wa.me/5511934567890', '_blank', 'noopener,noreferrer');
            }, 600);
            return;
        }

        var dados = respostas[chave] || respostas.outras;
        var digitando = mostrarDigitando();

        setTimeout(function () {
            digitando.remove();
            criarBolha(dados.texto, 'bot');
            renderizarOpcoes(dados.opcoes);
        }, 1000 + Math.random() * 600);
    }

    function iniciarConversa() {
        if (conversaIniciada) return;
        conversaIniciada = true;

        var digitando = mostrarDigitando();
        setTimeout(function () {
            digitando.remove();
            criarBolha(respostas.saudacao.texto, 'bot');
            renderizarOpcoes(respostas.saudacao.opcoes);
        }, 900);
    }

    function abrirChatbot() {
        estaAberto = true;
        janela.classList.add('chatbot-janela--aberta');
        janela.setAttribute('aria-hidden', 'false');
        botaoAbrir.setAttribute('aria-expanded', 'true');
        botaoAbrir.classList.add('chatbot-botao--aberto');
        iniciarConversa();

        setTimeout(function () {
            areaMensagens.scrollTop = areaMensagens.scrollHeight;
        }, 100);
    }

    function fecharChatbot() {
        estaAberto = false;
        janela.classList.remove('chatbot-janela--aberta');
        janela.setAttribute('aria-hidden', 'true');
        botaoAbrir.setAttribute('aria-expanded', 'false');
        botaoAbrir.classList.remove('chatbot-botao--aberto');
    }

    botaoAbrir.addEventListener('click', function () {
        if (estaAberto) {
            fecharChatbot();
        } else {
            abrirChatbot();
        }
    });

    document.addEventListener('keydown', function (evento) {
        if (evento.key === 'Escape' && estaAberto) {
            fecharChatbot();
            botaoAbrir.focus();
        }
    });

    document.addEventListener('click', function (evento) {
        if (estaAberto && !container.contains(evento.target)) {
            fecharChatbot();
        }
    });

    setTimeout(function () {
        container.classList.add('chatbot-container--visivel');
    }, 2500);

}());
