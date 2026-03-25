const STORAGE_KEY = 'todolist_app_equipe';
let tasks = [];
let currentFilter = 'all';

// DOM elements
const tasksContainer = document.getElementById('tasksContainer');
const newTaskInput = document.getElementById('newTaskInput');
const addBtn = document.getElementById('addTaskBtn');
const pendingCountSpan = document.getElementById('pendingCount');

// ---------- DADOS INICIAIS ----------
function getDefaultTasks() {
  const defaultItems = [
    "Andar de Bike", "Tocar violão", "Atividade Web II", "Lanchar",
    "Treino de perna", "Gravar música nova", "Salvar gatinho na árvore",
    "Apagar incêncio"
  ];
  const completedMap = {
    "Lanches": true,
    "Kit de primeiros socorros": true,
    "Garrafa de água": true,
    "Álcool gel": true,
    "Saco de dormir": true
  };
  const base = Date.now();
  return defaultItems.map((text, idx) => ({
    id: base + idx + Math.floor(Math.random() * 100000),
    text: text,
    completed: completedMap[text] || false
  }));
}

// ---------- LOCALSTORAGE ----------
function loadTasksFromStorage() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        tasks = parsed;
        return;
      }
    } catch(e) { console.warn(e); }
  }
  tasks = getDefaultTasks();
  saveTasksToStorage();
}

function saveTasksToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function updatePendingCount() {
  const pending = tasks.filter(t => !t.completed).length;
  pendingCountSpan.innerText = `${pending} ${pending === 1 ? 'pendente' : 'pendentes'}`;
}

function renderTasks() {
  let filtered = [];
  if (currentFilter === 'all') filtered = [...tasks];
  else if (currentFilter === 'pending') filtered = tasks.filter(t => !t.completed);
  else filtered = tasks.filter(t => t.completed);

  while (tasksContainer.firstChild) tasksContainer.removeChild(tasksContainer.firstChild);

  if (filtered.length === 0) {
    const emptyDiv = document.createElement('div');
    emptyDiv.className = "flex flex-col items-center justify-center py-16 text-gray-400 text-sm italic gap-2";
    let msg = '';
    if (currentFilter === 'pending') msg = '📭 Nenhuma tarefa pendente';
    else if (currentFilter === 'completed') msg = '🎉 Nenhuma tarefa concluída ainda';
    else msg = '✏️ Adicione sua primeira tarefa usando o campo acima';
    emptyDiv.innerHTML = `<i class="far fa-sticky-note text-3xl mb-2 text-blue-200"></i><span>${msg}</span>`;
    tasksContainer.appendChild(emptyDiv);
    updatePendingCount();
    return;
  }

  filtered.forEach(task => {
    const row = document.createElement('div');
    row.className = "task-row flex items-start gap-3 py-3 px-4 border-b border-gray-100 transition-all group hover:bg-white";

    const circleBtn = document.createElement('button');
    circleBtn.className = `check-circle w-6 h-6 rounded-full flex items-center justify-center transition-all mt-0.5 focus:outline-none ${
      task.completed 
        ? 'bg-blue-600 border-0 text-white shadow-sm' 
        : 'border-2 border-gray-300 bg-white hover:border-blue-400'
    }`;
    circleBtn.setAttribute('aria-label', task.completed ? 'Desmarcar' : 'Concluir');
    
    if (task.completed) {
      const icon = document.createElement('i');
      icon.className = 'fas fa-check text-[11px]';
      circleBtn.appendChild(icon);
    } else {
      const span = document.createElement('span');
      span.className = 'w-2 h-2';
      circleBtn.appendChild(span);
    }

    const textSpan = document.createElement('span');
    textSpan.className = `flex-1 text-[15px] leading-relaxed task-text ${task.completed ? 'line-through text-gray-400' : 'text-gray-800 font-normal'}`;
    textSpan.innerText = task.text;

    const deleteBtn = document.createElement('button');
    deleteBtn.className = "text-gray-400 hover:text-blue-600 transition-all p-1 rounded-full opacity-60 group-hover:opacity-100 focus:outline-none";
    deleteBtn.setAttribute('aria-label', 'Excluir tarefa');
    const trash = document.createElement('i');
    trash.className = "fas fa-trash-alt text-sm";
    deleteBtn.appendChild(trash);

    row.appendChild(circleBtn);
    row.appendChild(textSpan);
    row.appendChild(deleteBtn);

    circleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleComplete(task.id);
    });
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteTask(task.id);
    });

    tasksContainer.appendChild(row);
  });
  updatePendingCount();
}

function toggleComplete(id) {
  const idx = tasks.findIndex(t => t.id === id);
  if (idx !== -1) {
    tasks[idx].completed = !tasks[idx].completed;
    saveTasksToStorage();
    renderTasks();
  }
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasksToStorage();
  renderTasks();
}

function addNewTask() {
  const raw = newTaskInput.value.trim();
  if (raw === "") {
    alert("Por favor, digite uma tarefa válida.");
    return;
  }
  const newItem = {
    id: Date.now() + Math.floor(Math.random() * 1000000),
    text: raw,
    completed: false
  };
  tasks.push(newItem);
  saveTasksToStorage();
  newTaskInput.value = "";
  if (currentFilter === 'completed') {
    currentFilter = 'all';
    highlightActiveFilter('all');
  }
  renderTasks();
  setTimeout(() => {
    if (tasksContainer.lastChild) {
      tasksContainer.lastChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, 50);
}

function setFilter(value) {
  currentFilter = value;
  renderTasks();
  highlightActiveFilter(value);
}

function highlightActiveFilter(active) {
  const btns = document.querySelectorAll('.filter-btn');
  btns.forEach(btn => {
    const val = btn.getAttribute('data-filter');
    if (val === active) {
      btn.classList.add('filter-active');
      btn.classList.remove('bg-gray-100', 'text-gray-700');
    } else {
      btn.classList.remove('filter-active');
      btn.classList.add('bg-transparent', 'text-gray-700');
    }
  });
}

function bindEvents() {
  addBtn.addEventListener('click', addNewTask);
  newTaskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addNewTask();
  });
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const filterVal = btn.getAttribute('data-filter');
      if (filterVal === 'all') setFilter('all');
      else if (filterVal === 'pending') setFilter('pending');
      else if (filterVal === 'completed') setFilter('completed');
    });
  });
}

function init() {
  loadTasksFromStorage();
  currentFilter = 'all';
  bindEvents();
  highlightActiveFilter('all');
  renderTasks();
}

// Inicialização após o DOM carregado (recomendado)
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}