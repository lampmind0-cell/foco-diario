'use strict';
const CHAVE = 'foco-diario:tarefas:v1';
const PRIORIDADES = { baixa: 'Baixa', media: 'Média', alta: 'Alta' };
const $ = id => document.getElementById(id);
let tarefas = [], filtro = 'todas', emEdicao = null, aEliminar = null;
let persistente = true, bloqueado = false;

function avisar(msg) { $('aviso').textContent = msg; $('aviso').hidden = !msg; }

function dataValida(d) {
  if (d === '') return true;
  const x = new Date(d + 'T00:00:00Z');
  return /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(x) && x.toISOString().startsWith(d);
}
const tarefaValida = t => t && typeof t.id === 'string' && typeof t.titulo === 'string' &&
  t.titulo.trim() && t.titulo.length <= 200 && typeof t.feita === 'boolean' &&
  Object.hasOwn(PRIORIDADES, t.prioridade) && typeof t.prazo === 'string' && dataValida(t.prazo);

// Ler os dados. Se estiverem danificados, guardamos uma cópia antes de continuar.
function carregar() {
  let texto;
  try { texto = localStorage.getItem(CHAVE); }
  catch { persistente = false; avisar('O armazenamento está indisponível. As tarefas perdem-se ao fechar a página.'); return; }
  bloqueado = false;
  if (texto === null) { tarefas = []; return; }
  try {
    const dados = JSON.parse(texto);
    if (!Array.isArray(dados) || !dados.every(tarefaValida)) throw new Error('formato');
    tarefas = dados;
  } catch {
    tarefas = [];
    try {
      localStorage.setItem(CHAVE + ':copia-danificada', texto);
      avisar('Os dados guardados estavam danificados. Foi feita uma cópia e a lista começou vazia.');
    } catch {
      bloqueado = true;
      avisar('Os dados guardados estão danificados e não foi possível copiá-los. Nada será alterado.');
    }
  }
}

// Só altera a lista no ecrã se a gravação tiver sucesso.
function guardar(novas) {
  if (bloqueado) return false;
  if (persistente) {
    try { localStorage.setItem(CHAVE, JSON.stringify(novas)); avisar(''); }
    catch { avisar('Não foi possível guardar. Liberte espaço no navegador e tente de novo.'); return false; }
  }
  tarefas = novas;
  desenhar();
  return true;
}

function elemento(tag, texto, classe) {
  const e = document.createElement(tag);
  e.textContent = texto; // textContent impede que o texto seja lido como HTML
  if (classe) e.className = classe;
  return e;
}

function botao(icone, texto, accao) {
  const b = elemento('button', '');
  b.type = 'button';
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg'), uso = document.createElementNS(NS, 'use');
  svg.setAttribute('aria-hidden', 'true');
  uso.setAttribute('href', '#i-' + icone);
  svg.append(uso);
  b.append(svg, texto);
  b.addEventListener('click', accao);
  return b;
}

const hoje = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const simples = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

