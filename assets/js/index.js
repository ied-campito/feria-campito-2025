import { db } from "./firebase-init.js";
import "./ripple.js";
import {
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

document.addEventListener("DOMContentLoaded", () => {
  initializeSearchFilters();
  loadFeaturedStands();
  loadUpcomingEvents();
  initAnimations();
});

// Inicializar filtros de búsqueda
function initializeSearchFilters() {
  const filterButtons = document.querySelectorAll("[data-filter]");
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      filterButtons.forEach((btn) => btn.classList.remove("active"));
      button.classList.add("active");

      const filter = button.dataset.filter;
      performSearch(filter);
    });
  });

  // Inicializar búsqueda por texto
  const searchInput = document.getElementById("searchInput");
  const searchBtn = document.querySelector(".search-container .btn-primary");

  searchInput?.addEventListener(
    "input",
    debounce(() => {
      performSearch(getCurrentFilter(), searchInput.value);
    }, 300)
  );

  searchBtn?.addEventListener("click", () => {
    performSearch(getCurrentFilter(), searchInput.value);
  });
}

// Cargar stands destacados
async function loadFeaturedStands() {
  const standsContainer = document.getElementById("featuredStands");
  if (!standsContainer) return;

  try {
    const q = query(
      collection(db, "stands"),
      orderBy("createdAt", "desc"),
      limit(3)
    );

    const querySnapshot = await getDocs(q);
    standsContainer.innerHTML = "";

    querySnapshot.forEach((doc) => {
      const stand = doc.data();
      // Ensure featured cards use cover image if present
      stand._cover =
        stand.cover_image || (stand.images && stand.images[0]) || null;
      const card = createStandCard(stand, doc.id);
      standsContainer.appendChild(card);
    });
  } catch (error) {
    console.error("Error al cargar stands destacados:", error);
  }
}

// Cargar próximos eventos
async function loadUpcomingEvents() {
  const eventsContainer = document.getElementById("upcomingEvents");
  if (!eventsContainer) return;

  try {
    const now = new Date();
    const q = query(
      collection(db, "events"),
      where("startDateTime", ">=", now),
      orderBy("startDateTime"),
      limit(3)
    );

    const querySnapshot = await getDocs(q);
    eventsContainer.innerHTML = "";

    querySnapshot.forEach((doc) => {
      const event = doc.data();
      const card = createEventCard(event, doc.id);
      eventsContainer.appendChild(card);
    });
  } catch (error) {
    console.error("Error al cargar eventos:", error);
  }
}

// Crear tarjeta de stand
function createStandCard(stand, id) {
  const col = document.createElement("div");
  col.className = "col-md-4 mb-4";

  col.innerHTML = `
    <div class="md-card h-100">
      ${
        stand.cover_image || stand._cover || (stand.images && stand.images[0])
          ? `<img src="${
              stand.cover_image || stand._cover || stand.images[0]
            }" class="card-img-top" alt="${stand.name}">`
          : ""
      }
      <div class="card-body">
        <h5 class="card-title">${stand.name}</h5>
        <p class="card-text">${stand.short_description}</p>
        <div class="d-flex align-items-center mb-3">
          <span class="badge bg-primary me-2">${stand.category}</span>
          ${
            stand.is_pet_related
              ? '<span class="badge badge-pet">PET</span>'
              : ""
          }
        </div>
        <a href="stand.html?id=${id}" class="btn btn-primary">Ver más</a>
      </div>
    </div>
  `;

  return col;
}

// Crear tarjeta de evento
function createEventCard(event, id) {
  const col = document.createElement("div");
  col.className = "col-md-4 mb-4";

  const date = event.startDateTime.toDate();

  col.innerHTML = `
    <div class="md-card h-100">
      <div class="card-body">
        <div class="d-flex align-items-center mb-3">
          <div class="event-date text-center me-3">
            <span class="d-block h4 mb-0">${date.getDate()}</span>
            <small class="text-muted">${date.toLocaleString("es", {
              month: "short",
            })}</small>
          </div>
          <h5 class="card-title mb-0">${event.title}</h5>
        </div>
        <p class="card-text">${event.description.substring(0, 100)}...</p>
        <div class="mt-3">
          <i class="fas fa-map-marker-alt me-2"></i>${event.location}
        </div>
        <a href="eventos.html?id=${id}" class="btn btn-outline-primary mt-3">Más información</a>
      </div>
    </div>
  `;

  return col;
}

// Inicializar animaciones
function initAnimations() {
  const animatedElements = document.querySelectorAll(".fade-in");

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    });
  });

  animatedElements.forEach((element) => {
    observer.observe(element);
  });
}

// Utilidades
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

function getCurrentFilter() {
  const activeFilter = document.querySelector("[data-filter].active");
  return activeFilter ? activeFilter.dataset.filter : "all";
}

async function performSearch(filter, searchText = "") {
  // Implementar lógica de búsqueda aquí
  console.log("Búsqueda:", { filter, searchText });
}
