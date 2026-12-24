
"use strict";

// ====================================
// DOM ELEMENTS
// ====================================

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const emptyMessage = document.getElementById("empty-message");

const totalCount = document.getElementById("total-count");
const activeCount = document.getElementById("active-count");
const completedCount = document.getElementById("completed-count");
const remainingText = document.getElementById("remaining-text");

const filterButtons = document.querySelectorAll(".filter-btn");
const clearCompletedButton = document.getElementById("clear-completed");


// ====================================
// APPLICATION STATE
// ====================================

// Read saved tasks when the application starts.

let tasks = loadTasks();

let currentFilter = "all";


// ====================================
// LOCAL STORAGE
// ====================================

function loadTasks() {
    try {
        const savedTasks = localStorage.getItem("taskflow-tasks");

        if (!savedTasks) {
            return [];
        }

        const parsedTasks = JSON.parse(savedTasks);

        return Array.isArray(parsedTasks) ? parsedTasks : [];

    } catch (error) {
        console.error("Unable to load tasks:", error);
        return [];
    }
}


function saveTasks() {
    try {
        localStorage.setItem("taskflow-tasks", JSON.stringify(tasks));
    } catch (error) {
        console.error("Unable to save tasks:", error);
        alert("Your tasks could not be saved in this browser.");
    }
}


// ====================================
// CREATE TASK
// ====================================

taskForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const taskText = taskInput.value.trim();

    if (taskText === "") {
        return;
    }

    const newTask = {
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        text: taskText,
        completed: false
    };

    tasks.push(newTask);

    saveTasks();

    currentFilter = "all";
    updateFilterButtons();

    renderTasks();

    taskInput.value = "";
    taskInput.focus();
});


// ====================================
// READ TASKS AND RENDER DOM
// ====================================

function renderTasks() {
    taskList.innerHTML = "";

    const filteredTasks = tasks.filter(function (task) {
        if (currentFilter === "active") {
            return !task.completed;
        }

        if (currentFilter === "completed") {
            return task.completed;
        }

        return true;
    });

    filteredTasks.forEach(function (task) {
        const listItem = document.createElement("li");

        listItem.className = "task-item";

        if (task.completed) {
            listItem.classList.add("completed");
        }

        listItem.dataset.id = task.id;

        // Checkbox

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.className = "task-checkbox";
        checkbox.checked = task.completed;

        checkbox.setAttribute(
            "aria-label",
            "Mark task as " + (task.completed ? "active" : "completed")
        );

        // Task text

        const taskText = document.createElement("span");

        taskText.className = "task-text";
        taskText.textContent = task.text;

        // Action buttons

        const actions = document.createElement("div");

        actions.className = "task-actions";

        const editButton = document.createElement("button");

        editButton.className = "action-btn edit-btn";
        editButton.textContent = "Edit";
        editButton.dataset.action = "edit";
        editButton.setAttribute("aria-label", "Edit task");

        const deleteButton = document.createElement("button");

        deleteButton.className = "action-btn delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.dataset.action = "delete";
        deleteButton.setAttribute("aria-label", "Delete task");

        actions.append(editButton, deleteButton);

        listItem.append(checkbox, taskText, actions);

        taskList.appendChild(listItem);
    });

    emptyMessage.hidden = filteredTasks.length > 0;

    updateStatistics();
}


// ====================================
// UPDATE TASK STATUS
// ====================================

function toggleTask(taskId) {
    tasks = tasks.map(function (task) {
        if (task.id === taskId) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;
    });

    saveTasks();
    renderTasks();
}


// ====================================
// UPDATE TASK TEXT
// ====================================

function editTask(taskId) {
    const task = tasks.find(function (task) {
        return task.id === taskId;
    });

    if (!task) {
        return;
    }

    const updatedText = prompt("Edit your task:", task.text);

    if (updatedText === null) {
        return;
    }

    const cleanedText = updatedText.trim();

    if (cleanedText === "") {
        alert("Task cannot be empty.");
        return;
    }

    tasks = tasks.map(function (item) {
        if (item.id === taskId) {
            return {
                ...item,
                text: cleanedText
            };
        }

        return item;
    });

    saveTasks();
    renderTasks();
}


// ====================================
// DELETE TASK
// ====================================

function deleteTask(taskId) {
    const confirmed = confirm("Are you sure you want to delete this task?");

    if (!confirmed) {
        return;
    }

    tasks = tasks.filter(function (task) {
        return task.id !== taskId;
    });

    saveTasks();
    renderTasks();
}


// ====================================
// EVENT DELEGATION
// ====================================

// One event listener handles all task list actions.
// This works even when task elements are dynamically created.

taskList.addEventListener("change", function (event) {
    if (!event.target.classList.contains("task-checkbox")) {
        return;
    }

    const taskItem = event.target.closest(".task-item");

    if (taskItem) {
        toggleTask(taskItem.dataset.id);
    }
});


taskList.addEventListener("click", function (event) {
    const actionButton = event.target.closest("[data-action]");

    if (!actionButton) {
        return;
    }

    const taskItem = actionButton.closest(".task-item");

    if (!taskItem) {
        return;
    }

    const taskId = taskItem.dataset.id;
    const action = actionButton.dataset.action;

    if (action === "edit") {
        editTask(taskId);
    }

    if (action === "delete") {
        deleteTask(taskId);
    }
});


// ====================================
// FILTER TASKS
// ====================================

filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        currentFilter = button.dataset.filter;

        updateFilterButtons();
        renderTasks();
    });
});


function updateFilterButtons() {
    filterButtons.forEach(function (button) {
        button.classList.toggle(
            "active",
            button.dataset.filter === currentFilter
        );
    });
}


// ====================================
// CLEAR COMPLETED TASKS
// ====================================

clearCompletedButton.addEventListener("click", function () {
    const hasCompletedTasks = tasks.some(function (task) {
        return task.completed;
    });

    if (!hasCompletedTasks) {
        alert("There are no completed tasks to clear.");
        return;
    }

    const confirmed = confirm("Delete all completed tasks?");

    if (!confirmed) {
        return;
    }

    tasks = tasks.filter(function (task) {
        return !task.completed;
    });

    saveTasks();
    renderTasks();
});


// ====================================
// UPDATE STATISTICS
// ====================================

function updateStatistics() {
    const total = tasks.length;

    const completed = tasks.filter(function (task) {
        return task.completed;
    }).length;

    const active = total - completed;

    totalCount.textContent = total;
    activeCount.textContent = active;
    completedCount.textContent = completed;

    remainingText.textContent =
        active + (active === 1 ? " task remaining" : " tasks remaining");
}


// ====================================
// DATE AND FOOTER
// ====================================

document.getElementById("current-date").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

document.getElementById("year").textContent =
    new Date().getFullYear();


// ====================================
// INITIAL RENDER
// ====================================

renderTasks();
