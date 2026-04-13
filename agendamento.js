(function () {

    /* =========================================================
       CONFIGURAÇÃO
       ========================================================= */

    var WHATSAPP_NUMERO  = '5511934567890';
    var TELEFONE_CLINICA = '(11) 3456-7890';

    // DDDs válidos no Brasil (ANATEL)
    var DDDS_VALIDOS = [
        11, 12, 13, 14, 15, 16, 17, 18, 19,
        21, 22, 24,
        27, 28,
        31, 32, 33, 34, 35, 37, 38,
        41, 42, 43, 44, 45, 46,
        47, 48, 49,
        51, 53, 54, 55,
        61, 62, 63, 64, 65, 66, 67, 68, 69,
        71, 73, 74, 75, 77, 79,
        81, 82, 83, 84, 85, 86, 87, 88, 89,
        91, 92, 93, 94, 95, 96, 97, 98, 99
    ];

    /* =========================================================
       ESTADO
       ========================================================= */

    var passoAtual      = 1;
    var totalPassos     = 3;
    var dadosFormulario = {};

    /* =========================================================
       REFERÊNCIAS DO DOM
       ========================================================= */

    var formulario             = document.getElementById('formulario-agendamento');
    var progressoPreenchimento = document.getElementById('progressoPreenchimento');
    var resumoContainer        = document.getElementById('resumoAgendamento');
    var aviso                  = document.getElementById('ag-aviso');
    var btnEnviarTexto         = document.getElementById('btn-enviar-texto');

    var campos = {
        nome:     document.getElementById('ag-nome'),
        email:    document.getElementById('ag-email'),
        telefone: document.getElementById('ag-telefone'),
        paciente: document.getElementById('ag-paciente'),
        servico:  document.getElementById('ag-servico'),
        data:     document.getElementById('ag-data'),
        horario:  document.getElementById('ag-horario'),
        convenio: document.getElementById('ag-convenio'),
        lgpd:     document.getElementById('ag-lgpd')
    };

    var erros = {
        nome:     document.getElementById('ag-erro-nome'),
        email:    document.getElementById('ag-erro-email'),
        telefone: document.getElementById('ag-erro-telefone'),
        paciente: document.getElementById('ag-erro-paciente'),
        servico:  document.getElementById('ag-erro-servico'),
        data:     document.getElementById('ag-erro-data'),
        horario:  document.getElementById('ag-erro-horario'),
        convenio: document.getElementById('ag-erro-convenio'),
        lgpd:     document.getElementById('ag-erro-lgpd')
    };


    /* =========================================================
       DATA MÍNIMA
       ========================================================= */

    function definirDataMinima() {
        var amanha = new Date();
        amanha.setDate(amanha.getDate() + 1);
        campos.data.min = amanha.toISOString().split('T')[0];
    }

    definirDataMinima();

    /* =========================================================
       MÁSCARA DE TELEFONE
       ========================================================= */

    function aplicarMascaraTelefone(valor) {
        var nums = valor.replace(/\D/g, '').substring(0, 11);
        var len  = nums.length;
        if (len === 0) return '';
        if (len <= 2)  return '(' + nums;
        if (len <= 6)  return '(' + nums.slice(0, 2) + ') ' + nums.slice(2);
        if (len <= 10) return '(' + nums.slice(0, 2) + ') ' + nums.slice(2, 6) + '-' + nums.slice(6);
        return '(' + nums.slice(0, 2) + ') ' + nums.slice(2, 7) + '-' + nums.slice(7);
    }

    if (campos.telefone) {
        campos.telefone.addEventListener('input', function () {
            var inicio   = this.selectionStart;
            var anterior = this.value.length;
            this.value   = aplicarMascaraTelefone(this.value);
            var diff     = this.value.length - anterior;
            if (diff !== 0) this.setSelectionRange(inicio + diff, inicio + diff);
        });
    }

    /* =========================================================
       MARCAÇÃO DE ERROS / SUCESSO
       ========================================================= */

    function marcarInvalido(campo, elementoErro, mensagem) {
        campo.classList.add('invalido');
        campo.setAttribute('aria-invalid', 'true');
        if (elementoErro) elementoErro.textContent = mensagem;
        return false;
    }

    function marcarValido(campo, elementoErro) {
        campo.classList.remove('invalido');
        campo.removeAttribute('aria-invalid');
        if (elementoErro) elementoErro.textContent = '';
        return true;
    }

    /* =========================================================
       FUNÇÕES DE VALIDAÇÃO INDIVIDUAIS
       ========================================================= */

    function validarNome(valor) {
        var v = valor.trim();
        if (v.length < 3) return 'Informe seu nome completo (mínimo 3 caracteres).';
        // Aceita letras (incluindo acentuadas), espaços, hífens e apóstrofos.
        // Exige ao menos 2 palavras (nome + sobrenome).
        if (!/^[A-Za-zÀ-ÿ'\-]+(\s+[A-Za-zÀ-ÿ'\-]+)+$/.test(v)) {
            return 'Informe seu nome completo.';
        }
        return null;
    }

    function validarEmail(valor) {
        var v = valor.trim();
        if (!v) return 'Informe seu e-mail.';
        var re = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
        if (!re.test(v)) return 'Informe um e-mail válido (ex: nome@dominio.com).';
        if (/\.{2,}/.test(v)) return 'E-mail inválido: evite pontos consecutivos.';
        var localPart = v.split('@')[0];
        if (localPart[0] === '.' || localPart[localPart.length - 1] === '.') {
            return 'E-mail inválido: parte local não pode começar ou terminar com ponto.';
        }
        return null;
    }

    function validarTelefone(valor) {
        var nums = valor.replace(/\D/g, '');
        if (nums.length < 10) return 'Informe o telefone com DDD (ex: (11) 99999-9999).';
        if (nums.length > 11) return 'Número de telefone muito longo.';
        var ddd = parseInt(nums.slice(0, 2), 10);
        if (DDDS_VALIDOS.indexOf(ddd) === -1) {
            return 'DDD ' + ddd + ' não é válido. Verifique o número.';
        }
        var numero = nums.slice(2);
        if (/^(\d)\1+$/.test(numero)) return 'Número de telefone inválido.';
        if (nums.length === 11 && numero[0] !== '9') {
            return 'Celular deve começar com 9 após o DDD (ex: (11) 9XXXX-XXXX).';
        }
        return null;
    }

    function validarData(valor) {
        if (!valor) return null;
        var dataSelecionada = new Date(valor + 'T00:00:00');
        var hoje = new Date();
        hoje.setHours(0, 0, 0, 0);
        if (dataSelecionada <= hoje) return 'Selecione uma data futura.';
        if (dataSelecionada.getDay() === 0) return 'Não há atendimento aos domingos.';
        return null;
    }

    function validarHorario(valor) {
        if (!valor) return null;
        var partes = valor.split(':');
        var hora   = parseInt(partes[0], 10);
        var minuto = parseInt(partes[1] || '0', 10);
        if (hora < 8 || hora > 17 || (hora === 17 && minuto > 30)) {
            return 'Atendimento de seg a sáb, das 8h às 17h30.';
        }
        return null;
    }

    /* =========================================================
       VALIDAÇÃO POR PASSO
       ========================================================= */

    function validarCampoPasso1() {
        var valido = true;

        var erroNome = validarNome(campos.nome.value);
        if (erroNome) { marcarInvalido(campos.nome, erros.nome, erroNome); valido = false; }
        else            marcarValido(campos.nome, erros.nome);

        var erroEmail = validarEmail(campos.email.value);
        if (erroEmail) { marcarInvalido(campos.email, erros.email, erroEmail); valido = false; }
        else             marcarValido(campos.email, erros.email);

        var erroTel = validarTelefone(campos.telefone.value);
        if (erroTel) { marcarInvalido(campos.telefone, erros.telefone, erroTel); valido = false; }
        else          marcarValido(campos.telefone, erros.telefone);

        if (!campos.paciente.value) {
            marcarInvalido(campos.paciente, erros.paciente, 'Selecione uma opção.');
            valido = false;
        } else {
            marcarValido(campos.paciente, erros.paciente);
        }

        return valido;
    }

    function validarCampoPasso2() {
        var valido = true;

        if (!campos.servico.value) {
            marcarInvalido(campos.servico, erros.servico, 'Selecione o serviço desejado.');
            valido = false;
        } else {
            marcarValido(campos.servico, erros.servico);
        }

        var erroData = validarData(campos.data.value);
        if (erroData) { marcarInvalido(campos.data, erros.data, erroData); valido = false; }
        else           marcarValido(campos.data, erros.data);

        var erroHorario = campos.horario ? validarHorario(campos.horario.value) : null;
        if (erroHorario) { marcarInvalido(campos.horario, erros.horario, erroHorario); valido = false; }
        else if (campos.horario) marcarValido(campos.horario, erros.horario);

        if (!campos.convenio.value) {
            marcarInvalido(campos.convenio, erros.convenio, 'Selecione seu convênio (ou "Particular").');
            valido = false;
        } else {
            marcarValido(campos.convenio, erros.convenio);
        }

        return valido;
    }

    function validarLgpd() {
        if (!campos.lgpd || !campos.lgpd.checked) {
            if (erros.lgpd) {
                erros.lgpd.textContent = 'É necessário aceitar a Política de Privacidade para continuar.';
            }
            var bloco = campos.lgpd ? campos.lgpd.closest('.campo-lgpd') : null;
            if (bloco) bloco.classList.add('invalido');
            return false;
        }
        if (erros.lgpd) erros.lgpd.textContent = '';
        var bloco = campos.lgpd.closest('.campo-lgpd');
        if (bloco) bloco.classList.remove('invalido');
        return true;
    }


    /* =========================================================
       NAVEGAÇÃO ENTRE PASSOS
       ========================================================= */

    function irParaPasso(numero) {
        var passoAtualEl = document.getElementById('passo' + passoAtual);
        var proximoPasso = document.getElementById('passo' + numero);

        if (passoAtualEl) {
            passoAtualEl.classList.add('agendamento-passo--oculto');
            passoAtualEl.classList.remove('agendamento-passo--saindo');
        }

        if (proximoPasso) {
            proximoPasso.classList.remove('agendamento-passo--oculto');
        }

        passoAtual = numero;
        atualizarProgresso();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }


    function atualizarProgresso() {
        var percentual = ((passoAtual - 1) / (totalPassos - 1)) * 100;
        progressoPreenchimento.style.width = percentual + '%';

        var etapas = document.querySelectorAll('.progresso-etapa');
        etapas.forEach(function (etapa) {
            var numeroPasso = parseInt(etapa.getAttribute('data-passo'), 10);
            etapa.classList.remove('ativa', 'concluida');
            if (numeroPasso === passoAtual) {
                etapa.classList.add('ativa');
            } else if (numeroPasso < passoAtual) {
                etapa.classList.add('concluida');
            }
        });

        var progressoEl = document.querySelector('.agendamento-progresso');
        progressoEl.setAttribute('aria-valuenow', passoAtual);
    }

    /* =========================================================
       RESUMO
       ========================================================= */

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function formatarData(valorData) {
        if (!valorData) return 'Sem preferência';
        var partes = valorData.split('-');
        return partes[2] + '/' + partes[1] + '/' + partes[0];
    }

    function periodoSelecionado() {
        var radio = document.querySelector('input[name="periodo"]:checked');
        return radio ? radio.value : 'Sem preferência';
    }

    function horarioFormatado() {
        if (!campos.horario || !campos.horario.value) return 'Sem preferência';
        return campos.horario.value;
    }

    function construirResumo() {
        var campoObs = document.getElementById('ag-observacoes');

        dadosFormulario = {
            nome:     campos.nome.value.trim(),
            email:    campos.email.value.trim(),
            telefone: campos.telefone.value.trim(),
            paciente: campos.paciente.value,
            servico:  campos.servico.value,
            data:     campos.data.value,
            horario:  campos.horario ? campos.horario.value : '',
            periodo:  periodoSelecionado(),
            convenio: campos.convenio.value,
            obs:      (campoObs && campoObs.value.trim()) ? campoObs.value.trim() : ''
        };

        var dados = [
            { rotulo: 'Nome',              valor: dadosFormulario.nome },
            { rotulo: 'E-mail',            valor: dadosFormulario.email },
            { rotulo: 'Telefone',          valor: dadosFormulario.telefone },
            { rotulo: 'Paciente',          valor: dadosFormulario.paciente },
            { rotulo: 'Serviço',           valor: dadosFormulario.servico },
            { rotulo: 'Data preferida',    valor: formatarData(dadosFormulario.data) },
            { rotulo: 'Horário preferido', valor: horarioFormatado() },
            { rotulo: 'Período',           valor: dadosFormulario.periodo },
            { rotulo: 'Convênio',          valor: dadosFormulario.convenio },
            { rotulo: 'Observações',       valor: dadosFormulario.obs || '—' }
        ];

        var html = '<ul class="resumo-lista">';
        dados.forEach(function (item) {
            html += '<li class="resumo-item">';
            html += '<span class="resumo-rotulo">' + escapeHtml(item.rotulo) + '</span>';
            html += '<span class="resumo-valor">'  + escapeHtml(item.valor)  + '</span>';
            html += '</li>';
        });
        html += '</ul>';

        resumoContainer.innerHTML = html;
    }

    /* =========================================================
       WHATSAPP — link pré-preenchido para a clínica
       ========================================================= */

    function gerarLinkWhatsApp() {
        var dataHora = dadosFormulario.data
            ? formatarData(dadosFormulario.data) + (dadosFormulario.horario ? ' às ' + dadosFormulario.horario : '')
            : (dadosFormulario.periodo || 'A combinar');

        var linhas = [
            'Olá! Acabei de solicitar um agendamento pelo site.',
            '',
            '*Nome:* '          + dadosFormulario.nome,
            '*Telefone:* '      + dadosFormulario.telefone,
            '*E-mail:* '        + dadosFormulario.email,
            '*Serviço:* '       + dadosFormulario.servico,
            '*Data/Horário:* '  + dataHora,
            '*Convênio:* '      + dadosFormulario.convenio
        ];

        if (dadosFormulario.obs) {
            linhas.push('*Observações:* ' + dadosFormulario.obs);
        }

        return 'https://wa.me/' + WHATSAPP_NUMERO + '?text=' + encodeURIComponent(linhas.join('\n'));
    }

    function atualizarBotaoWhatsApp() {
        var btn = document.getElementById('btn-sucesso-whatsapp');
        if (btn) btn.href = gerarLinkWhatsApp();
    }



    /* =========================================================
       EVENTOS DE NAVEGAÇÃO
       ========================================================= */

    document.getElementById('btn-avancar-1').addEventListener('click', function () {
        if (validarCampoPasso1()) {
            irParaPasso(2);
        } else {
            var primeiro = document.querySelector('#passo1 .invalido');
            if (primeiro) primeiro.focus();
        }
    });

    document.getElementById('btn-voltar-2').addEventListener('click', function () {
        irParaPasso(1);
    });

    document.getElementById('btn-avancar-2').addEventListener('click', function () {
        if (validarCampoPasso2()) {
            construirResumo();
            irParaPasso(3);
        } else {
            var primeiro = document.querySelector('#passo2 .invalido');
            if (primeiro) primeiro.focus();
        }
    });

    document.getElementById('btn-voltar-3').addEventListener('click', function () {
        irParaPasso(2);
    });

    /* =========================================================
       ENVIO DO FORMULÁRIO
       ========================================================= */

    formulario.addEventListener('submit', function (evento) {
        evento.preventDefault();

        // LGPD: validação do consentimento antes de qualquer envio
        if (!validarLgpd()) {
            if (campos.lgpd) campos.lgpd.focus();
            return;
        }

        var botaoEnviar = document.getElementById('btn-enviar-agendamento');
        botaoEnviar.disabled = true;
        btnEnviarTexto.textContent = 'Enviando...';
        aviso.className = 'formulario-aviso';

        var dados = new FormData(formulario);

        fetch('https://formsubmit.co/ajax/contato@oftalmologiamendes.com.br', {
            method: 'POST',
            body: dados,
            headers: { Accept: 'application/json' }
        })
            .then(function (resposta) {
                if (!resposta.ok) throw new Error('Servidor retornou erro ' + resposta.status);
                return resposta.json();
            })
            .then(function () {
                // Atualiza botão do WhatsApp com os dados pré-preenchidos
                atualizarBotaoWhatsApp();

                var passo3       = document.getElementById('passo3');
                var passoSucesso = document.getElementById('passo-sucesso');
                passo3.classList.add('agendamento-passo--oculto');
                passoSucesso.classList.remove('agendamento-passo--oculto');

                var progressoEl = document.querySelector('.agendamento-progresso');
                if (progressoEl) progressoEl.style.display = 'none';

                window.scrollTo({ top: 0, behavior: 'smooth' });
            })
            .catch(function () {
                aviso.textContent = 'Não foi possível enviar. Tente novamente ou ligue para ' + TELEFONE_CLINICA + '.';
                aviso.className   = 'formulario-aviso erro';
                botaoEnviar.disabled = false;
                btnEnviarTexto.textContent = 'Confirmar agendamento';
            });
    });

    /* =========================================================
       RE-VALIDAÇÃO EM TEMPO REAL (blur / change)
       ========================================================= */

    if (campos.nome) {
        campos.nome.addEventListener('blur', function () {
            var err = validarNome(this.value);
            err ? marcarInvalido(campos.nome, erros.nome, err) : marcarValido(campos.nome, erros.nome);
        });
    }

    if (campos.email) {
        campos.email.addEventListener('blur', function () {
            var err = validarEmail(this.value);
            err ? marcarInvalido(campos.email, erros.email, err) : marcarValido(campos.email, erros.email);
        });
    }

    if (campos.telefone) {
        campos.telefone.addEventListener('blur', function () {
            var err = validarTelefone(this.value);
            err ? marcarInvalido(campos.telefone, erros.telefone, err) : marcarValido(campos.telefone, erros.telefone);
        });
    }

    if (campos.data) {
        campos.data.addEventListener('change', function () {
            var err = validarData(this.value);
            err ? marcarInvalido(campos.data, erros.data, err) : marcarValido(campos.data, erros.data);
        });
    }

    if (campos.horario) {
        campos.horario.addEventListener('change', function () {
            var err = validarHorario(this.value);
            err ? marcarInvalido(campos.horario, erros.horario, err) : marcarValido(campos.horario, erros.horario);
        });
    }

    [campos.servico, campos.convenio].forEach(function (campo) {
        if (campo) {
            campo.addEventListener('change', function () {
                if (campo.classList.contains('invalido')) validarCampoPasso2();
            });
        }
    });

    if (campos.lgpd) {
        campos.lgpd.addEventListener('change', function () {
            if (this.checked) {
                if (erros.lgpd) erros.lgpd.textContent = '';
                var bloco = this.closest('.campo-lgpd');
                if (bloco) bloco.classList.remove('invalido');
            }
        });
    }

    atualizarProgresso();

}());
