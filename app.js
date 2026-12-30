const STORAGE_KEY = "faten_todo_tasks_v1";

const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const todoList = document.getElementById("todoList");
const emptyState = document.getElementById("emptyState");
const remainingCount = document.getElementById("remainingCount");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");
const filterButtons = document.querySelectorAll(".filter-btn");

let tasks = loadTasks();
let currentFilter = "all";

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function getFilteredTasks() {
  if (currentFilter === "active") {
    return tasks.filter((task) => !task.completed);
  }
  if (currentFilter === "completed") {
    return tasks.filter((task) => task.completed);
  }
  return tasks;
}

function renderTasks() {
  const visibleTasks = getFilteredTasks();
  todoList.innerHTML = "";

  visibleTasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = `todo-item${task.completed ? " completed" : ""}`;
    li.dataset.id = task.id;

    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;

    const span = document.createElement("span");
    span.className = "todo-text";
    span.textContent = task.text;

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.setAttribute("aria-label", "حذف المهمة");
    deleteBtn.textContent = "✕";

    label.append(checkbox, span);
    li.append(label, deleteBtn);
    todoList.appendChild(li);
  });

  emptyState.classList.toggle("show", visibleTasks.length === 0);

  const activeCount = tasks.filter((task) => !task.completed).length;
  remainingCount.textContent = `${activeCount} المهام المتبقية`;
  clearCompletedBtn.disabled = !tasks.some((task) => task.completed);
}

todoForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = todoInput.value.trim();
  if (!text) return;

  tasks.unshift({
    id: Date.now().toString(),
    text,
    completed: false,
  });

  saveTasks();
  renderTasks();
  todoInput.value = "";
  todoInput.focus();
});

todoList.addEventListener("change", (event) => {
  if (!event.target.matches('input[type="checkbox"]')) return;
  const item = event.target.closest(".todo-item");
  if (!item) return;

  const task = tasks.find((t) => t.id === item.dataset.id);
  if (!task) return;

  task.completed = event.target.checked;
  saveTasks();
  renderTasks();
});

todoList.addEventListener("click", (event) => {
  const deleteBtn = event.target.closest(".delete-btn");
  if (!deleteBtn) return;

  const item = deleteBtn.closest(".todo-item");
  if (!item) return;

  tasks = tasks.filter((t) => t.id !== item.dataset.id);
  saveTasks();
  renderTasks();
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    currentFilter = btn.dataset.filter;
    filterButtons.forEach((b) => b.classList.toggle("active", b === btn));
    renderTasks();
  });
});

clearCompletedBtn.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  renderTasks();
});

renderTasks();
