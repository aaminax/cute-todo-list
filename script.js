const STORAGE_KEY = "cuteTodoListTasks";

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const taskCounter = document.getElementById("taskCounter");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");

let tasks = loadTasks();

function loadTasks() {
  const savedTasks = localStorage.getItem(STORAGE_KEY);

  if (!savedTasks) {
    return [];
  }

  try {
    const parsedTasks = JSON.parse(savedTasks);
    return Array.isArray(parsedTasks) ? parsedTasks : [];
  } catch (error) {
    console.error("Could not read saved tasks:", error);
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function updateCounter() {
  const remainingTasks = tasks.filter((task) => !task.completed).length;

  if (remainingTasks === 0) {
    if (tasks.length === 0) {
      taskCounter.textContent = "Nothing to do! Enjoy your day ♡";
    } else {
      taskCounter.textContent = "All done for now ♡";
    }
    return;
  }

  taskCounter.textContent = `${remainingTasks} little things left ♡`;
}

function renderTasks() {
  taskList.innerHTML = "";

  if (tasks.length === 0) {
    emptyState.hidden = false;
    clearCompletedBtn.disabled = true;
    updateCounter();
    return;
  }

  emptyState.hidden = true;
  clearCompletedBtn.disabled = tasks.every((task) => !task.completed);

  tasks.forEach((task) => {
    const listItem = document.createElement("li");
    listItem.className = `task-item ${task.completed ? "completed" : ""}`;
    listItem.dataset.id = task.id;

    listItem.innerHTML = `
      <label class="task-check" aria-label="Mark task complete">
        <input type="checkbox" ${task.completed ? "checked" : ""} />
      </label>
      <span class="task-text">${escapeHtml(task.text)}</span>
      <div class="task-actions">
        <button type="button" class="edit-btn" aria-label="Edit task">✎</button>
        <button type="button" class="delete-btn" aria-label="Delete task">♡</button>
      </div>
    `;

    taskList.appendChild(listItem);
  });

  updateCounter();
}

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function addTask(taskText) {
  const trimmedText = taskText.trim();

  if (!trimmedText) {
    taskInput.focus();
    return;
  }

  tasks.unshift({
    id: Date.now() + Math.random(),
    text: trimmedText,
    completed: false,
  });

  saveTasks();
  renderTasks();
  taskForm.reset();
  taskInput.focus();
}

function toggleTask(taskId) {
  tasks = tasks.map((task) => {
    if (task.id === taskId) {
      return { ...task, completed: !task.completed };
    }
    return task;
  });

  saveTasks();
  renderTasks();
}

function editTask(taskId) {
  const taskToEdit = tasks.find((task) => task.id === taskId);

  if (!taskToEdit) {
    return;
  }

  const updatedText = prompt("Edit your task ♡", taskToEdit.text);

  if (updatedText === null) {
    return;
  }

  const trimmedText = updatedText.trim();

  if (!trimmedText) {
    return;
  }

  tasks = tasks.map((task) => {
    if (task.id === taskId) {
      return { ...task, text: trimmedText };
    }
    return task;
  });

  saveTasks();
  renderTasks();
}

function deleteTask(taskId) {
  tasks = tasks.filter((task) => task.id !== taskId);
  saveTasks();
  renderTasks();
}

function clearCompletedTasks() {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  renderTasks();
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addTask(taskInput.value);
});

taskList.addEventListener("click", (event) => {
  const clickedButton = event.target.closest("button");

  if (!clickedButton) {
    return;
  }

  const taskItem = clickedButton.closest(".task-item");

  if (!taskItem) {
    return;
  }

  const taskId = Number(taskItem.dataset.id);

  if (clickedButton.classList.contains("delete-btn")) {
    deleteTask(taskId);
  }

  if (clickedButton.classList.contains("edit-btn")) {
    editTask(taskId);
  }
});

taskList.addEventListener("change", (event) => {
  const checkbox = event.target.closest('input[type="checkbox"]');

  if (!checkbox) {
    return;
  }

  const taskItem = checkbox.closest(".task-item");

  if (!taskItem) {
    return;
  }

  toggleTask(Number(taskItem.dataset.id));
});

clearCompletedBtn.addEventListener("click", clearCompletedTasks);

renderTasks();
