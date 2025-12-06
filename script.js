// Data structure for tasks
let tasks = [];

// DOM elements
const mainTaskInput = document.getElementById("mainTaskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");

// Load tasks from storage when the extension opens
loadTasks();

// Event listeners
addTaskBtn.addEventListener("click", addMainTask);
mainTaskInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") addMainTask();
});

// Generate unique ID
function generateId() {
  return Date.now() + Math.random().toString(36).substr(2, 9);
}

// Add main task
function addMainTask() {
  const text = mainTaskInput.value.trim();
  if (!text) return;

  const task = {
    id: generateId(),
    text: text,
    completed: false,
    subtasks: [],
  };

  tasks.push(task);
  mainTaskInput.value = "";
  saveTasks();
  renderTasks();
}

// Add subtask
function addSubtask(parentId, level = 1) {
  const inputId = `subtask-input-${parentId}`;
  const input = document.getElementById(inputId);
  const text = input.value.trim();

  if (!text) return;

  const subtask = {
    id: generateId(),
    text: text,
    completed: false,
    subtasks: [],
  };

  const parent = findTaskById(tasks, parentId);
  if (parent) {
    parent.subtasks.push(subtask);
    input.value = "";
    saveTasks();
    renderTasks();
  }
}

// Find task by ID (recursive)
function findTaskById(taskArray, id) {
  for (let task of taskArray) {
    if (task.id === id) return task;
    if (task.subtasks.length > 0) {
      const found = findTaskById(task.subtasks, id);
      if (found) return found;
    }
  }
  return null;
}

// Delete task
function deleteTask(id) {
  const task = findTaskById(tasks, id);
  if (!task) return;

  const taskName =
    task.text.length > 50 ? task.text.substring(0, 50) + "..." : task.text;
  const hasSubtasks = task.subtasks.length > 0;

  const message = hasSubtasks
    ? `Delete "${taskName}" and all its subtasks?`
    : `Delete "${taskName}"?`;

  if (confirm(message)) {
    tasks = deleteTaskRecursive(tasks, id);
    saveTasks();
    renderTasks();
  }
}

function deleteTaskRecursive(taskArray, id) {
  return taskArray.filter((task) => {
    if (task.id === id) return false;
    if (task.subtasks.length > 0) {
      task.subtasks = deleteTaskRecursive(task.subtasks, id);
    }
    return true;
  });
}

// Toggle task completion
function toggleTask(id) {
  const task = findTaskById(tasks, id);
  if (task) {
    task.completed = !task.completed;
    saveTasks();
    renderTasks();
  }
}

// Toggle subtasks visibility
function toggleSubtasks(id) {
  const container = document.getElementById(`subtasks-${id}`);
  const btn = document.querySelector(`[data-toggle-id="${id}"]`);

  if (container.classList.contains("hidden")) {
    container.classList.remove("hidden");
    btn.textContent = "▼";
  } else {
    container.classList.add("hidden");
    btn.textContent = "▶";
  }
}

// Render tasks
function renderTasks() {
  if (tasks.length === 0) {
    taskList.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📝</div>
        <div class="empty-state-text">No tasks yet. Add one above!</div>
      </div>
    `;
    return;
  }

  taskList.innerHTML = "";
  tasks.forEach((task, index) => {
    const taskElement = createTaskElement(task, index, 0);
    taskList.appendChild(taskElement);
  });
}

// Create task element
function createTaskElement(task, index, level) {
  const div = document.createElement("div");
  div.className = level === 0 ? "task-item" : "subtask-item";
  div.setAttribute("draggable", "true");
  div.setAttribute("data-task-id", task.id);
  div.setAttribute("data-level", level);

  const hasSubtasks = task.subtasks.length > 0;

  div.innerHTML = `
    <div class="task-header">
      <span class="drag-handle">⋮⋮</span>
      <input type="checkbox" class="task-checkbox" ${
        task.completed ? "checked" : ""
      } 
             data-task-id="${task.id}">
      <span class="task-text ${task.completed ? "completed" : ""}">${escapeHtml(
    task.text
  )}</span>
      <div class="task-actions">
        ${
          hasSubtasks
            ? `<button class="task-btn toggle-subtasks" data-toggle-id="${task.id}" title="Toggle Subtasks">▼</button>`
            : ""
        }
        <button class="task-btn add-subtask-btn-trigger" data-task-id="${
          task.id
        }" title="Add Subtask">+</button>
        <button class="task-btn delete-btn" data-task-id="${
          task.id
        }" title="Delete">×</button>
      </div>
    </div>
    
    <div class="add-subtask-container hidden" id="add-subtask-${task.id}">
      <input type="text" class="subtask-input" id="subtask-input-${task.id}" 
             placeholder="Add a subtask..." 
             data-task-id="${task.id}" data-level="${level + 1}">
      <button class="add-subtask-btn" data-task-id="${task.id}" data-level="${
    level + 1
  }">Add</button>
    </div>
    
    <div class="subtask-container ${
      hasSubtasks ? "" : "hidden"
    }" id="subtasks-${task.id}"></div>
  `;

  // Append subtasks as DOM elements to preserve event listeners
  const subtaskContainer = div.querySelector(`#subtasks-${task.id}`);
  task.subtasks.forEach((subtask, subIndex) => {
    const subtaskElement = createTaskElement(subtask, subIndex, level + 1);
    subtaskContainer.appendChild(subtaskElement);
  });

  // Add event listeners for buttons
  addEventListeners(div, task, level);

  // Add drag and drop event listeners
  addDragListeners(div, task, level);

  return div;
}

