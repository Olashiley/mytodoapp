const STORAGE_KEY = 'simple-todo-list';

let todos = [];
let currentFilter = 'all';

const form = document.querySelector('form');
const input = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
const taskCount = document.getElementById('task-count');
const taskSummary = document.getElementById('task-summary');
const taskStatus = document.getElementById('task-status');
const clearCompletedBtn = document.getElementById('clear-completed');
const filterButtons = document.querySelectorAll('.filter-btn');

function loadTodos() {
    try {
        const savedTodos = localStorage.getItem(STORAGE_KEY);
        return savedTodos ? JSON.parse(savedTodos) : [];
    } catch (error) {
        console.warn('Could not read tasks from localStorage:', error);
        return [];
    }
}

function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function createTask(text) {
    return {
        id: Date.now() + Math.random().toString(16).slice(2),
        text,
        completed: false
    };
}

function getVisibleTodos() {
    if (currentFilter === 'active') {
        return todos.filter((todo) => !todo.completed);
    }

    if (currentFilter === 'completed') {
        return todos.filter((todo) => todo.completed);
    }

    return todos;
}

function updateCounter() {
    const remaining = todos.filter((todo) => !todo.completed).length;
    taskCount.textContent = remaining;
    taskSummary.textContent = remaining === 1 ? 'task left' : 'tasks left';
    taskStatus.textContent = `${remaining} ${remaining === 1 ? 'task' : 'tasks'} remaining`;
}

function renderTodos() {
    const visibleTodos = getVisibleTodos();

    if (visibleTodos.length === 0) {
        taskList.innerHTML = `
            <li class="rounded-2xl border border-dashed border-white/10 bg-slate-800/30 px-4 py-6 text-center text-sm text-slate-400">
                No tasks here yet. Add one above.
            </li>
        `;
        updateCounter();
        return;
    }

    taskList.innerHTML = '';

    visibleTodos.forEach((todo) => {
        const item = document.createElement('li');
        item.className = 'group flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-800/50 px-4 py-4 transition hover:border-violet-400/40';

        item.innerHTML = `
            <button type="button" class="toggle-btn flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-slate-500 transition hover:border-violet-400 ${todo.completed ? 'bg-emerald-500 border-emerald-500 text-xs font-bold text-slate-950' : ''}" aria-label="Toggle ${todo.text}">
                ${todo.completed ? '&#10003;' : ''}
            </button>
            <span class="flex-1 text-sm ${todo.completed ? 'text-slate-500 line-through' : 'text-slate-200'}">${todo.text}</span>
            <button type="button" class="delete-btn text-slate-600 opacity-0 transition hover:text-rose-400 group-hover:opacity-100" aria-label="Delete ${todo.text}">&times;</button>
        `;

        item.querySelector('.toggle-btn').addEventListener('click', () => toggleTodo(todo.id));
        item.querySelector('.delete-btn').addEventListener('click', () => deleteTodo(todo.id));
        taskList.appendChild(item);
    });

    updateCounter();
}

function toggleTodo(id) {
    todos = todos.map((todo) => (todo.id === id ? { ...todo, completed: !todo.completed } : todo));
    saveTodos();
    renderTodos();
}

function deleteTodo(id) {
    todos = todos.filter((todo) => todo.id !== id);
    saveTodos();
    renderTodos();
}

function clearCompletedTodos() {
    todos = todos.filter((todo) => !todo.completed);
    saveTodos();
    renderTodos();
}

function setActiveFilter(button) {
    filterButtons.forEach((btn) => {
        const isActive = btn === button;
        btn.classList.toggle('bg-violet-500/20', isActive);
        btn.classList.toggle('text-violet-300', isActive);
        btn.classList.toggle('text-slate-400', !isActive);
        btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
}

form.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = input.value.trim();

    if (!text) {
        return;
    }

    todos.unshift(createTask(text));
    saveTodos();
    input.value = '';
    renderTodos();
});

filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
        currentFilter = button.dataset.filter;
        setActiveFilter(button);
        renderTodos();
    });
});

clearCompletedBtn.addEventListener('click', clearCompletedTodos);

async function initializeApp() {
    await new Promise((resolve) => setTimeout(resolve, 0));
    todos = loadTodos();

    if (todos.length === 0) {
        todos = [
            createTask('Review project brief'),
            createTask('Plan the week ahead'),
            createTask('Read 20 pages')
        ];
        saveTodos();
    }

    setActiveFilter(document.querySelector('.filter-btn[data-filter="all"]'));
    renderTodos();
}

initializeApp();
