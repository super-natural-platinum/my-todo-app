const taskInput = document.getElementById("taskInput");
const searchInput = document.getElementById("searchInput");
const taskDate = document.getElementById("taskDate");
const addButtonElement = document.getElementById("addButton");
const taskList = document.getElementById("taskList");
const allButton = document.getElementById("allButton");
const incompleteButton = document.getElementById("incompleteButton");
const completedButton = document.getElementById("completedButton");
const sortSoonButton = document.getElementById("sortSoonButton");
const sortLateButton = document.getElementById("sortLateButton");
let currentFilter = "all";

//タスク件数を表示する
function updateTaskCount() {
  const tasks = document.querySelectorAll("#taskList li");

  let total = tasks.length;
  let completed = 0;

  tasks.forEach(function (li) {
    const checkbox = li.querySelector("input[type='checkbox']");

    if (checkbox.checked) {
      completed++;
    }
  });


 let incomplete = total - completed;

 document.getElementById("taskCount").textContent = 
 "全タスク:" + total + "件 / 未完了:" + incomplete + "件 / 完了済み:" + completed + "件";

} 

// タスクを保存する
function saveTasks() {
  const tasks = [];

  document.querySelectorAll("#taskList li").forEach(function (li) {
    tasks.push({
      text: li.dataset.taskText,
      completed: li.querySelector("input").checked,
      deadline: li.dataset.deadline
    });
  });

  localStorage.setItem("tasks",JSON.stringify(tasks));
  updateTaskCount();
}

searchInput.addEventListener("input", function () {
  filterTasks();
});

// 期限によって色を変える
function updateTaskColor(li) {
  const deadline = li.dataset.deadline;
  const checkbox = li.querySelector("input[type='checkbox']");

  const today = new Date();

  const todayString = 
   today.getFullYear() + "-" +
   String(today.getMonth() + 1).padStart(2 ,"0") + "-" +
   String(today.getDate()).padStart(2, "0");

   if (checkbox.checked || deadline === "") {
    li.style.color = "black";
   } else if (deadline < todayString) {
    li.style.color = "red";
   } else if (deadline === todayString) {
    li.style.color = "orange";
   } else {
    li.style.color = "black";
   }
}

// タスクを画面に追加する
function addTask(taskText, completed = false, deadline = "") {

  const li = document.createElement("li");
  li.dataset.taskText = taskText;
  li.dataset.deadline = deadline;
  li.appendChild(document.createTextNode(taskText));
    
  const dateText = document.createElement("span");
    dateText.textContent = deadline === ""
    ? ""
    : "(期限:" + deadline + ")";
    li.appendChild(dateText);


  const remainingText = document.createElement("span");
  li.appendChild(remainingText);

  function updateRemainingDays() {
    if (li.dataset.deadline === "") {
      remainingText.textContent = "";
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dueDate = new Date(li.dataset.deadline);
    dueDate.setHours(0, 0, 0, 0);

    const diffTime = dueDate - today;
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays > 0) {
      remainingText.textContent = "あと" + diffDays + "日";
    } else if (diffDays === 0) {
      remainingText.textContent = "今日まで";
    } else {
      remainingText.textContent = "期限切れ";
    }
  }
 
 updateRemainingDays();

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = completed;

  if (completed) {
    li.style.textDecoration = "line-through";
  }

  checkbox.addEventListener("change", function () {
    li.style.textDecoration = checkbox.checked
      ? "line-through"
      : "none";

     updateTaskColor(li);

    saveTasks();
    filterTasks();
  });
  
  li.insertBefore(checkbox,li.firstChild);
  updateTaskColor(li);

  const deleteButton = document.createElement("button");
  deleteButton.textContent = "削除";

  deleteButton.addEventListener("click", function () {
    li.remove ();
    saveTasks ();
  });

  const editButton = document.createElement("button");
  editButton.textContent = "編集";

  editButton.addEventListener("click", function () {
   const newText = prompt(
    "新しいタスクを入力して下さい",
    li.dataset.taskText
   );

    if (newText === null || newText.trim() === "") {
      return;
    }

    const newDeadline = prompt(
      "新しい期限を入力して下さい(YYYY-MM-DD)",
      li.dataset.deadline
    );

    if (newDeadline === null) {
      return
    }

    li.childNodes[1].textContent = newText;
    li.dataset.taskText = newText;
    li.dataset.deadline = newDeadline;
    updateTaskColor(li);

    dateText.textContent = newDeadline === ""
    ? ""
    : "(期限:" + newDeadline + ")";

    updateRemainingDays();

    saveTasks();
    filterTasks();
  });

  li.appendChild(editButton);
 
  li.appendChild(deleteButton);
  taskList.appendChild(li); 
}  

// 追加ボタン
addButtonElement.addEventListener("click", function () {
  const taskText = taskInput.value;
  const taskDeadline = taskDate.value;

  if (taskText.trim() === "") {
    return;
  }

  addTask(taskText, false, taskDeadline);
  saveTasks();
  filterTasks();
 
  taskInput.value = "";
});

// 保存されたタスクを読み込む
const savedTasks = JSON.parse(localStorage.getItem("tasks")) || [];

savedTasks.forEach(function (task) {
  addTask(task.text, task.completed, task.deadline || "");
});

updateTaskCount();

function filterTasks() {
  const keyword = searchInput.value.toLowerCase();
  const tasks = document.querySelectorAll("#taskList li")

  tasks.forEach(function (li) {
    const taskText = li.dataset.taskText.toLowerCase();
    const checkbox = li.querySelector("input[type='checkbox']");

    const matchesSearch = taskText.includes(keyword);

    let matchesFilter = false;

    if (currentFilter === "all") {
      matchesFilter = true;
    } else if (currentFilter === "incomplete") {
      matchesFilter = !checkbox.checked; 
    } else if (currentFilter === "completed") {
      matchesFilter = checkbox.checked;
    }

    li.style.display = 
     matchesSearch && matchesFilter ? "list-item" : "none";
  });
}  

allButton.addEventListener("click",function () {
  currentFilter = "all";
  filterTasks();
});

incompleteButton.addEventListener("click", function () {
  currentFilter = "incomplete";
  filterTasks();
});

completedButton.addEventListener("click", function () {
  currentFilter = "completed";
  filterTasks();
});

//タスクを期限順に並び替える
function sortTasks(order) {
  const tasks = Array.from(taskList.children);

  tasks.sort(function (a, b) {
    const dateA = a.dataset.deadline ;
    const dateB = b.dataset.deadline ;

    //期限なしは常に最後
    if (!dateA && !dateB) return 0;
    if (!dateA) return 1;
    if (!dateB) return -1;

    if (order === "soon") {
      return dateA.localeCompare(dateB)
    } else {
      return dateB.localeCompare(dateA);
    }
  });

  tasks.forEach(function (task) {
    taskList.appendChild(task);
  });

  saveTasks();
}

  //期限が近い順
  sortSoonButton.addEventListener("click", function () {
    sortTasks("soon");
  });

  //期限が遠い順
  sortLateButton.addEventListener("click", function () {
    sortTasks("late");
  });

