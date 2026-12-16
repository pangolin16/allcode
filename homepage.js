import { auth, db } from "./auth/google-auth.js";
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from "https://www.gstatic.com/firebasejs/11.8.1/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.8.1/firebase-auth.js";

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("todo-form");
  const input = document.getElementById("todo-input");
  const priorityInput = document.getElementById("todo-priority");
  const list = document.getElementById("todo-list");
  const emptyMessage = document.getElementById("todo-empty");
  const countLabel = document.getElementById("todo-count");
  const clearCompletedBtn = document.getElementById("todo-clear-completed");
  const filterButtons = document.querySelectorAll(".todo-filter-btn");
  const exportBtn = document.getElementById("todo-export");
  const importBtn = document.getElementById("todo-import");
  const cloudStatus = document.getElementById("todo-cloud-status");

  const STORAGE_KEY = "homepage-todos";
  const CLOUD_COLLECTION = "ToDoList";
  const CLOUD_DOCUMENT = "todoDec";
  const PRIORITIES = ["low", "medium", "high", "crucial"];
  const PRIORITY_ORDER = { crucial: 0, high: 1, medium: 2, low: 3 };

  let todos = loadTodos();
  let currentFilter = "all";
  let isSignedIn = false;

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

  function setCloudStatus(message, isError = false) {
    cloudStatus.textContent = message;
    cloudStatus.classList.toggle("error", isError);
  }

  function normalizeCloudTodos(value) {
    if (!Array.isArray(value)) {
      throw new Error("The cloud task data is not in the expected format.");
    }

    return value
      .filter((todo) => todo && typeof todo.text === "string")
      .map((todo) => ({
        text: todo.text,
        done: Boolean(todo.done),
        priority: PRIORITIES.includes(todo.priority) ? todo.priority : "medium",
      }));
  }

  async function importTodosFromCloud(confirmReplace = false) {
    if (!auth.currentUser) {
      setCloudStatus("Sign in to import tasks.", true);
      return;
    }

    if (
      confirmReplace &&
      todos.length > 0 &&
      !window.confirm("Importing will replace your current local tasks. Continue?")
    ) {
      return;
    }

    importBtn.disabled = true;
    setCloudStatus("Importing tasks...");
    try {
      const taskDoc = await getDoc(doc(db, CLOUD_COLLECTION, CLOUD_DOCUMENT));
      if (!taskDoc.exists()) {
        setCloudStatus("No exported tasks found in the cloud.");
        return;
      }

      todos = normalizeCloudTodos(taskDoc.data().todos);
      saveTodos();
      render();
      setCloudStatus(`Imported ${todos.length} task${todos.length === 1 ? "" : "s"}.`);
    } catch (error) {
      console.error("Failed to import tasks from Firebase:", error);
      setCloudStatus(`Import failed: ${error.message}`, true);
    } finally {
      importBtn.disabled = !isSignedIn;
    }
  }

  async function exportTodosToCloud() {
    if (!auth.currentUser) {
      setCloudStatus("Sign in to export tasks.", true);
      return;
    }

    exportBtn.disabled = true;
    setCloudStatus("Exporting tasks...");
    try {
      await setDoc(doc(db, CLOUD_COLLECTION, CLOUD_DOCUMENT), {
        todos,
        updatedAt: serverTimestamp(),
      });
      setCloudStatus(`Exported ${todos.length} task${todos.length === 1 ? "" : "s"}.`);
    } catch (error) {
      console.error("Failed to export tasks to Firebase:", error);
      setCloudStatus(`Export failed: ${error.message}`, true);
    } finally {
      exportBtn.disabled = !isSignedIn;
    }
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

  exportBtn.addEventListener("click", exportTodosToCloud);
  importBtn.addEventListener("click", () => importTodosFromCloud(true));

  onAuthStateChanged(auth, (user) => {
    isSignedIn = Boolean(user);
    exportBtn.disabled = !isSignedIn;
    importBtn.disabled = !isSignedIn;

    if (user) {
      setCloudStatus("Signed in. Tasks are stored locally until exported.");
      if (todos.length === 0) {
        importTodosFromCloud();
      }
    } else {
      setCloudStatus("Sign in with the account button to import or export tasks.");
    }
  });

  render();
});
