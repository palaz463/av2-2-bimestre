(() => {
const form = document.querySelector('#formTreino');
if (!form) return;

const feedback = document.querySelector('#feedback');

const campos = {
    nome: document.querySelector('#nomeAluno'),
    nascimento: document.querySelector('#dataNascimento'),
    atividade: document.querySelector('#atividade'),
    duracao: document.querySelector('#duracao')
};

let treinos = JSON.parse(localStorage.getItem('rotinaGoggins')) || [];

const lista = document.createElement('div');
lista.id = 'listaTreinos';
lista.className = 'row g-3 mt-4';

form.parentElement.append(lista);

function salvar() {
    localStorage.setItem('rotinaGoggins', JSON.stringify(treinos));
}

function mostrarFeedback(mensagem, erro = false) {
    feedback.textContent = mensagem;
    feedback.className = `alert alert-${erro ? 'danger' : 'success'} mb-4`;
}

function calcularIdade(data) {
    const nascimento = new Date(data + 'T00:00:00');
    const hoje = new Date();

    if (isNaN(nascimento.getTime()) || nascimento > hoje) return -1;

    let idade = hoje.getFullYear() - nascimento.getFullYear();

    if (
        hoje.getMonth() < nascimento.getMonth() ||
        (hoje.getMonth() === nascimento.getMonth() &&
            hoje.getDate() < nascimento.getDate())
    ) {
        idade--;
    }

    return idade;
}

function validar() {
    const idade = calcularIdade(campos.nascimento.value);
    const duracao = Number(campos.duracao.value);

    if (campos.nome.value.trim().length < 5) {
        mostrarFeedback('Informe seu nome completo.', true);
        return false;
    }

    if (idade < 18) {
        mostrarFeedback('É necessário ter pelo menos 18 anos.', true);
        return false;
    }

    if (campos.atividade.value.trim().length < 3) {
        mostrarFeedback('Informe uma atividade válida.', true);
        return false;
    }

    if (!Number.isInteger(duracao) || duracao < 5 || duracao > 180) {
        mostrarFeedback('A duração deve ser entre 5 e 180 minutos.', true);
        return false;
    }

    return true;
}

function criarCard(treino) {
    const coluna = document.createElement('div');
    coluna.className = 'col-12 col-md-6';

    const card = document.createElement('article');
    card.className = 'card site-card h-100';

    const corpo = document.createElement('div');
    corpo.className = 'card-body d-flex flex-column';

    const titulo = document.createElement('h3');
    titulo.className = 'h5 card-title';
    titulo.textContent = treino.atividade;

    const detalhes = document.createElement('p');
    detalhes.className = 'card-text text-body-secondary mb-3';
    detalhes.textContent =
        `${treino.nome} • ${treino.idade} anos • ${treino.duracao} minutos`;

    const concluir = document.createElement('button');
    concluir.type = 'button';
    concluir.className = 'btn btn-sm btn-warning';
    concluir.textContent = treino.concluido ? 'Reabrir' : 'Concluir';

    concluir.onclick = () => {
        treino.concluido = !treino.concluido;
        salvar();
        renderizar();
    };

    const remover = document.createElement('button');
    remover.type = 'button';
    remover.className = 'btn btn-sm btn-outline-danger';
    remover.textContent = 'Remover';

    remover.onclick = () => {
        treinos = treinos.filter(item => item.id !== treino.id);
        salvar();
        renderizar();
        mostrarFeedback('Atividade removida!');
    };

    const acoes = document.createElement('div');
    acoes.className = 'd-flex flex-wrap gap-2 mt-auto';
    acoes.append(concluir, remover);

    corpo.append(titulo, detalhes, acoes);
    card.append(corpo);
    coluna.append(card);

    return coluna;
}

function renderizar() {
    lista.replaceChildren();

    treinos.forEach(treino => {
        lista.append(criarCard(treino));
    });
}

form.addEventListener('submit', evento => {
    evento.preventDefault();

    if (!validar()) return;

    treinos.push({
        id: Date.now(),
        nome: campos.nome.value.trim(),
        idade: calcularIdade(campos.nascimento.value),
        atividade: campos.atividade.value.trim(),
        duracao: Number(campos.duracao.value),
        concluido: false
    });

    salvar();
    renderizar();
    form.reset();

    mostrarFeedback('Atividade cadastrada com sucesso!');
});

renderizar();
})();