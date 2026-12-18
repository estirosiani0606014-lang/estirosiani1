const patients = [];

const views = {
  dashboard: document.querySelector("#dashboardView"),
  register: document.querySelector("#registerView"),
  patients: document.querySelector("#patientsView"),
};
const pageNames = {
  dashboard: "Dashboard",
  register: "Pendaftaran",
  patients: "Data pasien",
};
const form = document.querySelector("#patientForm");
const phoneInput = form.elements.phone;
const phonePattern = /^(?=.*\d)[0-9+() .-]{8,20}$/;
const toast = document.querySelector("#toast");
let toastTimeout;

function localDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

function setView(name) {
  if (!views[name]) return;

  Object.entries(views).forEach(([viewName, element]) => {
    element.classList.toggle("is-hidden", viewName !== name);
  });
  document.querySelector("#breadcrumbCurrent").textContent = pageNames[name];
  document.querySelectorAll(".nav-item[data-view]").forEach((item) => {
    const active = item.dataset.view === name ||
      (name === "register" && item.dataset.view === "register");
    item.classList.toggle("is-active", active);
    if (active) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  });
  closeSidebar();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function closeSidebar() {
  document.querySelector("#sidebar").classList.remove("is-open");
  document.querySelector("#sidebarScrim").classList.remove("is-visible");
  document.querySelector("#menuToggle").setAttribute("aria-expanded", "false");
}

function showToast(message) {
  document.querySelector("#toastMessage").textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("is-visible"), 4000);
}

function createCell(text) {
  const cell = document.createElement("td");
  cell.textContent = text;
  return cell;
}

function createPatientRow(patient, includeRegistrationDate = false) {
  const row = document.createElement("tr");
  const nameCell = document.createElement("td");
  const nameWrap = document.createElement("span");
  nameWrap.className = "patient-name-cell";
  const initial = document.createElement("span");
  initial.className = "patient-initial";
  initial.textContent = patient.name.trim().charAt(0).toUpperCase();
  const name = document.createElement("span");
  name.textContent = patient.name;
  nameWrap.append(initial, name);
  nameCell.append(nameWrap);
  row.append(nameCell);

  if (includeRegistrationDate) {
    row.append(createCell(formatDate(patient.registeredAt)));
    row.append(createCell(patient.visitType));
    const statusCell = document.createElement("td");
    const status = document.createElement("span");
    status.className = "status-pill";
    status.textContent = "Terdaftar";
    statusCell.append(status);
    row.append(statusCell);
  } else {
    row.append(createCell(patient.phone));
    row.append(createCell(formatDate(patient.visitDate)));
    row.append(createCell(patient.visitType));
  }
  return row;
}

function renderPatients(searchTerm = "") {
  const query = searchTerm.trim().toLocaleLowerCase("id-ID");
  const filteredPatients = patients.filter((patient) =>
    patient.name.toLocaleLowerCase("id-ID").includes(query),
  );
  const recentBody = document.querySelector("#recentPatients");
  const directoryBody = document.querySelector("#patientRows");
  const total = patients.length;
  const todayCount = patients.filter((patient) => patient.registeredAt === localDate()).length;

  document.querySelector("#totalPatients").textContent = String(total);
  document.querySelector("#todayPatients").textContent = String(todayCount);
  document.querySelector("#savedPatients").textContent = String(total);
  document.querySelector("#patientCountLabel").textContent =
    `${filteredPatients.length} dari ${total} pasien`;

  recentBody.replaceChildren();
  const recentPatients = [...patients].reverse().slice(0, 4);
  if (recentPatients.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    const empty = document.createElement("div");
    empty.className = "empty-state";
    const icon = document.createElement("span");
    icon.className = "empty-icon";
    icon.textContent = "＋";
    const title = document.createElement("strong");
    title.textContent = "Belum ada pendaftaran";
    const message = document.createElement("span");
    message.textContent = "Data yang Anda tambahkan akan muncul di sini.";
    const link = document.createElement("button");
    link.className = "text-link";
    link.type = "button";
    link.dataset.view = "register";
    link.textContent = "Tambah pasien pertama →";
    empty.append(icon, title, message, link);
    cell.append(empty);
    row.append(cell);
    recentBody.append(row);
  } else {
    recentPatients.forEach((patient) => recentBody.append(createPatientRow(patient, true)));
  }

  directoryBody.replaceChildren();
  if (filteredPatients.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    const empty = document.createElement("div");
    empty.className = "empty-state";
    const icon = document.createElement("span");
    icon.className = "empty-icon";
    icon.textContent = "⌕";
    const title = document.createElement("strong");
    title.textContent = query ? "Pasien tidak ditemukan" : "Belum ada data pasien";
    const message = document.createElement("span");
    message.textContent = query
      ? "Coba periksa kembali kata kunci pencarian."
      : "Pendaftaran yang dibuat akan tampil di sini selama tab terbuka.";
    empty.append(icon, title, message);
    cell.append(empty);
    row.append(cell);
    directoryBody.append(row);
  } else {
    filteredPatients.forEach((patient) => directoryBody.append(createPatientRow(patient)));
  }
}

document.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-view]");
  if (trigger) setView(trigger.dataset.view);
});

document.querySelector("#menuToggle").addEventListener("click", (event) => {
  const open = document.querySelector("#sidebar").classList.toggle("is-open");
  document.querySelector("#sidebarScrim").classList.toggle("is-visible", open);
  event.currentTarget.setAttribute("aria-expanded", String(open));
});

document.querySelector("#sidebarScrim").addEventListener("click", closeSidebar);
document.querySelector("#cancelForm").addEventListener("click", () => {
  form.reset();
  setView("dashboard");
});
document.querySelector("#patientSearch").addEventListener("input", (event) => {
  renderPatients(event.currentTarget.value);
});
document.querySelector("#toastClose").addEventListener("click", () => {
  toast.classList.remove("is-visible");
  window.clearTimeout(toastTimeout);
});
phoneInput.addEventListener("input", () => {
  phoneInput.setCustomValidity(
    phoneInput.value && !phonePattern.test(phoneInput.value)
      ? "Masukkan nomor telepon yang valid."
      : "",
  );
});
form.addEventListener("reset", () => phoneInput.setCustomValidity(""));

form.elements.visitDate.value = localDate();
form.elements.birthDate.max = localDate();
document.querySelector("#todayLabel").textContent = new Intl.DateTimeFormat("id-ID", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
}).format(new Date());
document.querySelector("#currentYear").textContent = String(new Date().getFullYear());

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const values = new FormData(form);
  patients.push({
    name: String(values.get("name")).trim(),
    birthDate: String(values.get("birthDate")),
    gender: String(values.get("gender")),
    phone: String(values.get("phone")).trim(),
    visitDate: String(values.get("visitDate")),
    address: String(values.get("address")).trim(),
    visitType: String(values.get("visitType")),
    complaint: String(values.get("complaint")).trim(),
    registeredAt: localDate(),
  });

  form.reset();
  form.elements.visitDate.value = localDate();
  form.elements.birthDate.max = localDate();
  renderPatients();
  setView("patients");
  showToast("Pendaftaran berhasil ditambahkan ke sesi ini.");
});

renderPatients();
