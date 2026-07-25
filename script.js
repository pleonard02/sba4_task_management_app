    const savedTasks = JSON.parse(localStorage.getItem("tasks"));
    const tasks = savedTasks || [];
    let editingTaskId = null;

const taskNameInput = document.getElementById('task-name');
const taskCategory = document.getElementById('category');
const taskDeadline = document.getElementById('deadline');
const taskStatus = document.getElementById('status');
const addTaskButton = document.getElementById('add-task');
const form = document.getElementById('addTaskForm');


const taskList = document.querySelector('#task-list');

function displayTasks() {
    taskList.innerHTML = "";

    for (let i=0; i < tasks.length; i++) {
        taskList.innerHTML += `
            <li>
                <p>Task: ${tasks[i]["task-name"]}</p>
                <p>Category: ${tasks[i].category}</p>
                <p>Deadline: ${tasks[i].deadline}</p>
                <p>Status: ${tasks[i].status}</p>

                <div class="task-actions">
                    <button 
                        type="button"
                        class="edit-btn"
                        data-id="${tasks[i].id}">
                        Edit
                    </button>

                    <button 
                        type="button"
                        class="delete-btn"
                        data-id="${tasks[i].id}">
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

displayTasks();
updateProgress();


