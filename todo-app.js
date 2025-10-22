let tasks = JSON.parse(localStorage.getItem("tasks") || "[]");
let currentFilter = "all";

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
  renderTasks();
}

function addTask() {
  const title = document.getElementById("taskInput").value.trim();
  const priority = document.getElementById("priorityInput").value;
  const category = document.getElementById("categoryInput").value.trim();
  const dueDate = document.getElementById("dueDate").value;
  const start = document.getElementById("startTime").value;
  const end = document.getElementById("endTime").value;

  if (!title) return;

  tasks.push({ title, done: false, priority, category, dueDate, start, end });
  document.getElementById("taskInput").value = "";
  document.getElementById("categoryInput").value = "";
  document.getElementById("dueDate").value = "";
  document.getElementById("startTime").value = "";
  document.getElementById("endTime").value = "";
  saveTasks();
}

function toggleDone(index) {
  tasks[index].done = !tasks[index].done;
  saveTasks();
}

function deleteTask(index) {
  tasks.splice(index, 1);
  saveTasks();
}

function editTask(index) {
  const newTitle = prompt("Edit task:", tasks[index].title);
  if (newTitle !== null) {
    tasks[index].title = newTitle.trim();
    saveTasks();
  }
}

function priorityBadge(level) {
  const map = {
    low: "bg-blue-200 text-blue-800",
    medium: "bg-yellow-200 text-yellow-800",
    high: "bg-red-200 text-red-800"
  };
  return `<span class="px-2 py-1 rounded text-xs font-semibold ${map[level]}">${level}</span>`;
}

function tagBadge(tag) {
  const colors = ["green", "pink", "purple", "orange", "teal", "cyan"];
  const hash = [...tag].reduce((a, b) => a + b.charCodeAt(0), 0);
  const color = colors[hash % colors.length];
  return `<span class="bg-${color}-200 text-${color}-800 px-2 py-1 rounded text-xs">${tag}</span>`;
}

function getTimeLeft(end) {
  if (!end) return null;
  const now = new Date();
  const endTime = new Date();
  const [h, m] = end.split(":");
  endTime.setHours(+h, +m, 0, 0);
  return endTime - now;
}

function timeLeft(start, end) {
  const now = new Date();
  let label = "";

  if (start) {
    const startTime = new Date();
    const [h, m] = start.split(":");
    startTime.setHours(+h, +m, 0);
    const diffStart = startTime - now;
    if (diffStart > 0) label += `Starts in ${Math.floor(diffStart / 60000)} min`;
  }

  if (end) {
    const endTime = new Date();
    const [h, m] = end.split(":");
    endTime.setHours(+h, +m, 0);
    const diffEnd = endTime - now;
    if (diffEnd > 0) label += ` • Ends in ${Math.floor(diffEnd / 60000)} min`;
    else label += ` • ⏰ Overdue`;
  }

  return label ? `<span class="text-sm text-red-500">${label}</span>` : "";
}

function sortTasks(taskList, sortBy) {
  if (sortBy === "priority") {
    const priorityOrder = { high: 1, medium: 2, low: 3 };
    return taskList.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
  } else if (sortBy === "dueDate") {
    return taskList.sort((a, b) => (a.dueDate || "").localeCompare(b.dueDate || ""));
  } else if (sortBy === "timeLeft") {
    return taskList.sort((a, b) => (getTimeLeft(a.end) || Infinity) - (getTimeLeft(b.end) || Infinity));
  }
  return taskList;
}

function renderTasks() {
  const list = document.getElementById("taskList");
  const searchTerm = (document.getElementById("searchInput")?.value || "").toLowerCase();
  const sortBy = document.getElementById("sortBy")?.value || "";

  list.innerHTML = "";

  let filtered = tasks.filter(task => {
    if (currentFilter === "done" && !task.done) return false;
    if (currentFilter === "pending" && task.done) return false;
    if (searchTerm && !task.title.toLowerCase().includes(searchTerm) && !task.category?.toLowerCase().includes(searchTerm)) return false;
    return true;
  });

  filtered = sortTasks(filtered, sortBy);

  filtered.forEach((task, index) => {
    const li = document.createElement("li");
    li.className = "p-3 bg-gray-100 rounded shadow-sm flex flex-col gap-2 animate-fade-in";
    const line = task.done ? "line-through text-gray-400" : "";

    li.innerHTML = `
      <div class="flex justify-between items-center">
        <span class="${line} text-lg font-medium">${task.title}</span>
        <div class="flex gap-2">
          <button onclick="toggleDone(${index})" class="text-green-600 hover:text-green-800">${task.done ? '✓' : '✔'}</button>
          <button onclick="editTask(${index})" class="text-yellow-500 hover:text-yellow-700">✎</button>
          <button onclick="deleteTask(${index})" class="text-red-500 hover:text-red-700">🗑️</button>
        </div>
      </div>

      <div class="flex flex-wrap justify-between items-center text-sm text-gray-600">
        <div class="flex flex-wrap gap-2">
          ${priorityBadge(task.priority)}
          ${task.category ? tagBadge(task.category) : ""}
          ${task.dueDate ? `<span class="text-blue-600">📅 ${task.dueDate}</span>` : ""}
        </div>
        ${timeLeft(task.start, task.end)}
      </div>
    `;

    list.appendChild(li);
  });
}

function filterTasks(type) {
  currentFilter = type;
  renderTasks();
}

// 🔔 Local notification when 1 min left
setInterval(() => {
  tasks.forEach(task => {
    if (!task.notified && task.end) {
      const timeLeft = getTimeLeft(task.end);
      if (timeLeft > 0 && timeLeft < 60000) {
        alert(`⏰ Reminder: "${task.title}" ends in 1 minute!`);
        task.notified = true;
        saveTasks();
      }
    }
  });
}, 30000); // check every 30 seconds

renderTasks();
