const usernameInput = document.getElementById('username');
if (usernameInput) {
    usernameInput.value = localStorage.getItem('username') || '';
    usernameInput.addEventListener('input', (e) => localStorage.setItem('username', e.target.value));
}
function updateClock() {
    const now = new Date();
    
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    
    const dayName = days[now.getDay()];
    const monthName = months[now.getMonth()];
    const year = String(now.getFullYear());
    const dateNum = String(now.getDate());
    
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    
    const datetimeStr = `${dayName}, ${monthName} ${dateNum}, ${year} | ${hours}:${minutes}:${seconds}`;
    
    const datetimeEl = document.getElementById('datetime');
    if (datetimeEl) {
        datetimeEl.innerText = datetimeStr;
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
                    alert('focus time is over!'); 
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
// Function to change theme and save configuration
function changeTheme(themeName) {
  document.documentElement.setAttribute('data-theme', themeName);
  localStorage.setItem('selectedTheme', themeName);
}

// Automatically apply the saved theme when the page loads
document.addEventListener('DOMContentLoaded', () => {
  const savedTheme = localStorage.getItem('selectedTheme') || 'color1';
  changeTheme(savedTheme);
});
// Overwrite function to force English Date and Greetings
function updateDateTimeEnglish() {
    const now = new Date();
    
    // English arrays for Days and Months
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    
    const dayName = days[now.getDay()];
    const dateNum = String(now.getDate());
    const monthName = months[now.getMonth()];
    const year = String(now.getFullYear());
    
    // Format Time: HH:MM:SS
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    
    // PERBAIKAN TOTAL BARIS 172: Menggabungkan semua variabel teks murni secara dinamis
    const finalDateTimeString = `${dayName}, ${monthName} ${dateNum}, ${year} | ${hours}:${minutes}:${seconds}`;
    
    // Find the element and change the text
    const datetimeEl = document.getElementById('datetime');
    if (datetimeEl) {
        datetimeEl.innerText = finalDateTimeString;
    }
    
    // Automatically force the greeting text below it to English based on hour
    const greetingElement = document.querySelector('h1');
    if (greetingElement) {
        const currentHour = now.getHours();
        if (currentHour >= 5 && currentHour < 12) {
            greetingElement.innerText = "Good Morning!";
        } else if (currentHour >= 12 && currentHour < 17) {
            greetingElement.innerText = "Good Afternoon!";
        } else if (currentHour >= 17 && currentHour < 21) {
            greetingElement.innerText = "Good Evening!";
        } else {
            greetingElement.innerText = "Good Night!";
        }
    }
}

updateDateTimeEnglish();

// Set interval to update clock and greeting every 1 second
setInterval(updateDateTimeEnglish, 1000);

// Function to dynamically spawn floating motivational particles
function createMotivationalParticles() {
    const container = document.querySelector('.particle-container');
    if (!container) return;

    const particle = document.createElement('div');
    particle.classList.add('ambient-particle');

    // Randomize particle size, speed, and position
    const size = Math.random() * 8 + 4; 
    const startX = Math.random() * 100; 
    const duration = Math.random() * 5 + 4; 

    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    particle.style.left = `${startX}%`;
    particle.style.animationDuration = `${duration}s`;

    container.appendChild(particle);

    // Remove particle after animation finished
    setTimeout(() => {
        particle.remove();
    }, duration * 1000);
}

// Start generating particles safely after the DOM is fully interactive
window.addEventListener('DOMContentLoaded', () => {
    setInterval(createMotivationalParticles, 400);
});