function desenhar() {
  const total = tarefas.length, feitas = tarefas.filter(t => t.feita).length;
  const pct = total ? Math.round(feitas / total * 100) : 0;
  $('resumo').textContent = total
    ? `${feitas} de ${total} concluídas (${pct}%). Pendentes: ${total - feitas}.`
    : 'Ainda não há tarefas.';
  $('barra').value = pct;

  const q = simples($('pesquisa').value.trim());
  const visiveis = tarefas
    .filter(t => filtro === 'todas' || t.feita === (filtro === 'concluidas'))
    .filter(t => simples(t.titulo).includes(q))
    .sort((a, b) => a.feita - b.feita || (a.prazo || '9999').localeCompare(b.prazo || '9999'));
  $('vazio').textContent = visiveis.length ? ''
    : !total ? 'Comece por escrever uma tarefa em “Nova tarefa”.'
    : 'Nenhuma tarefa corresponde. Mude o filtro ou a pesquisa.';

  $('lista').replaceChildren(...visiveis.map(t => {
    const atrasada = !t.feita && t.prazo && t.prazo < hoje();
    const li = elemento('li', '', (t.feita ? 'feita ' : '') + (atrasada ? 'atrasada' : ''));
    const info = elemento('p', '');
    const prazo = t.prazo ? t.prazo.split('-').reverse().join('/') : 'sem prazo';
    info.append(elemento('span', t.titulo, 'nome'), elemento('small',
      `Prioridade ${PRIORIDADES[t.prioridade].toLowerCase()}, ${prazo}${atrasada ? ' (em atraso)' : ''}${t.feita ? ', concluída' : ''}`));
    const acoes = elemento('div', '', 'acoes');
    acoes.append(
      botao(t.feita ? 'undo' : 'check', t.feita ? 'Reabrir' : 'Concluir',
        () => guardar(tarefas.map(x => x.id === t.id ? { ...x, feita: !x.feita } : x))),
      botao('edit', 'Editar', () => editar(t)),
      botao('trash', 'Eliminar', () => { aEliminar = t.id; $('conf-texto').textContent = t.titulo; $('confirmar').showModal(); }));
    li.append(info, acoes);
    return li;
  }));
}

function editar(t) {
  emEdicao = t ? t.id : null;
  $('form').reset();
  $('erro').textContent = '';
  $('t-form').textContent = t ? 'Editar tarefa' : 'Nova tarefa';
  $('guardar').textContent = t ? 'Guardar alterações' : 'Adicionar tarefa';
  $('cancelar').hidden = !t;
  if (t) { $('titulo').value = t.titulo; $('prazo').value = t.prazo; $('prioridade').value = t.prioridade; $('titulo').focus(); }
}

$('form').addEventListener('submit', ev => {
  ev.preventDefault();
  const titulo = $('titulo').value.trim(), prazo = $('prazo').value, prioridade = $('prioridade').value;
  let erro = '';
  if (!titulo) erro = 'Escreva o nome da tarefa.';
  else if (titulo.length > 200) erro = 'Use no máximo 200 caracteres.';
  else if ($('prazo').validity.badInput || !dataValida(prazo)) erro = 'Indique uma data completa e válida.';
  $('erro').textContent = erro;
  if (erro) return;
  const dados = { titulo, prazo, prioridade };
  const novas = emEdicao
    ? tarefas.map(t => t.id === emEdicao ? { ...t, ...dados } : t)
    : [...tarefas, { id: Date.now().toString(36) + Math.random().toString(36).slice(2), feita: false, ...dados }];
  if (guardar(novas)) editar(null);
});

$('cancelar').onclick = () => editar(null);
$('pesquisa').oninput = desenhar;
document.querySelectorAll('[data-filtro]').forEach(b => b.onclick = () => {
  filtro = b.dataset.filtro;
  document.querySelectorAll('[data-filtro]').forEach(x => x.setAttribute('aria-pressed', x === b));
  desenhar();
});
$('nao').onclick = () => $('confirmar').close();
$('sim').onclick = () => {
  if (guardar(tarefas.filter(t => t.id !== aEliminar)) && emEdicao === aEliminar) editar(null);
  $('confirmar').close();
};
// Manter duas janelas abertas sincronizadas
addEventListener('storage', e => { if (e.key === CHAVE || e.key === null) { carregar(); desenhar(); } });

// Botão de instalação: só aparece se o navegador o suportar
let convite = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e; $('instalar').hidden = false; });
$('instalar').onclick = async () => { $('instalar').hidden = true; if (convite) await convite.prompt(); convite = null; };
addEventListener('appinstalled', () => { $('instalar').hidden = true; });

carregar();
desenhar();

// Service worker (a pré-visualização não tem manifest, por isso não o regista)
if ('serviceWorker' in navigator && document.querySelector('link[rel=manifest]')) {
  navigator.serviceWorker.register('./sw.js', { scope: './' })
    .catch(() => avisar('O modo offline não pôde ser activado. Abra a aplicação por HTTPS.'));
}
