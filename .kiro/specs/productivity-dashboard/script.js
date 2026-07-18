const usernameInput = document.getElementById('username');
if (usernameInput) {
    usernameInput.value = localStorage.getItem('username') || '';
    usernameInput.addEventListener('input', (e) => localStorage.setItem('username', e.target.value));
}
function updateClock() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const datetimeEl = document.getElementById('datetime');
    if (datetimeEl) {
        datetimeEl.innerText = `${now.toLocaleDateString('id-ID', options)} | ${now.toLocaleTimeString('id-ID')}`;
    }
    const hrs = now.getHours();
    let greet = "Selamat Malam";
    if (hrs < 12) greet = "Selamat Pagi";
    else if (hrs < 15) greet = "Selamat Siang";
    else if (hrs < 18) greet = "Selamat Sore";
    const name = localStorage.getItem('username') || '';
    const greetingEl = document.getElementById('greeting');
    if (greetingEl) {
        greetingEl.innerText = `${greet}${name ? ', ' + name : ''}!`;
    }
}
setInterval(updateClock, 1000);
updateClock();
let timer, timeLeft = 1500, isRunning = false;
const display = document.getElementById('timer-display');
const timerInput = document.getElementById('timer-input');
function updateTimerDisplay() {
    if (display) {
        const min = String(Math.floor(timeLeft / 60)).padStart(2, '0');
        const sec = String(timeLeft % 60).padStart(2, '0');
        display.innerText = `${min}:${sec}`;
    }
}
if (timerInput) {
    timerInput.addEventListener('change', () => { 
        if(!isRunning) { timeLeft = timerInput.value * 60; updateTimerDisplay(); } 
    });
}
const btnStart = document.getElementById('btn-start');
if (btnStart) {
    btnStart.addEventListener('click', () => {
        if (!isRunning) {
            isRunning = true;
            timer = setInterval(() => { 
                timeLeft--; 
                updateTimerDisplay(); 
                if(timeLeft<=0) { 
                    clearInterval(timer); 
                    isRunning=false; 
                    alert('Waktu fokus selesai!'); 
                } 
            }, 1000);
        }
    });
}
const btnStop = document.getElementById('btn-stop');
if (btnStop) {
    btnStop.addEventListener('click', () => { clearInterval(timer); isRunning = false; });
}
const btnReset = document.getElementById('btn-reset');
if (btnReset) {
    btnReset.addEventListener('click', () => { 
        clearInterval(timer); 
        isRunning = false; 
        timeLeft = (timerInput ? timerInput.value : 25) * 60; 
        updateTimerDisplay(); 
    });
}
let todos = JSON.parse(localStorage.getItem('todos')) || [];
function saveTodos() { localStorage.setItem('todos', JSON.stringify(todos)); renderTodos(); }
function renderTodos() {
    const list = document.getElementById('todo-list');
    if (!list) return;
    list.innerHTML = '';
    todos.forEach((todo, idx) => {
        const li = document.createElement('li');
        li.innerHTML = `
            <span class="${todo.done ? 'done' : ''}" style="cursor:pointer;" onclick="toggleTodo(${idx})">${todo.text}</span>
            <div>
                <button class="btn btn-neutral btn-sm" onclick="editTodo(${idx})">✏️</button>
                <button class="btn btn-danger btn-sm" onclick="deleteTodo(${idx})">🗑️</button>
            </div>
        `;
        list.appendChild(li);
    });
}
const btnAddTodo = document.getElementById('btn-add-todo');
if (btnAddTodo) {
    btnAddTodo.addEventListener('click', () => {
        const todoInput = document.getElementById('todo-input');
        const text = todoInput ? todoInput.value.trim() : '';
        if(text) { todos.push({text, done: false}); if(todoInput) todoInput.value=''; saveTodos(); }
    });
}
window.toggleTodo = (idx) => { todos[idx].done = !todos[idx].done; saveTodos(); };
window.deleteTodo = (idx) => { todos.splice(idx, 1); saveTodos(); };
window.editTodo = (idx) => { const newText = prompt('Edit tugas:', todos[idx].text); if(newText) { todos[idx].text = newText; saveTodos(); } };
const btnSort = document.getElementById('btn-sort');
if (btnSort) {
    btnSort.addEventListener('click', () => { todos.sort((a,b) => a.text.localeCompare(b.text)); saveTodos(); });
}
renderTodos();
let links = JSON.parse(localStorage.getItem('quicklinks')) || [];
function saveLinks() { localStorage.setItem('quicklinks', JSON.stringify(links)); renderLinks(); }
function renderLinks() {
    const container = document.getElementById('links-container');
    if (!container) return;
    container.innerHTML = '';
    links.forEach((l, idx) => {
        const div = document.createElement('div');
        div.className = 'link-btn';
        div.innerHTML = `
            <a href="${l.url}" target="_blank" style="color:white;text-decoration:none;">🌐 ${l.name}</a>
            <span style="cursor:pointer;color:var(--danger)" onclick="deleteLink(${idx})">×</span>
        `;
        container.appendChild(div);
    });
}
const btnAddLink = document.getElementById('btn-add-link');
if (btnAddLink) {
    btnAddLink.addEventListener('click', () => {
        const linkName = document.getElementById('link-name');
        const linkUrl = document.getElementById('link-url');
        const name = linkName ? linkName.value.trim() : '';
        const url = linkUrl ? linkUrl.value.trim() : '';
        if(name && url) { 
            links.push({name, url}); 
            if(linkName) linkName.value=''; 
            if(linkUrl) linkUrl.value=''; 
            saveLinks(); 
        }
    });
}
window.deleteLink = (idx) => { links.splice(idx, 1); saveLinks(); };
renderLinks();