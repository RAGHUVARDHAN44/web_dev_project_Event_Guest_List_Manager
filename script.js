// Event Guest List Manager: multiple events, guest CRUD, LocalStorage and Fetch API.

// Each event is an object containing its own guest array.
let events = JSON.parse(localStorage.getItem("guestManagerEvents")) || [
  { id: 1, name: "My First Event", guests: [] }
];
let activeEventId = events[0].id;

const guestForm = document.getElementById("guestForm");
const guestTableBody = document.getElementById("guestTableBody");
const searchInput = document.getElementById("searchInput");
const filterSelect = document.getElementById("filterSelect");

function getActiveEvent() {
  return events.find(event => event.id === activeEventId);
}

// Save all events and their guest lists in browser LocalStorage.
function saveEvents() {
  localStorage.setItem("guestManagerEvents", JSON.stringify(events));
}

// Fill the event dropdown and show which event is currently selected.
function renderEventOptions() {
  const select = document.getElementById("eventSelect");
  select.innerHTML = "";

  events.forEach(event => {
    const option = document.createElement("option");
    option.value = event.id;
    option.textContent = event.name;
    select.appendChild(option);
  });

  select.value = activeEventId;
  document.getElementById("activeEventName").textContent = getActiveEvent().name;
}

// Update counts for the currently selected event.
function updateSummary() {
  const guests = getActiveEvent().guests;
  const confirmedGuests = guests.filter(guest => guest.confirmed).length;

  // reduce() adds the members of confirmed guests only.
  const confirmedMembers = guests.reduce((total, guest) => {
    return total + (guest.confirmed ? guest.members : 0);
  }, 0);

  document.getElementById("totalGuests").textContent = guests.length;
  document.getElementById("confirmedGuests").textContent = confirmedGuests;
  document.getElementById("confirmedMembers").textContent = confirmedMembers;
}

