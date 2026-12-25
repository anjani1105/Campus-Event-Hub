// ========================================
// Helper: Generate crisp local SVG banners
// (so card images always load offline)
// ========================================
function createBanner(title, subtitle, colorStart, colorEnd, accentColor) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${colorStart}" />
          <stop offset="100%" stop-color="${colorEnd}" />
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill="url(#bg)" />
      <circle cx="560" cy="70" r="110" fill="${accentColor}" opacity="0.22" />
      <circle cx="90" cy="310" r="140" fill="#ffffff" opacity="0.08" />
      <rect x="44" y="218" width="64" height="6" rx="3" fill="${accentColor}" />
      <text x="44" y="262" fill="#ffffff" font-family="Segoe UI, sans-serif" font-size="34" font-weight="700">${title}</text>
      <text x="44" y="298" fill="#e2e8f0" font-family="Segoe UI, sans-serif" font-size="20" font-weight="500">${subtitle}</text>
    </svg>
  `.trim();

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

// ========================================
// Sample Campus Event Data
// ========================================
const events = [
  {
    id: "tech-hackathon-2026",
    title: "CodeSprint 24h Hackathon",
    category: "Technical",
    date: "Jan 18, 2027",
    location: "Innovation Lab, Block B",
    description:
      "Team up to build practical web, mobile, or AI solutions in 24 hours. Mentors, snacks, and prizes included.",
    image: "assets/hackathon.jpg",
  },
  {
    id: "cultural-music-night",
    title: "Rhythm & Lights Music Night",
    category: "Cultural",
    date: "Jan 22, 2027",
    location: "Open Air Amphitheatre",
    description:
      "An evening of live student bands, acoustic sets, and dance performances under the stars.",
    image: createBanner(
      "Rhythm & Lights",
      "Live Music & Dance Night",
      "#3b0764",
      "#a21caf",
      "#f0abfc"
    ),
  },
  {
    id: "workshop-web-dev",
    title: "Web Dev Bootcamp: HTML to JS",
    category: "Workshop",
    date: "Jan 25, 2027",
    location: "Seminar Hall 2",
    description:
      "A beginner-friendly hands-on session covering semantic HTML, responsive CSS Grid, and DOM scripting.",
    image: "assets/web-dev.jpg",
  },
  {
    id: "tech-robotics-expo",
    title: "Autonomous Robotics Expo",
    category: "Technical",
    date: "Jan 29, 2027",
    location: "Main Auditorium",
    description:
      "Watch line-following bots, mini-drones, and smart sensors built by campus engineering clubs.",
    image: createBanner(
      "Robotics Expo",
      "Live Bot Demos & Challenges",
      "#1e1b4b",
      "#6d28d9",
      "#c4b5fd"
    ),
  },
  {
    id: "cultural-art-fest",
    title: "Canvas & Craft Art Fest",
    category: "Cultural",
    date: "Feb 03, 2027",
    location: "Student Activity Center",
    description:
      "Showcase your paintings, photography, and handmade crafts, or join our live mural wall.",
    image: createBanner(
      "Canvas & Craft",
      "Student Art Exhibition",
      "#2e1065",
      "#9333ea",
      "#e9d5ff"
    ),
  },
  {
    id: "workshop-ui-ux",
    title: "UI/UX Design & Prototyping Lab",
    category: "Workshop",
    date: "Feb 06, 2027",
    location: "Design Studio 104",
    description:
      "Learn wireframing, visual hierarchy, and mobile-first layouts through practical design exercises.",
    image: "assets/ui-ux.jpg",
  },
];

// ========================================
// DOM References
// ========================================
const eventsGrid = document.getElementById("events-grid");
const resultsSummary = document.getElementById("results-summary");
const emptyState = document.getElementById("empty-state");
const searchInput = document.getElementById("search-input");
const filterButtons = document.querySelectorAll(".filter-btn");
const resetFiltersBtn = document.getElementById("reset-filters-btn");
const navToggle = document.getElementById("nav-toggle");
const primaryNav = document.getElementById("primary-nav");
const eventsNavLink = document.querySelector('a.nav-link[href="#events"]:not(#my-registrations-link)');
const myRegistrationsLink = document.getElementById("my-registrations-link");
const registeredCount = document.getElementById("registered-count");
const emptyStateMessage = emptyState.querySelector("p");

// Modal DOM references
const registrationModal = document.getElementById("registration-modal");
const modalCloseBtn = document.getElementById("modal-close-btn");
const modalCancelBtn = document.getElementById("modal-cancel-btn");
const modalEventTitle = document.getElementById("modal-event-title");
const modalEventMeta = document.getElementById("modal-event-meta");
const registrationForm = document.getElementById("registration-form");
const studentNameInput = document.getElementById("student-name");
const studentEmailInput = document.getElementById("student-email");
const studentIdInput = document.getElementById("student-id");
const formError = document.getElementById("form-error");
const toast = document.getElementById("toast");

// ========================================
// App State & Local Storage
// ========================================
const STORAGE_KEY = "campusEventRegistrations";
let selectedCategory = "all";
let searchQuery = "";
let showRegisteredOnly = false;
let activeEventId = null;
let toastTimer = null;

function loadRegistrations() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
}

function saveRegistrations(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Storage might be unavailable in strict private browsing modes
  }
}

let registrations = loadRegistrations();

function isRegistered(eventId) {
  return Boolean(registrations[eventId]);
}

function updateRegisteredCount() {
  const count = Object.keys(registrations).filter((id) =>
    events.some((event) => event.id === id)
  ).length;
  registeredCount.textContent = String(count);
}

function showToast(message) {
  toast.textContent = message;
  toast.hidden = false;

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 3500);
}

// ========================================
// Render Event Cards
// ========================================
function createEventCard(event) {
  const card = document.createElement("article");
  card.className = "event-card";

  const badgeClass = event.category.toLowerCase();
  const registered = isRegistered(event.id);

  card.innerHTML = `
    <div class="event-image-wrap">
      <img
        src="${event.image}"
        alt="${event.title}"
        class="event-image"
        loading="lazy"
      />
      <span class="category-badge ${badgeClass}">${event.category}</span>
    </div>
    <div class="event-body">
      <p class="event-date">${event.date}</p>
      <h3 class="event-title">${event.title}</h3>
      <p class="event-description">${event.description}</p>
      <div class="event-footer">
        <span class="event-location">${event.location}</span>
        <button
          type="button"
          class="btn ${registered ? "btn-registered" : "btn-primary"} register-btn"
          data-event-id="${event.id}"
          ${registered ? "disabled" : ""}
        >
          ${registered ? "Registered &#10003;" : "Register"}
        </button>
      </div>
    </div>
  `;

  return card;
}

function renderEvents(eventList) {
  eventsGrid.innerHTML = "";

  if (eventList.length === 0) {
    emptyState.hidden = false;
    resultsSummary.textContent = "Showing 0 events";
    return;
  }

  emptyState.hidden = true;
  resultsSummary.textContent = `Showing ${eventList.length} ${
    eventList.length === 1 ? "event" : "events"
  }`;

  eventList.forEach((event) => {
    eventsGrid.appendChild(createEventCard(event));
  });
}

// ========================================
// Search & Category Filtering
// ========================================
function getFilteredEvents() {
  const query = searchQuery.trim().toLowerCase();

  return events.filter((event) => {
    const matchesRegistered = !showRegisteredOnly || isRegistered(event.id);
    const matchesCategory =
      selectedCategory === "all" || event.category === selectedCategory;

    const matchesSearch =
      query === "" ||
      event.title.toLowerCase().includes(query) ||
      event.description.toLowerCase().includes(query) ||
      event.category.toLowerCase().includes(query) ||
      event.date.toLowerCase().includes(query) ||
      event.location.toLowerCase().includes(query);

    return matchesRegistered && matchesCategory && matchesSearch;
  });
}

function updateActiveFilterButton() {
  filterButtons.forEach((button) => {
    const isActive = button.dataset.category === selectedCategory;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function updateNavActiveState() {
  myRegistrationsLink.classList.toggle("active", showRegisteredOnly);
  if (eventsNavLink) {
    eventsNavLink.classList.toggle("active", !showRegisteredOnly);
  }
}

function applyFilters() {
  const filteredEvents = getFilteredEvents();
  renderEvents(filteredEvents);
  updateNavActiveState();

  if (filteredEvents.length === 0) {
    emptyStateMessage.textContent = showRegisteredOnly
      ? "You have not registered for any matching events yet."
      : "No events matched your search or selected category.";
    return;
  }

  const countWord = filteredEvents.length === 1 ? "event" : "events";
  const scopeLabel = showRegisteredOnly ? "registered " : "";
  const categoryLabel =
    selectedCategory === "all" ? "all categories" : selectedCategory;

  resultsSummary.textContent = searchQuery.trim()
    ? `Showing ${filteredEvents.length} ${scopeLabel}${countWord} in ${categoryLabel} for "${searchQuery.trim()}"`
    : `Showing ${filteredEvents.length} ${scopeLabel}${countWord} in ${categoryLabel}`;
}

searchInput.addEventListener("input", (event) => {
  searchQuery = event.target.value;
  applyFilters();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    selectedCategory = button.dataset.category;
    updateActiveFilterButton();
    applyFilters();
  });
});

resetFiltersBtn.addEventListener("click", () => {
  selectedCategory = "all";
  searchQuery = "";
  showRegisteredOnly = false;
  searchInput.value = "";
  updateActiveFilterButton();
  applyFilters();
});

// ========================================
// Event Registration Modal
// ========================================
function showFormError(message) {
  formError.textContent = message;
  formError.hidden = false;
}

function clearFormError() {
  formError.textContent = "";
  formError.hidden = true;
}

function openRegistrationModal(eventId) {
  const selectedEvent = events.find((item) => item.id === eventId);
  if (!selectedEvent || isRegistered(eventId)) return;

  activeEventId = eventId;
  modalEventTitle.textContent = selectedEvent.title;
  modalEventMeta.textContent = `${selectedEvent.date} • ${selectedEvent.category} • ${selectedEvent.location}`;
  registrationForm.reset();
  clearFormError();
  registrationModal.hidden = false;
  studentNameInput.focus();
}

function closeRegistrationModal() {
  registrationModal.hidden = true;
  activeEventId = null;
  clearFormError();
}

// Event delegation for dynamically rendered Register buttons
eventsGrid.addEventListener("click", (event) => {
  const button = event.target.closest(".register-btn");
  if (!button || button.disabled) return;
  openRegistrationModal(button.dataset.eventId);
});

modalCloseBtn.addEventListener("click", closeRegistrationModal);
modalCancelBtn.addEventListener("click", closeRegistrationModal);

registrationModal.addEventListener("click", (event) => {
  if (event.target === registrationModal) {
    closeRegistrationModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !registrationModal.hidden) {
    closeRegistrationModal();
  }
});

registrationForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = studentNameInput.value.trim();
  const email = studentEmailInput.value.trim();
  const studentId = studentIdInput.value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!name) {
    showFormError("Please enter your full name.");
    studentNameInput.focus();
    return;
  }

  if (!emailPattern.test(email)) {
    showFormError("Please enter a valid college email address.");
    studentEmailInput.focus();
    return;
  }

  if (!studentId) {
    showFormError("Please enter your Student ID or Roll No.");
    studentIdInput.focus();
    return;
  }

  if (!activeEventId) return;

  const selectedEvent = events.find((item) => item.id === activeEventId);
  registrations[activeEventId] = {
    name,
    email,
    studentId,
    registeredAt: new Date().toISOString(),
  };

  saveRegistrations(registrations);
  updateRegisteredCount();
  closeRegistrationModal();
  applyFilters();

  if (selectedEvent) {
    showToast(`Registered for ${selectedEvent.title}!`);
  }
});

// ========================================
// Navigation & My Registrations View
// ========================================
navToggle.addEventListener("click", () => {
  const isOpen = primaryNav.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

primaryNav.addEventListener("click", (event) => {
  const clickedLink = event.target.closest(".nav-link");
  if (!clickedLink) return;

  if (clickedLink === myRegistrationsLink) {
    showRegisteredOnly = true;
    applyFilters();
  } else {
    showRegisteredOnly = false;
    applyFilters();
  }

  primaryNav.classList.remove("is-open");
  navToggle.setAttribute("aria-expanded", "false");
});

// Initial render
updateRegisteredCount();
applyFilters();
