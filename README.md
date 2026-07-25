# Goal Dashboard

![Goal Dashboard](images/dashboard.png)

A responsive task management dashboard built with **HTML, CSS, and JavaScript** that helps users organize tasks, monitor progress, and stay on top of deadlines. Tasks are stored in Local Storage, allowing data to persist between browser sessions. 

---

## Features

- Create new tasks
- Edit existing tasks
- Delete tasks with confirmation
- Store tasks in Local Storage
- Progress tracker with dynamic completion wheel
- Filter tasks by: 
    - Task Name
    - Category
    - Status
    - Deadline
- Automatically sort tasks by nearest deadline
- Visual status badges
- Deadline warning badges
    - Overdue
    - Due Soon (within 3 days)
- Form validation
- User feedback messages
- Empty-state messages when no tasks exist or no filters match
- Responsive card layout

---

## Technologies Used

- HTML5
- CSS3
- JavaScript (ES6)
- Local Storage API
- UUID (`crypto.randomUUID()`)

---

## Project Structure

---

Goal-Dashboard/
|
├── index.html
├── style.css
├── script.js
└── README.md
```

---

## How to Run

1. Clone this repository.
```bash
git clone https://github.com/pleonard02/sba4_task_management_app.git
```
2. Open the project folder.
3. Open `index.html` in your browser.
Or use VS Code with the Live Server extension. 

---

## How to Use 

### Add a Task

Enter: 
  
    - Task Name
    - Category
    - Deadline
    - Status

Then click **Add Task**.

---

### Edit a Task

Click **Edit** on any task card.

The form will:

    - Populate with the task's current information
    - Highlight to indicate editing mode
    - Change the button to **Update Task**

Make your changes and click **Update Task**

---

### Delete a Task

Click **Delete**.

A confirmation dialog prevents accidental deletion.

---

### Filter Tasks

Tasks can be filtered by: 

    - Task Name
    - Category
    - Status
    - Deadline

Click **Clear Filters** to restore the full task list.

--- 

## Future Enhancements

Possible future enhancements include: 

- Task priority levels
- Drag-and-drop task organization
- Dark mode
- Search while typing
- Multiple dashboards/projects
- Due Date notifications

---

## Reflection

This project strengthened my understanding of: 

- DOM manipulation
- Event delegation
- Local Storage
- Array methods (`filter()`, `find()`, `findIndex()`, `sort()`)
- Dynamic rendering
- CRUD operations
- Form validation
- Responsive layout using Flexbox and CSS Grid
- Writing maintainable JavaScript through reusable functions and comments

One of the biggest challenges was managing application state while implementing editing, filtering, and Local Storage together. Building the project incrementally and testing each feature after implementation helped isolate bugs and maintain functionality.

--- 

## Author

**Priscilla Leonard**

Software Engineering Student | Per Scholas