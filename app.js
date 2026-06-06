// ── State ──
let tasks = [];
let editingId = null;
let selectedPriority = 'Low';

// ── Status cycle: To Do → In Progress → Done → To Do ──
const STATUS_CYCLE = { 'To Do': 'In Progress', 'In Progress': 'Done', 'Done': 'To Do' };

function cycleStatus(id) {
  const t = tasks.find(x => x.id === id);
  if (!t) return;
  t.status = STATUS_CYCLE[t.status];
  renderTasks();
}

// ── Load from data.json ──
async function loadTasks() {
  try {
    const res = await fetch('data.json');
    tasks = await res.json();
  } catch {
    // Fallback nếu không chạy qua server
    tasks = [
      { id: 1, task: "Go to gym",           priority: "High",   status: "To Do" },
      { id: 2, task: "Read a book",          priority: "Low",    status: "Done" },
      { id: 3, task: "Go to market",         priority: "Medium", status: "In Progress" },
      { id: 4, task: "Write project report", priority: "High",   status: "To Do" },
      { id: 5, task: "Call dentist",         priority: "Medium", status: "To Do" }
    ];
  }
  renderTasks();
}

// ── Render ──
function renderTasks() {
  const list = document.getElementById('task-list');
  if (tasks.length === 0) {
    list.innerHTML = '<div class="empty-msg">No tasks yet. Click "+ Add Task" to begin!</div>';
    return;
  }
  list.innerHTML = tasks.map(t => taskHTML(t)).join('');
}

function taskHTML(t) {
  const prioClass = { High: 'priority-high', Medium: 'priority-medium', Low: 'priority-low' }[t.priority] || '';
  const statusClass = { Done: 'status-done', 'In Progress': 'status-in-progress', 'To Do': 'status-todo' }[t.status] || '';
  const icon = t.status === 'In Progress'
    ? '<div class="spin-icon"></div>'
    : t.status === 'Done'
      ? '<div class="circle-icon"></div>'
      : '<div class="empty-icon"></div>';

  return `
    <div class="task-item" id="task-${t.id}">
      <div class="task-info">
        <div class="task-label">Task</div>
        <div class="task-name">${escHtml(t.task)}</div>
      </div>
      <div class="priority-info">
        <div class="priority-label">Priority</div>
        <div class="priority-value ${prioClass}">${t.priority}</div>
      </div>
      <span class="status-badge ${statusClass}" onclick="cycleStatus(${t.id})" title="Click để đổi trạng thái">${t.status}</span>
      ${icon}
      <div class="task-actions">
        <button class="btn-icon" onclick="editTask(${t.id})" title="Edit">
          <svg viewBox="0 0 24 24" fill="none" stroke="#6c5ce7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
        </button>
        <button class="btn-icon" onclick="deleteTask(${t.id})" title="Delete">
          <svg viewBox="0 0 24 24" fill="none" stroke="#e74c3c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
            <path d="M10 11v6"/><path d="M14 11v6"/>
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
          </svg>
        </button>
      </div>
    </div>`;
}

function escHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// ── Modal ──
function openModal(id) {
  editingId = id || null;
  const input = document.getElementById('task-input');
  const title = document.getElementById('modal-title');
  resetError();

  if (editingId) {
    const t = tasks.find(x => x.id === editingId);
    input.value = t.task;
    selectPriorityByValue(t.priority);
    title.textContent = 'Edit Task';
    document.querySelector('.btn-add-submit').textContent = 'Save';
  } else {
    input.value = '';
    selectPriorityByValue('Low');
    title.textContent = 'Add Task';
    document.querySelector('.btn-add-submit').textContent = 'Add';
  }

  document.getElementById('modal-overlay').classList.add('active');
  input.focus();
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('active');
  editingId = null;
  resetError();
}

// Đóng khi click vùng tối bên ngoài
document.getElementById('modal-overlay').addEventListener('click', function (e) {
  if (e.target === this) closeModal();
});

// ── Priority ──
function selectPriority(btn) {
  document.querySelectorAll('#priority-group .priority-btn').forEach(b => {
    b.className = 'priority-btn';
  });
  selectedPriority = btn.dataset.p;
  btn.classList.add('selected-' + selectedPriority.toLowerCase());
}

function selectPriorityByValue(val) {
  selectedPriority = val;
  document.querySelectorAll('#priority-group .priority-btn').forEach(b => {
    b.className = 'priority-btn';
    if (b.dataset.p === val) b.classList.add('selected-' + val.toLowerCase());
  });
}

// ── Validate ──
function validate(val) {
  const errEl = document.getElementById('task-error');
  if (!val.trim()) {
    errEl.textContent = 'Task name cannot be empty.';
    errEl.style.display = 'block';
    return false;
  }
  if (val.trim().length > 100) {
    errEl.textContent = 'Task name must not exceed 100 characters.';
    errEl.style.display = 'block';
    return false;
  }
  errEl.style.display = 'none';
  return true;
}

function resetError() {
  document.getElementById('task-error').style.display = 'none';
}

// ── Submit ──
function submitTask() {
  const val = document.getElementById('task-input').value;
  if (!validate(val)) return;

  if (editingId) {
    const t = tasks.find(x => x.id === editingId);
    t.task = val.trim();
    t.priority = selectedPriority;
  } else {
    const newId = tasks.length ? Math.max(...tasks.map(t => t.id)) + 1 : 1;
    tasks.push({ id: newId, task: val.trim(), priority: selectedPriority, status: 'To Do' });
  }
  renderTasks();
  closeModal();
}

// ── Edit / Delete ──
function editTask(id) { openModal(id); }

function deleteTask(id) {
  if (confirm('Delete this task?')) {
    tasks = tasks.filter(t => t.id !== id);
    renderTasks();
  }
}

// ── Live validation ──
document.getElementById('task-input').addEventListener('input', function () {
  if (document.getElementById('task-error').style.display === 'block') {
    validate(this.value);
  }
});

// ── Init ──
loadTasks();