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


const taskList = document.querySelector('#task-list');

function displayTasks(tasksToDisplay = tasks) {
    taskList.innerHTML = "";

    tasksToDisplay = [...tasksToDisplay].sort((a, b) => {
        return new Date(a.deadline) - new Date(b.deadline);
    });

    for (let i=0; i < tasksToDisplay.length; i++) {
        const task = tasksToDisplay[i];

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const deadline = new Date(`${task.deadline}T00:00:00`);

        const millisecondsPerDay = 1000 * 60 * 60 * 24;

        const daysUntilDeadline = Math.ceil((deadline - today) /millisecondsPerDay);

        let deadlineWarning = "";

        const isCompleted = task.status.trim().toLowerCase() === "completed";

        if (!isCompleted && daysUntilDeadline < 0) {
            deadlineWarning = '<span class="deadline-warning overdue" title="Overdue">!</span>';
        } else if (
            !isCompleted &&
            daysUntilDeadline >= 0 &&
            daysUntilDeadline <= 3) {
                deadlineWarning = '<span class="deadline-warning due-soon" title="Due soon">!</span>';
            }

        taskList.innerHTML += `
            <li>
                <p>Task: ${tasksToDisplay[i]["task-name"]}</p>
                <p>Category: ${tasksToDisplay[i].category}</p>
                <p>Deadline: ${tasksToDisplay[i].deadline}${deadlineWarning}</p>
                <p>Status: ${tasksToDisplay[i].status}</p>

                <div class="task-actions">
                    <button 
                        type="button"
                        class="edit-btn"
                        data-id="${tasksToDisplay[i].id}">
                        Edit
                    </button>

                    <button 
                        type="button"
                        class="delete-btn"
                        data-id="${tasksToDisplay[i].id}">
                        Delete
                    </button>
                </div>
            </li>
        `;
    }
}

addTaskButton.addEventListener("click", (event) => {
    event.preventDefault();
    const taskData = new FormData(form);
    const formValues = Object.fromEntries(taskData);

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
    } else {
        const obj = { 
            id: crypto.randomUUID(),
            ...Object.fromEntries(taskData)
        };
        tasks.push(obj);
    }

    localStorage.setItem("tasks", JSON.stringify(tasks));

    form.reset();
    displayTasks();
    updateProgress();
});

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
});

displayTasks();
updateProgress();


