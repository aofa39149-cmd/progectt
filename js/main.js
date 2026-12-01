// نظام إدارة النتائج - محمد ايمن

class Student {
  #grades = [];
  #attendance = 0;

  constructor(name, grade1, grade2, grade3, attendance) {
    if (!name || name.trim() === "") {
      throw new Error("من فضلك أدخل اسم الطالب.");
    }
    this.name = name.trim();
    this.grades = [grade1, grade2, grade3];
    this.attendance = attendance;
  }

  set grades(newGrades) {
    newGrades.forEach((g, index) => {
      if (g === "" || g === null || g === undefined) {
        throw new Error(`درجة المادة ${index + 1} فارغة`);
      }
      let num = Number(g);
      if (isNaN(num)) throw new Error(`درجة المادة ${index + 1} يجب أن تكون رقم.`);
      if (num < 0 || num > 100) throw new Error(`درجة المادة ${index + 1} يجب أن تكون بين 0 و 100.`);
    });
    this.#grades = newGrades.map(Number);
  }
  get grades() { return this.#grades; }

  set attendance(value) {
    if (value === "" || value === null || value === undefined) throw new Error("نسبة الحضور فارغة.");
    let num = Number(value);
    if (isNaN(num)) throw new Error("نسبة الحضور يجب أن تكون رقم.");
    if (num < 0 || num > 100) throw new Error("نسبة الحضور يجب أن تكون بين 0 و 100.");
    this.#attendance = num;
  }
  get attendance() { return this.#attendance; }

  getAverage() {
    let sum = this.#grades.reduce((acc, g) => acc + g, 0);
    return sum / this.#grades.length;
  }

  getStatus() {
    return this.getAverage() >= 50 ? "ناجح ✅" : "راسب ❌";
  }

  applyMercy() {
    this.#grades = this.#grades.map(g => Math.min(100, g + 5));
  }
}

let studentsList = [
  new Student("محمد ايمن", 52, 59, 54, 70)
];

const nameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");
const addBtn = document.getElementById("addBtn");
const mercyBtn = document.getElementById("mercyBtn");
const errorBox = document.getElementById("errorBox");
const studentsListDiv = document.getElementById("studentsListDiv");
const reportDiv = document.getElementById("reportDiv");

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("d-none");
}
function hideError() {
  errorBox.textContent = "";
  errorBox.classList.add("d-none");
}
function clearInputs() {
  nameInput.value = "";
  grade1Input.value = "";
  grade2Input.value = "";
  grade3Input.value = "";
  attendanceInput.value = "";
}

function deleteStudent(index) {
  studentsList.splice(index, 1);
  renderStudents();
}

function renderStudents() {
  if (studentsList.length === 0) {
    studentsListDiv.innerHTML = `<p class="text-muted">لم يتم إضافة أي طالب بعد...</p>`;
    return;
  }
  studentsListDiv.innerHTML = studentsList.map((student, index) => `
    <div class="student-item d-flex justify-content-between align-items-center flex-wrap">
      <span><strong>${student.name}</strong> - درجات: ${student.grades.join(" - ")} - حضور: ${student.attendance}%</span>
      <span>المتوسط: ${student.getAverage().toFixed(2)} - ${student.getStatus()} <button class="btn btn-danger btn-sm ms-2" onclick="deleteStudent(${index})">حذف</button></span>
    </div>
  `).join("");
}

renderStudents();

addBtn.onclick = function () {
  try {
    hideError();
    const newStudent = new Student(
      nameInput.value,
      grade1Input.value,
      grade2Input.value,
      grade3Input.value,
      attendanceInput.value
    );
    studentsList.push(newStudent);
    renderStudents();
    clearInputs();
  } catch (error) {
    showError(error.message);
  }
};

mercyBtn.onclick = function () {
  hideError();
  if (studentsList.length === 0) {
    reportDiv.innerHTML = `<div class="alert alert-warning">لا يوجد طلاب لمعالجتهم.</div>`;
    return;
  }

  const needMercy = studentsList.filter((s) => s.getAverage() < 60);

  if (needMercy.length === 0) {
    reportDiv.innerHTML = `<div class="alert alert-success">كل الطلاب متفوقين، لا يحتاجون رأفة.</div>`;
    return;
  }

  let reportList = needMercy.map((s) => {
    let oldAvg = s.getAverage();
    s.applyMercy();
    let newAvg = s.getAverage();
    return { name: s.name, oldAvg: oldAvg, newAvg: newAvg };
  });

  renderStudents();

  const total = reportList.reduce((acc, s) => acc + s.newAvg, 0);
  const generalAvg = reportList.length > 0 ? total / reportList.length : 0;

  reportDiv.innerHTML = `
    <div class="alert alert-info">
      <h5>تقرير لجنة الرأفة</h5>
      <p><strong>عدد الطلاب اللي اتعملهم رأفة:</strong> ${reportList.length}</p>
      <p><strong>المتوسط العام بعد الرأفة:</strong> ${generalAvg.toFixed(2)}</p>
      <hr>
      <ul>
        ${reportList.map(s => `<li>${s.name} : من ${s.oldAvg.toFixed(2)} إلى ${s.newAvg.toFixed(2)}</li>`).join("")}
      </ul>
    </div>
  `;
};