// Add event listeners to task elements (only for direct children, not nested subtasks)
function addEventListeners(element, task, level) {
  // Get only direct children of this task's header (not nested subtasks)
  const taskHeader = element.querySelector(":scope > .task-header");

  if (!taskHeader) return;

  // Checkbox toggle
  const checkbox = taskHeader.querySelector(".task-checkbox");
  if (checkbox) {
    checkbox.addEventListener("change", () => toggleTask(task.id));
  }

  // Toggle subtasks button
  const toggleBtn = taskHeader.querySelector(".toggle-subtasks");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => toggleSubtasks(task.id));
  }

  // Add subtask button
  const addSubBtn = taskHeader.querySelector(".add-subtask-btn-trigger");
  if (addSubBtn) {
    addSubBtn.addEventListener("click", () => showSubtaskInput(task.id));
  }

  // Delete button
  const deleteBtn = taskHeader.querySelector(".delete-btn");
  if (deleteBtn) {
    deleteBtn.addEventListener("click", () => deleteTask(task.id));
  }

  // Get the add-subtask-container for this specific task
  const addSubtaskContainer = element.querySelector(
    `:scope > .add-subtask-container`
  );

  if (addSubtaskContainer) {
    // Subtask input keypress
    const subtaskInput = addSubtaskContainer.querySelector(".subtask-input");
    if (subtaskInput) {
      subtaskInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") {
          addSubtask(task.id, level + 1);
        }
      });
    }

    // Add subtask button
    const addSubtaskBtn = addSubtaskContainer.querySelector(".add-subtask-btn");
    if (addSubtaskBtn) {
      addSubtaskBtn.addEventListener("click", () =>
        addSubtask(task.id, level + 1)
      );
    }
  }
}

// Show subtask input
function showSubtaskInput(taskId) {
  const container = document.getElementById(`add-subtask-${taskId}`);
  const input = document.getElementById(`subtask-input-${taskId}`);

  if (container.classList.contains("hidden")) {
    container.classList.remove("hidden");
    input.focus();
  } else {
    container.classList.add("hidden");
  }
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// Drag and drop functionality
let draggedElement = null;
let draggedTask = null;
let draggedLevel = null;
let draggedParentId = null;

function addDragListeners(element, task, level) {
  element.addEventListener("dragstart", (e) => {
    e.stopPropagation();
    draggedElement = element;
    draggedTask = task;
    draggedLevel = level;
    element.classList.add("dragging");

    // Find parent ID
    const parentContainer = element.closest(".subtask-container");
    if (parentContainer) {
      draggedParentId = parentContainer.id.replace("subtasks-", "");
    } else {
      draggedParentId = null;
    }
  });

  element.addEventListener("dragend", (e) => {
    e.stopPropagation();
    element.classList.remove("dragging");
    draggedElement = null;
    draggedTask = null;
    draggedLevel = null;
    draggedParentId = null;

    // Remove all drag-over classes
    document.querySelectorAll(".drag-over").forEach((el) => {
      el.classList.remove("drag-over");
    });
  });

  element.addEventListener("dragover", (e) => {
    e.preventDefault();
    e.stopPropagation();
    const targetLevel = parseInt(element.getAttribute("data-level"));

    // Only allow reordering within the same level
    if (draggedLevel === targetLevel && draggedElement !== element) {
      element.classList.add("drag-over");
    }
  });

  element.addEventListener("dragleave", (e) => {
    e.stopPropagation();
    element.classList.remove("drag-over");
  });

  element.addEventListener("drop", (e) => {
    e.preventDefault();
    e.stopPropagation();
    element.classList.remove("drag-over");

    const targetLevel = parseInt(element.getAttribute("data-level"));
    const targetId = element.getAttribute("data-task-id");

    // Only process if same level
    if (draggedLevel !== targetLevel || draggedElement === element) {
      return;
    }

    // Find parent container for target
    const targetParentContainer = element.closest(".subtask-container");
    let targetParentId = null;
    if (targetParentContainer) {
      targetParentId = targetParentContainer.id.replace("subtasks-", "");
    }

    // Ensure they have the same parent
    if (draggedParentId !== targetParentId) {
      return;
    }

    // Reorder tasks
    if (targetParentId === null) {
      // Reordering main tasks
      reorderTasks(tasks, draggedTask.id, targetId);
    } else {
      // Reordering subtasks
      const parent = findTaskById(tasks, targetParentId);
      if (parent) {
        reorderTasks(parent.subtasks, draggedTask.id, targetId);
      }
    }

    saveTasks();
    renderTasks();
  });
}

// Reorder tasks within the same level
function reorderTasks(taskArray, draggedId, targetId) {
  const draggedIndex = taskArray.findIndex((t) => t.id === draggedId);
  const targetIndex = taskArray.findIndex((t) => t.id === targetId);

  if (draggedIndex === -1 || targetIndex === -1) return;

  const [draggedTask] = taskArray.splice(draggedIndex, 1);
  taskArray.splice(targetIndex, 0, draggedTask);
}

// Save tasks to Chrome storage
function saveTasks() {
  chrome.storage.local.set({ tasks: tasks });
}

// Load tasks from Chrome storage
function loadTasks() {
  chrome.storage.local.get(["tasks"], (result) => {
    if (result.tasks) {
      tasks = result.tasks;
      renderTasks();
    }
  });
}
