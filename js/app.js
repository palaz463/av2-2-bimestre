const form = document.querySelector('#formTreino');

if (form) {
    const treino = JSON.parse(localStorage.getItem('rotinaGoggins')) || [];

    const campos = {
        nomeAluno: document.querySelector('#nomeAluno'),
        dataNascimento: document.querySelector('#dataNascimento'),
        atividade: document.querySelector('#atividade'),
        duracao: document.querySelector('#duracao'),
        categoria: { value: 'Geral' },
        dia: { value: 'Livre' },
        prioridade: { value: 'Média' }
    };

    const lista = document.querySelector('#listaTreinos');
    const feedback = document.querySelector('#feedback');

    function salvar() {
        localStorage.setItem('rotinaGoggins', JSON.stringify(treino));
    }

    function mostrarFeedback(mensagem, tipo = 'sucesso') {
        feedback.textContent = mensagem;
        feedback.className = `alert alert-${tipo === 'erro' ? 'danger' : 'success'} mb-4`;
        feedback.classList.remove('d-none');

        window.clearTimeout(mostrarFeedback.timer);
        mostrarFeedback.timer = window.setTimeout(() => {
            feedback.classList.add('d-none');
        }, 3500);
    }

    function calcularIdade(dataNascimento) {
        const hoje = new Date();
        const nascimento = new Date(`${dataNascimento}T00:00:00`);

        if (Number.isNaN(nascimento.getTime()) || nascimento > hoje) return -1;

        let idade = hoje.getFullYear() - nascimento.getFullYear();
        const aniversario = new Date(hoje.getFullYear(), nascimento.getMonth(), nascimento.getDate());

        if (hoje < aniversario) idade--;
        return idade;
    }

    function validar() {
        const nome = campos.nomeAluno.value.trim();
        const idade = calcularIdade(campos.dataNascimento.value);
        const atividade = campos.atividade.value.trim();
        const duracao = Number(campos.duracao.value);

        if (nome.length < 5) {
            campos.nomeAluno.classList.add('is-invalid');
            campos.nomeAluno.focus();
            mostrarFeedback('Informe o nome completo do aluno.', 'erro');
            return false;
        }

        if (idade < 18) {
            campos.dataNascimento.classList.add('is-invalid');
            campos.dataNascimento.focus();
            mostrarFeedback(idade === -1
                ? 'Informe uma data de nascimento válida.'
                : 'Cadastro não permitido: é necessário ter pelo menos 18 anos.', 'erro');
            return false;
        }

        if (atividade.length < 3) {
            campos.atividade.classList.add('is-invalid');
            campos.atividade.focus();
            mostrarFeedback('Digite uma atividade com pelo menos 3 caracteres.', 'erro');
            return false;
        }

        if (!Number.isInteger(duracao) || duracao < 5 || duracao > 180) {
            campos.duracao.classList.add('is-invalid');
            campos.duracao.focus();
            mostrarFeedback('A duração deve estar entre 5 e 180 minutos.', 'erro');
            return false;
        }

        Object.values(campos).forEach(campo => campo.classList.remove('is-invalid'));
        return true;
    }

    function criarItem(item) {
        const coluna = document.createElement('div');
        coluna.className = 'col-12';

        const card = document.createElement('article');
        card.className = `card treino-card p-3 ${item.concluido ? 'concluido' : ''}`;

        const titulo = document.createElement('h3');
        titulo.className = 'h5';
        titulo.textContent = item.atividade;

        const detalhes = document.createElement('p');
        detalhes.className = 'treino-detalhes mb-3';
        detalhes.textContent = `${item.nomeAluno} • ${item.idade} anos • ${item.duracao} min`;

        const acoes = document.createElement('div');
        acoes.className = 'd-flex gap-2';

        const concluir = document.createElement('button');
        concluir.type = 'button';
        concluir.className = `btn btn-sm ${item.concluido ? 'btn-secondary' : 'btn-warning'}`;
        concluir.textContent = item.concluido ? 'Reabrir' : 'Concluir';
        concluir.addEventListener('click', () => alternarConcluido(item.id));

        const remover = document.createElement('button');
        remover.type = 'button';
        remover.className = 'btn btn-sm btn-outline-danger';
        remover.textContent = 'Remover';
        remover.addEventListener('click', () => removerTreino(item.id));

        acoes.append(concluir, remover);
        card.append(titulo, detalhes, acoes);
        coluna.append(card);

        return coluna;
    }

    function atualizarResumo() {
        const concluidos = treino.filter(item => item.concluido).length;
        const minutos = treino.reduce((total, item) => total + item.duracao, 0);

        document.querySelector('#totalAtividades').textContent = treino.length;
        document.querySelector('#totalConcluidos').textContent = concluidos;
        document.querySelector('#totalMinutos').textContent = minutos;
    }

    function renderizar() {
        if (!lista) return;

        const filtroAtual = filtro.value;
        const filtrados = treino.filter(item => {
            if (filtroAtual === 'concluidos') return item.concluido;
            if (filtroAtual === 'pendentes') return !item.concluido;
            return true;
        });

        lista.replaceChildren();

        if (filtrados.length === 0) {
            const vazio = document.createElement('div');
            vazio.className = 'col-12';
            vazio.innerHTML = '<div class="alert alert-dark border-secondary mb-0">Nenhuma atividade encontrada. Adicione um treino para começar.</div>';
            lista.append(vazio);
        } else {
            filtrados.forEach(item => lista.append(criarItem(item)));
        }

        atualizarResumo();
    }

    function alternarConcluido(id) {
        const item = treino.find(treinoItem => treinoItem.id === id);
        if (!item) return;

        item.concluido = !item.concluido;
        salvar();
        renderizar();
        mostrarFeedback(item.concluido ? 'Treino concluído!' : 'Treino reaberto.');
    }

    function removerTreino(id) {
        const indice = treino.findIndex(item => item.id === id);
        if (indice === -1) return;

        treino.splice(indice, 1);
        salvar();
        renderizar();
        mostrarFeedback('Atividade removida da rotina.');
    }

    form.addEventListener('submit', evento => {
        evento.preventDefault();

        if (!validar()) return;

        treino.push({
            id: Date.now(),
            nomeAluno: campos.nomeAluno.value.trim(),
            dataNascimento: campos.dataNascimento.value,
            idade: calcularIdade(campos.dataNascimento.value),
            atividade: campos.atividade.value.trim(),
            categoria: campos.categoria.value,
            duracao: Number(campos.duracao.value),
            dia: campos.dia.value,
            prioridade: campos.prioridade.value,
            concluido: false
        });

        salvar();
        form.reset();
        renderizar();
        mostrarFeedback('Atividade adicionada à rotina!');
        campos.atividade.focus();
    });

    campos.categoria.classList = { remove: () => {} };
    campos.dia.classList = { remove: () => {} };
    campos.prioridade.classList = { remove: () => {} };

    campos.categoria.addEventListener = () => {};
    campos.dia.addEventListener = () => {};
    campos.prioridade.addEventListener = () => {};

    Object.values(campos).forEach(campo => {
        campo.addEventListener('input', () => campo.classList?.remove('is-invalid'));
    });

    const filtro = { value: 'todas' };

    renderizar();

    const hoje = new Date();
    const anoMaximo = hoje.getFullYear() - 18;
    const mes = String(hoje.getMonth() + 1).padStart(2, '0');
    const dia = String(hoje.getDate()).padStart(2, '0');
    campos.dataNascimento.max = `${anoMaximo}-${mes}-${dia}`;
}
