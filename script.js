//load previously saved tasks, or begin with an empty task list.
const savedTasks = JSON.parse(localStorage.getItem("tasks"));
const tasks = savedTasks || [];
let editingTaskId = null;

const taskNameInput = document.getElementById('task-name');
const taskCategory = document.getElementById('category');
const taskDeadline = document.getElementById('deadline');
const taskStatus = document.getElementById('status');
const addTaskButton = document.getElementById('add-task');
const form = document.getElementById('addTaskForm');
const taskNameFilter = document.getElementById('task-name-filter')
const categoryFilters = document.getElementById('category-filter');
const statusFilter = document.getElementById('status-filter');
const deadlineFilter = document.getElementById('deadline-filter');
const filterButton = document.getElementById('filter-tasks');
const clearFilterButton = document.getElementById('clear-filters');
const feedbackMessage = document.getElementById('feedback-message');


const taskList = document.querySelector('#task-list');

//Create a sorted copy so the original tasks array is not modified.
function displayTasks(tasksToDisplay = tasks) {
    taskList.innerHTML = "";

    tasksToDisplay = [...tasksToDisplay].sort((a, b) => {
        return new Date(a.deadline) - new Date(b.deadline);
    });

    if (tasksToDisplay.length === 0) {
        if (tasks.length === 0) {
            taskList.innerHTML = `
                <li class="empty-state">
                    <p>No tasks yet.</p>
                    <p>Add your first goal above!</p>
                </li>
            `;
        } else {
            taskList.innerHTML = `
                <li class="empty-state">
                    <p>No matching tasks.</p>
                    <p>Try changing or clearing your filters.</p>
                </li>
            `;
        }

        return;

    }

    for (let i=0; i < tasksToDisplay.length; i++) {
        const task = tasksToDisplay[i];

        const today = new Date();

        //Remove the current time so deadlines are compared by calendar date.
        today.setHours(0, 0, 0, 0);

        const deadline = new Date(`${task.deadline}T00:00:00`);

        const millisecondsPerDay = 1000 * 60 * 60 * 24;

        const daysUntilDeadline = Math.ceil((deadline - today) /millisecondsPerDay);

        let deadlineWarning = "";

        const isCompleted = task.status.trim().toLowerCase() === "completed";

        let statusBadge = "";

        //Convert each status into a consistent visual badge.
        switch(task.status.trim().toLowerCase()) {
            case "completed": 
                statusBadge = '<span class="status-badge completed">🟢 Completed</span>';
                break;

            case "in progress": 
                statusBadge = '<span class="status-badge in-progress">🟡 In Progress</span>';
                break;
            
            default:
                statusBadge = '<span class="status-badge not-started">⚪ Not Started</span>';
                break;
        }

        if (!isCompleted && daysUntilDeadline < 0) {
            deadlineWarning = '<span class="deadline-warning overdue" title="Overdue">Overdue!</span>';
        } else if (
            !isCompleted &&
            daysUntilDeadline >= 0 &&
            daysUntilDeadline <= 3) {
                deadlineWarning = '<span class="deadline-warning due-soon" title="Due soon">Due Soon!</span>';
            }

        taskList.innerHTML += `
            <li>
                <p>Task: ${task["task-name"]}</p>
                <p>Category: ${task.category}</p>
                <p>Deadline: ${task.deadline}${deadlineWarning}</p>
                <p>Status: ${statusBadge}</p>

                <div class="task-actions">
                    <button 
                        type="button"
                        class="edit-btn"
                        data-id="${task.id}">
                        Edit
                    </button>

                    <button 
                        type="button"
                        class="delete-btn"
                        data-id="${task.id}">
                        Delete
                    </button>
                </div>
            </li>
        `;
    }
}

function showFeedback(message, type = "success") {
    feedbackMessage.style.display = "block";
    feedbackMessage.textContent = message;

    feedbackMessage.className = "";
    feedbackMessage.classList.add(type);

    setTimeout(() => {
        feedbackMessage.style.display = "none";
        feedbackMessage.textContent = "";
        feedbackMessage.className = "";
    }, 3000);
}