// READ: show guests from the active event in the HTML table.
function renderGuests() {
  const guests = getActiveEvent().guests;
  const searchText = searchInput.value.toLowerCase().trim();
  const foodFilter = filterSelect.value;

  const visibleGuests = guests.filter(guest => {
    const matchesName = guest.guestName.toLowerCase().includes(searchText);
    const matchesFood = foodFilter === "All" || guest.foodPref === foodFilter;
    return matchesName && matchesFood;
  });

  guestTableBody.innerHTML = "";
  document.getElementById("emptyState").style.display =
    visibleGuests.length === 0 ? "block" : "none";

  visibleGuests.forEach(guest => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${escapeHTML(guest.guestName)}</td>
      <td>${guest.members}</td>
      <td><span class="food-tag ${guest.foodPref === "Veg" ? "veg" : "nonveg"}">${guest.foodPref}</span></td>
      <td><span class="status ${guest.confirmed ? "confirmed" : "pending"}">${guest.confirmed ? "Confirmed" : "Pending"}</span></td>
      <td>
        <button class="action-btn" data-action="toggle" data-id="${guest.id}">
          ${guest.confirmed ? "Set pending" : "Confirm RSVP"}
        </button>
        <button class="action-btn delete" data-action="delete" data-id="${guest.id}">Delete</button>
      </td>`;
    guestTableBody.appendChild(row);
  });

  updateSummary();
}

// Escape special characters before placing a guest name into table HTML.
function escapeHTML(value) {
  return value.replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}

// CREATE: validate the form and add a guest to the active event's array.
guestForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const guestName = document.getElementById("guestName").value.trim();
  const members = Number(document.getElementById("members").value);
  const foodPref = document.getElementById("foodPref").value;
  const message = document.getElementById("formMessage");

  if (!guestName) {
    message.textContent = "Please enter the guest's name.";
    return;
  }
  if (!Number.isInteger(members) || members <= 0) {
    message.textContent = "Members count must be a whole number greater than 0.";
    return;
  }

  const guest = {
    id: Date.now(),
    guestName: guestName,
    members: members,
    foodPref: foodPref,
    confirmed: false
  };

  getActiveEvent().guests.push(guest);
  saveEvents();
  renderGuests();
  guestForm.reset();
  document.getElementById("members").value = 1;
  message.textContent = "Guest added to " + getActiveEvent().name + "!";
});

// UPDATE: change a guest's RSVP status.
function confirmGuest(id) {
  const guest = getActiveEvent().guests.find(item => item.id === id);
  if (guest) {
    guest.confirmed = !guest.confirmed;
    saveEvents();
    renderGuests();
  }
}

// DELETE or UPDATE a guest using the table's click event.
guestTableBody.addEventListener("click", function(event) {
  const button = event.target.closest("button");
  if (!button) return;

  const id = Number(button.dataset.id);
  if (button.dataset.action === "toggle") {
    confirmGuest(id);
  } else if (button.dataset.action === "delete") {
    const currentEvent = getActiveEvent();
    currentEvent.guests = currentEvent.guests.filter(guest => guest.id !== id);
    saveEvents();
    renderGuests();
  }
});

// Switch between events. Every event keeps its own guests.
document.getElementById("eventSelect").addEventListener("change", function() {
  activeEventId = Number(this.value);
  searchInput.value = "";
  filterSelect.value = "All";
  document.getElementById("formMessage").textContent = "";
  renderEventOptions();
  renderGuests();
});

// CREATE: add a new event with an empty guest list.
document.getElementById("addEventButton").addEventListener("click", function() {
  const name = prompt("Enter a name for your new event:");
  if (name === null) return;
  if (!name.trim()) {
    document.getElementById("eventMessage").textContent = "Event name cannot be empty.";
    return;
  }

  const newEvent = { id: Date.now(), name: name.trim(), guests: [] };
  events.push(newEvent);
  activeEventId = newEvent.id;
  saveEvents();
  searchInput.value = "";
  filterSelect.value = "All";
  renderEventOptions();
  renderGuests();
  document.getElementById("eventMessage").textContent = "New event created!";
});

// UPDATE: rename the currently selected event.
document.getElementById("renameEventButton").addEventListener("click", function() {
  const currentEvent = getActiveEvent();
  const newName = prompt("Enter the new event name:", currentEvent.name);
  if (newName === null) return;
  if (!newName.trim()) {
    document.getElementById("eventMessage").textContent = "Event name cannot be empty.";
    return;
  }

  currentEvent.name = newName.trim();
  saveEvents();
  renderEventOptions();
  document.getElementById("eventMessage").textContent = "Event renamed successfully.";
});

// DELETE: remove the selected event. Keep at least one event in the manager.
document.getElementById("deleteEventButton").addEventListener("click", function() {
  if (events.length === 1) {
    document.getElementById("eventMessage").textContent = "You must keep at least one event.";
    return;
  }

  const currentEvent = getActiveEvent();
  const shouldDelete = confirm('Delete "' + currentEvent.name + '" and its guest list?');
  if (!shouldDelete) return;

  events = events.filter(event => event.id !== activeEventId);
  activeEventId = events[0].id;
  saveEvents();
  renderEventOptions();
  renderGuests();
  document.getElementById("eventMessage").textContent = "Event deleted.";
});

// Search and food preference filters apply to the active event only.
searchInput.addEventListener("input", renderGuests);
filterSelect.addEventListener("change", renderGuests);

// FETCH API: get a random meal idea from TheMealDB.
document.getElementById("mealButton").addEventListener("click", async function() {
  const mealText = document.getElementById("mealText");
  const mealLink = document.getElementById("mealLink");
  mealText.textContent = "Loading a meal idea...";
  mealLink.hidden = true;

  try {
    const response = await fetch("https://www.themealdb.com/api/json/v1/1/random.php");
    if (!response.ok) throw new Error("API request failed");
    const data = await response.json();
    const meal = data.meals[0];

    mealText.textContent = `${meal.strMeal} — ${meal.strArea || "Try this recipe"} cuisine.`;
    mealLink.href = meal.strSource || meal.strYoutube || "https://www.themealdb.com/";
    mealLink.hidden = false;
  } catch (error) {
    mealText.textContent = "Could not fetch a meal right now. Please check your internet and try again.";
  }
});

// Load saved events when the page opens.
renderEventOptions();
renderGuests();
