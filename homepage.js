// Homepage - Simple To Do List (pure JS, no frameworks)

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("todo-form");
  const input = document.getElementById("todo-input");
  const priorityInput = document.getElementById("todo-priority");
  const list = document.getElementById("todo-list");
  const emptyMessage = document.getElementById("todo-empty");
  const countLabel = document.getElementById("todo-count");
  const clearCompletedBtn = document.getElementById("todo-clear-completed");
  const filterButtons = document.querySelectorAll(".todo-filter-btn");

  const STORAGE_KEY = "homepage-todos";
  const PRIORITIES = ["low", "medium", "high", "crucial"];
  const PRIORITY_ORDER = { crucial: 0, high: 1, medium: 2, low: 3 };

  let todos = loadTodos();
  let currentFilter = "all";

  function loadTodos() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return Array.isArray(saved)
        ? saved.map((todo) => ({
            ...todo,
            priority: PRIORITIES.includes(todo.priority)
              ? todo.priority
              : "medium",
          }))
        : [];
    } catch {
      return [];
    }
  }

  function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  function getVisibleTodos() {
    const visible =
      currentFilter === "active"
        ? todos.filter((todo) => !todo.done)
        : currentFilter === "completed"
          ? todos.filter((todo) => todo.done)
          : [...todos];

    return visible.sort(
      (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
    );
  }

  function render() {
    const visible = getVisibleTodos();
    list.innerHTML = "";

    visible.forEach((todo) => {
      const item = document.createElement("li");
      item.className = "todo-item" + (todo.done ? " completed" : "");

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = todo.done;
      checkbox.setAttribute("aria-label", "Mark task as done: " + todo.text);
      checkbox.addEventListener("change", () => {
        todo.done = checkbox.checked;
        saveTodos();
        render();
      });

      const text = document.createElement("span");
      text.className = "todo-text";
      text.textContent = todo.text;

      const priority = document.createElement("span");
      priority.className = "todo-priority todo-priority-" + todo.priority;
      priority.textContent =
        todo.priority.charAt(0).toUpperCase() + todo.priority.slice(1);

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "todo-delete-btn";
      deleteBtn.setAttribute("aria-label", "Delete task: " + todo.text);
      deleteBtn.innerHTML = '<i class="fa-solid fa-trash" aria-hidden="true"></i>';
      deleteBtn.addEventListener("click", () => {
        todos = todos.filter((t) => t !== todo);
        saveTodos();
        render();
      });

      item.append(checkbox, text, priority, deleteBtn);
      list.appendChild(item);
    });

    const remaining = todos.filter((t) => !t.done).length;
    countLabel.textContent =
      remaining + (remaining === 1 ? " task left" : " tasks left");

    emptyMessage.style.display = visible.length === 0 ? "block" : "none";
    emptyMessage.textContent =
      todos.length === 0
        ? "No tasks yet. Add your first one above."
        : "No tasks in this filter.";
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;

    todos.push({ text, done: false, priority: priorityInput.value });
    saveTodos();
    render();

    input.value = "";
    input.focus();
  });

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      currentFilter = button.dataset.filter;
      filterButtons.forEach((b) => b.classList.remove("active"));
      button.classList.add("active");
      render();
    });
  });

  clearCompletedBtn.addEventListener("click", () => {
    todos = todos.filter((t) => !t.done);
    saveTodos();
    render();
  });

  render();
});
