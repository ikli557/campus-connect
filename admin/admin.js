// Load events from localStorage
let events = JSON.parse(localStorage.getItem("findAFriendEvents")) || [];

/* -------- NAVIGATION -------- */
function showSection(id, el) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.getElementById(id).classList.add("active");

  document.querySelectorAll(".sidebar a").forEach(a => a.classList.remove("active"));
  el.classList.add("active");
}

function logout() {
  alert("Logged out (frontend only)");
  location.href = "login.html";
}

/* -------- EVENTS -------- */
const preview = document.getElementById("preview");
const imageInput = document.getElementById("eventImage");

imageInput.addEventListener("change", () => {
  if (imageInput.files[0]) {
    preview.src = URL.createObjectURL(imageInput.files[0]);
  } else {
    preview.src = "";
  }
});

function addEvent() {
  const title = document.getElementById("eventTitle").value;
  const desc = document.getElementById("eventDesc").value;
  const date = document.getElementById("eventDate").value;

  if (!title || !date) return alert("Title and date required");

  // Convert image to Base64
  let file = imageInput.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onloadend = function() {
      events.push({
        title, desc, date, image: reader.result
      });
      saveEvents();
    };
    reader.readAsDataURL(file);
  } else {
    events.push({ title, desc, date, image: "" });
    saveEvents();
  }
}

function saveEvents() {
  localStorage.setItem("findAFriendEvents", JSON.stringify(events));
  renderEvents();
  updateDashboard();
  clearForm();
}

function renderEvents() {
  const list = document.getElementById("eventList");
  list.innerHTML = "";

  events.forEach((e, i) => {
    list.innerHTML += `
      <div class="card">
        <b>${e.title}</b> (${e.date})
        <p>${e.desc}</p>
        ${e.image ? `<img src="${e.image}" style="width:100%; margin:10px 0; border-radius:8px;">` : ""}
        <button onclick="editEvent(${i})">Edit</button>
        <button onclick="deleteEvent(${i})">Delete</button>
      </div>
    `;
  });
}

function deleteEvent(i) {
  events.splice(i, 1);
  saveEvents();
}

function editEvent(i) {
  const e = events[i];
  document.getElementById("eventTitle").value = e.title;
  document.getElementById("eventDesc").value = e.desc;
  document.getElementById("eventDate").value = e.date;
  if (e.image) preview.src = e.image;

  events.splice(i, 1); // Remove the old event
  renderEvents();
}

function clearForm() {
  document.getElementById("eventTitle").value = "";
  document.getElementById("eventDesc").value = "";
  document.getElementById("eventDate").value = "";
  imageInput.value = "";
  preview.src = "";
}

function updateDashboard() {
  document.getElementById("totalEvents").textContent = events.length;
}

// Initial load
renderEvents();
updateDashboard();