addTaskButton.addEventListener("click", (event) => {
    event.preventDefault();
    const taskData = new FormData(form);
    const formValues = Object.fromEntries(taskData);

    if (
        formValues["task-name"].trim() === "" ||
        formValues.category.trim() === "" ||
        formValues.deadline === ""
    ) {
        showFeedback("Please complete all required fields.", "error");
        return;
    }

    if(editingTaskId) {
        const taskToEdit = tasks.find(
            task => task.id === editingTaskId
        );

        taskToEdit["task-name"] = formValues["task-name"];
        taskToEdit.category = formValues.category;
        taskToEdit.deadline = formValues.deadline;
        taskToEdit.status = formValues.status;

        editingTaskId = null;
        addTaskButton.textContent = "Add Task";
        form.classList.remove("editing");

        showFeedback("Task updated successfully.");
    } else {
        const obj = { 
            id: crypto.randomUUID(),
            ...Object.fromEntries(taskData)
        };

        tasks.push(obj);

        showFeedback("Task added successfully.");
    }

    localStorage.setItem("tasks", JSON.stringify(tasks));

    form.reset();
    displayTasks();
    updateProgress();
});

//Event delegation lets one listener handle all dynamically created task buttons.
taskList.addEventListener("click", (event) => {
    const clickedButton = event.target;

    if (clickedButton.classList.contains("edit-btn")) {
        const taskId = clickedButton.dataset.id;

        const taskToEdit = tasks.find(task => task.id === taskId);
        
        editingTaskId = taskId;

        taskNameInput.value = taskToEdit["task-name"];
        taskCategory.value = taskToEdit.category;
        taskDeadline.value = taskToEdit.deadline;
        taskStatus.value = taskToEdit.status;

        addTaskButton.textContent = "Update Task";

        form.classList.add("editing");
        showFeedback(`Currently editing "${taskToEdit["task-name"]}"`, "info");
    }

    if (clickedButton.classList.contains("delete-btn")) {
        const taskId = clickedButton.dataset.id;

        const confirmDelete = confirm("Are you sure you want to delete this task?");

        if (confirmDelete) { 
            const index = tasks.findIndex(
                task => task.id === taskId
            );

            if (index !== -1) {
                tasks.splice(index, 1);

                localStorage.setItem("tasks", JSON.stringify(tasks));

                displayTasks();
                updateProgress();

                showFeedback("Task deleted successfully.");
            }
        }
    }
});

function updateProgress() {
    const completedTasks = tasks.filter(
        task => task.status.trim().toLowerCase() === "completed"
    );

    const percent = tasks.length === 0
        ? 0
        : Math.round((completedTasks.length / tasks.length) * 100);

    const progressWheel = document.getElementById('progress-wheel');
    const progressPercent = document.getElementById('progress-percent');
    const progressSummary = document.getElementById('progress-summary');

    progressWheel.style.setProperty("--progress", `${percent}%`);
    progressPercent.textContent = `${percent}%`;

    progressSummary.textContent = `${completedTasks.length} of ${tasks.length} tasks completed`;
}

//A task must satisfy every active filter to be displayed.
filterButton.addEventListener("click", () => {
    const selectedTaskName = taskNameFilter.value.trim().toLowerCase();
    const selectedCategory = categoryFilters.value.trim().toLowerCase();
    const selectedStatus = statusFilter.value.trim().toLowerCase();
    const selectedDeadline = deadlineFilter.value;

    const filteredTasks = tasks.filter(task => {
        const matchesTaskName = 
            selectedTaskName === "" ||
                task["task-name"].trim().toLowerCase().includes(selectedTaskName);

        const matchesCategory = 
            selectedCategory === "" ||
            task.category.trim().toLowerCase() === selectedCategory;

        const matchesStatus =
            selectedStatus === "" ||
            task.status.trim().toLowerCase() === selectedStatus;

        const matchesDeadline = 
            selectedDeadline === "" || 
            task.deadline <= selectedDeadline;

        return (matchesTaskName && matchesCategory && matchesStatus && matchesDeadline);
    });

    displayTasks(filteredTasks);

});

clearFilterButton.addEventListener("click", () => {
    taskNameFilter.value = "";
    categoryFilters.value = "";
    statusFilter.value = "";
    deadlineFilter.value = "";

    displayTasks();
    updateProgress();
    showFeedback("Filters cleared.");
});

displayTasks();
updateProgress();


