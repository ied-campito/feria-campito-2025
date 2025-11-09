import { db } from "./firebase-init.js";
import "./ripple.js";
import {
  collection,
  query,
  orderBy,
  getDocs,
  doc,
  getDoc,
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

document.addEventListener("DOMContentLoaded", () => {
  loadTalleres();
  const filterBtn = document.getElementById("filterDates");
  filterBtn?.addEventListener("click", () => {
    loadTalleres();
  });

  // Add event listener for "ver más" buttons
  document.addEventListener("click", async (e) => {
    if (e.target.matches(".btn-outline-primary[data-id]")) {
      e.preventDefault();
      const eventId = e.target.dataset.id;
      const eventRef = doc(db, "events", eventId);

      try {
        const eventDoc = await getDoc(eventRef);
        if (eventDoc.exists()) {
          showEventDetails(eventDoc.data(), eventId);
        }
      } catch (error) {
        console.error("Error al cargar detalles:", error);
      }
    }
  });
});

async function loadTalleres() {
  const container = document.getElementById("eventsList");
  if (!container) return;
  container.innerHTML = "";
  const startDateInput = document.getElementById("startDate");
  const endDateInput = document.getElementById("endDate");
  const startDate = startDateInput?.value
    ? new Date(startDateInput.value)
    : null;
  const endDate = endDateInput?.value ? new Date(endDateInput.value) : null;

  try {
    const q = query(collection(db, "events"), orderBy("startDateTime", "asc"));
    const querySnapshot = await getDocs(q);

    const row = document.createElement("div");
    row.className = "row g-4";
    let count = 0;

    querySnapshot.forEach((doc) => {
      const event = doc.data();
      const eventDate = event.startDateTime?.toDate
        ? event.startDateTime.toDate()
        : new Date(event.startDateTime);
      if (startDate && eventDate < startDate) return;
      if (endDate && eventDate > endDate) return;
      const card = createTallerCard(event, doc.id);
      row.appendChild(card);
      count++;
    });

    if (count === 0) {
      container.innerHTML = `<div class='alert alert-info'>No se encontraron talleres para las fechas seleccionadas.</div>`;
    } else {
      container.appendChild(row);
    }
  } catch (error) {
    container.innerHTML = `<div class='alert alert-danger'>Error al cargar los talleres</div>`;
  }
}

// Function to format event date-time
function formatDateTime(timestamp) {
  if (!timestamp) return "";
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return date.toLocaleString("es-CO", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Function to show event details in a modal
function showEventDetails(event, eventId) {
  // Create modal if it doesn't exist
  let modal = document.getElementById("eventModal");
  if (!modal) {
    const modalHTML = `
      <div class="modal fade" id="eventModal" tabindex="-1">
        <div class="modal-dialog modal-lg modal-dialog-centered">
            <div class="modal-content md-card">
            <div class="modal-header">
              <h5 class="modal-title"></h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body"></div>
          </div>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML("beforeend", modalHTML);
    modal = document.getElementById("eventModal");
  }

  // Format event details
  const modalTitle = modal.querySelector(".modal-title");
  const modalBody = modal.querySelector(".modal-body");

  modalTitle.textContent = event.title;

  const content = `
    <div class="row">
      <div class="col-md-12">
        <div class="mb-4">
          <p class="text-muted">
            <i class="fas fa-calendar-alt me-2"></i>${formatDateTime(
              event.startDateTime
            )}
            ${event.endDateTime ? `- ${formatDateTime(event.endDateTime)}` : ""}
          </p>
          <p class="text-muted">
            <i class="fas fa-map-marker-alt me-2"></i>${
              event.location || "Ubicación por confirmar"
            }
          </p>
        </div>
        <div class="mb-4">
          <h6 class="fw-bold">Descripción</h6>
          <p>${event.description || "Sin descripción disponible"}</p>
        </div>
        ${
          event.speakers && event.speakers.length
            ? `
          <div class="mb-4">
            <h6 class="fw-bold">Ponentes</h6>
            <ul class="list-unstyled">
              ${event.speakers
                .map(
                  (speaker) =>
                    `<li><i class="fas fa-user me-2"></i>${speaker}</li>`
                )
                .join("")}
            </ul>
          </div>
        `
            : ""
        }
        ${
          event.stands_linked && event.stands_linked.length
            ? `
          <div>
            <h6 class="fw-bold">Stands Relacionados</h6>
            <div class="stands-linked" id="linkedStands-${eventId}">
              <p class="text-muted">Cargando stands relacionados...</p>
            </div>
          </div>
        `
            : ""
        }
      </div>
    </div>
  `;

  modalBody.innerHTML = content;

  // Show modal
  const bsModal = new bootstrap.Modal(modal);
  bsModal.show();

  // Load linked stands if any
  if (event.stands_linked && event.stands_linked.length) {
    loadLinkedStands(event.stands_linked, eventId);
  }
}

// Function to load linked stands
async function loadLinkedStands(standIds, eventId) {
  const container = document.getElementById(`linkedStands-${eventId}`);
  if (!container) return;

  try {
    const linkedStands = [];
    for (const standId of standIds) {
      const standDoc = await getDoc(doc(db, "stands", standId));
      if (standDoc.exists()) {
        linkedStands.push(standDoc.data());
      }
    }

    if (linkedStands.length) {
      container.innerHTML = `
        <div class="list-group list-group-flush">
          ${linkedStands
            .map(
              (stand, index) => `
            <a href="stand.html?id=${
              standIds[index]
            }" class="list-group-item list-group-item-action">
              <div class="d-flex w-100 justify-content-between">
                <h6 class="mb-1">${stand.name}</h6>
                <small class="text-muted">${stand.category}</small>
              </div>
              <p class="mb-1 text-truncate">${stand.short_description || ""}</p>
            </a>
          `
            )
            .join("")}
        </div>
      `;
    } else {
      container.innerHTML =
        '<p class="text-muted">No se encontraron stands relacionados</p>';
    }
  } catch (error) {
    console.error("Error al cargar stands relacionados:", error);
    container.innerHTML =
      '<p class="text-danger">Error al cargar stands relacionados</p>';
  }
}

function createTallerCard(event, id) {
  const col = document.createElement("div");
  col.className = "col-md-4 mb-4 fade-in";
  const date = event.startDateTime?.toDate
    ? event.startDateTime.toDate()
    : new Date(event.startDateTime);
  col.innerHTML = `
    <div class="md-card h-100 taller-card">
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
        <p class="card-text">${
          event.description?.substring(0, 100) || ""
        }...</p>
        <div class="mt-3">
          <i class="fas fa-map-marker-alt me-2"></i>${event.location || ""}
        </div>
        <a href="#" class="btn btn-outline-primary mt-3" data-id="${id}">Más información</a>
      </div>
    </div>
  `;
  return col;
}
