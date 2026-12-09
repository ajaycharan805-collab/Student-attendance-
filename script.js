const STORAGE_KEY = "studentAttendanceSystem_v1";
const $ = (id) => document.getElementById(id);
const today = new Date().toISOString().slice(0, 10);

let state = loadState();

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.students) && saved.attendance) return saved;
  } catch (error) {
    console.warn("Could not read saved attendance data:", error);
  }
  return { students: [], attendance: {} };
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
}

function getRecord(date, studentId) {
  return state.attendance[date]?.[studentId] || "Not marked";
}

function setAttendance(date, studentId, status) {
  if (!state.attendance[date]) state.attendance[date] = {};
  if (status === "Not marked") delete state.attendance[date][studentId];
  else state.attendance[date][studentId] = status;
  if (Object.keys(state.attendance[date]).length === 0) delete state.attendance[date];
  saveState();
  render();
}

function attendancePercentage(studentId) {
  let present = 0, marked = 0;
  Object.values(state.attendance).forEach(day => {
    const status = day[studentId];
    if (status === "Present" || status === "Absent") {
      marked++;
      if (status === "Present") present++;
    }
  });
  return marked ? Math.round((present / marked) * 100) : 0;
}

function renderStats(date) {
  const statuses = state.students.map(student => getRecord(date, student.id));
  $("totalCount").textContent = state.students.length;
  $("presentCount").textContent = statuses.filter(s => s === "Present").length;
  $("absentCount").textContent = statuses.filter(s => s === "Absent").length;
  $("unmarkedCount").textContent = statuses.filter(s => s === "Not marked").length;
}

function renderStudents() {
  const date = $("attendanceDate").value;
  const query = $("searchInput").value.trim().toLowerCase();
  const filtered = state.students.filter(student =>
    `${student.name} ${student.roll} ${student.className}`.toLowerCase().includes(query)
  );
  $("studentTable").innerHTML = filtered.map(student => {
    const status = getRecord(date, student.id);
    return `<tr>
      <td>${escapeHTML(student.roll)}</td>
      <td><strong>${escapeHTML(student.name)}</strong></td>
      <td>${escapeHTML(student.className)}</td>
      <td><select class="status-select" data-student-id="${student.id}" aria-label="Attendance for ${escapeHTML(student.name)}">
        ${["Not marked", "Present", "Absent"].map(option => `<option ${status === option ? "selected" : ""}>${option}</option>`).join("")}
      </select></td>
      <td><button class="delete-btn" data-delete-id="${student.id}" aria-label="Delete ${escapeHTML(student.name)}">Delete</button></td>
    </tr>`;
  }).join("");
  $("emptyMessage").classList.toggle("hidden", filtered.length > 0);
}

function renderHistory() {
  const date = $("historyDate").value;
  const marked = state.students.filter(s => getRecord(date, s.id) !== "Not marked");
  $("historySummary").textContent = `${marked.length} of ${state.students.length} students marked`;
  $("historyTable").innerHTML = state.students.map(student => {
    const status = getRecord(date, student.id);
    const cls = status === "Present" ? "present" : status === "Absent" ? "absent" : "unmarked";
    return `<tr>
      <td>${escapeHTML(student.roll)}</td>
      <td><strong>${escapeHTML(student.name)}</strong></td>
      <td><span class="pill ${cls}">${status}</span></td>
      <td>${attendancePercentage(student.id)}%</td>
    </tr>`;
  }).join("");
}

function render() {
  const date = $("attendanceDate").value || today;
  renderStats(date);
  renderStudents();
  renderHistory();
}

$("showAddForm").addEventListener("click", () => {
  $("studentForm").classList.remove("hidden");
  $("studentName").focus();
});
$("cancelAdd").addEventListener("click", () => {
  $("studentForm").reset();
  $("studentForm").classList.add("hidden");
});

$("studentForm").addEventListener("submit", event => {
  event.preventDefault();
  const name = $("studentName").value.trim();
  const roll = $("rollNumber").value.trim();
  const className = $("className").value.trim();
  if (!name || !roll || !className) return;
  if (state.students.some(s => s.roll.toLowerCase() === roll.toLowerCase())) {
    alert("That roll number already exists. Please use a unique roll number.");
    return;
  }
  state.students.push({ id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())), name, roll, className });
  saveState();
  $("studentForm").reset();
  $("studentForm").classList.add("hidden");
  render();
});

$("studentTable").addEventListener("change", event => {
  if (event.target.matches(".status-select")) {
    setAttendance($("attendanceDate").value, event.target.dataset.studentId, event.target.value);
  }
});

$("studentTable").addEventListener("click", event => {
  const id = event.target.dataset.deleteId;
  if (!id) return;
  const student = state.students.find(s => s.id === id);
  if (!student || !confirm(`Delete ${student.name} and their attendance records?`)) return;
  state.students = state.students.filter(s => s.id !== id);
  Object.keys(state.attendance).forEach(date => {
    delete state.attendance[date][id];
    if (!Object.keys(state.attendance[date]).length) delete state.attendance[date];
  });
  saveState();
  render();
});

$("attendanceDate").addEventListener("change", render);
$("historyDate").addEventListener("change", renderHistory);
$("searchInput").addEventListener("input", renderStudents);

$("exportBtn").addEventListener("click", () => {
  const date = $("historyDate").value;
  const rows = [["Date", "Roll Number", "Student Name", "Class", "Status", "Attendance Percentage"]];
  state.students.forEach(student => rows.push([
    date, student.roll, student.name, student.className,
    getRecord(date, student.id), `${attendancePercentage(student.id)}%`
  ]));
  const csv = rows.map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `attendance-${date}.csv`;
  link.click();
  URL.revokeObjectURL(url);
});

$("todayLabel").textContent = new Date().toLocaleDateString(undefined, {
  weekday: "short", year: "numeric", month: "short", day: "numeric"
});
$("attendanceDate").value = today;
$("historyDate").value = today;
render();
