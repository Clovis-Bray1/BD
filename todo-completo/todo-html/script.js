// ============================================================
// Se a sua API rodar em outra porta/endereço, altere só esta linha:
const API_URL = 'http://localhost:3000/tarefas';
// ============================================================

const lista = document.getElementById('lista');
const form = document.getElementById('form-nova');
const inputNova = document.getElementById('input-nova');
const erroEl = document.getElementById('erro');
const contador = document.getElementById('contador');

let tarefas = [];
let editandoId = null; // id da tarefa que está sendo editada

// ---------- comunicação com a API ----------
async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) throw new Error('Erro ' + res.status);
  return res.json();
}

function mostrarErro(msg) {
  erroEl.textContent = msg;
  erroEl.hidden = false;
}
function limparErro() {
  erroEl.hidden = true;
}

async function carregarTarefas() {
  try {
    tarefas = await api(API_URL);
    limparErro();
    render();
  } catch (e) {
    mostrarErro('Não foi possível conectar à API. Verifique se o servidor está rodando (node index.js).');
  }
}

// ---------- ações ----------
async function criarTarefa(title) {
  try {
    await api(API_URL, { method: 'POST', body: JSON.stringify({ title, completed: false }) });
    await carregarTarefas();
  } catch (e) {
    mostrarErro('Erro ao criar a tarefa.');
  }
}

async function editarTarefa(id, dados) {
  try {
    await api(`${API_URL}/${id}`, { method: 'PATCH', body: JSON.stringify(dados) });
    editandoId = null;
    await carregarTarefas();
  } catch (e) {
    mostrarErro('Erro ao editar a tarefa.');
  }
}

async function deletarTarefa(id) {
  if (!confirm('Deseja realmente deletar esta tarefa?')) return;
  try {
    await api(`${API_URL}/${id}`, { method: 'DELETE' });
    await carregarTarefas();
  } catch (e) {
    mostrarErro('Erro ao deletar a tarefa.');
  }
}

// ---------- tela ----------
function criarBotao(texto, classe, onClick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = texto;
  b.className = 'btn ' + classe;
  b.addEventListener('click', onClick);
  return b;
}

function render() {
  lista.innerHTML = '';

  if (tarefas.length === 0) {
    const vazio = document.createElement('li');
    vazio.className = 'vazio';
    vazio.textContent = 'Nenhuma tarefa por aqui. Adicione a primeira!';
    lista.appendChild(vazio);
  }

  tarefas.forEach((t) => {
    const li = document.createElement('li');
    li.className = 'item' + (t.completed ? ' concluida' : '');

    const check = document.createElement('input');
    check.type = 'checkbox';
    check.checked = t.completed;
    check.addEventListener('change', () => editarTarefa(t.id, { completed: check.checked }));
    li.appendChild(check);

    if (editandoId === t.id) {
      // modo edição
      const input = document.createElement('input');
      input.type = 'text';
      input.value = t.title;
      input.maxLength = 200;
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') salvar();
        if (e.key === 'Escape') { editandoId = null; render(); }
      });
      li.appendChild(input);

      const salvar = () => {
        const novo = input.value.trim();
        if (novo) editarTarefa(t.id, { title: novo });
      };

      const acoes = document.createElement('div');
      acoes.className = 'acoes';
      acoes.appendChild(criarBotao('Salvar', 'btn-primary', salvar));
      acoes.appendChild(criarBotao('Cancelar', '', () => { editandoId = null; render(); }));
      li.appendChild(acoes);

      lista.appendChild(li);
      input.focus();
      return;
    }

    // modo normal
    const titulo = document.createElement('span');
    titulo.className = 'titulo';
    titulo.textContent = t.title;
    li.appendChild(titulo);

    const acoes = document.createElement('div');
    acoes.className = 'acoes';
    acoes.appendChild(criarBotao('Editar', '', () => { editandoId = t.id; render(); }));
    acoes.appendChild(criarBotao('Deletar', 'btn-danger', () => deletarTarefa(t.id)));
    li.appendChild(acoes);

    lista.appendChild(li);
  });

  const pendentes = tarefas.filter((t) => !t.completed).length;
  contador.textContent = tarefas.length
    ? `${pendentes} pendente(s) de ${tarefas.length}`
    : '';
}

// ---------- eventos ----------
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = inputNova.value.trim();
  if (!title) return;
  await criarTarefa(title);
  inputNova.value = '';
  inputNova.focus();
});

carregarTarefas();
