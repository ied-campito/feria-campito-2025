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
  loadCatalogStands();
});

async function loadCatalogStands() {
  const grid = document.getElementById("catalogGrid");
  const loading = document.getElementById("loadingIndicator");
  const noResults = document.getElementById("noResults");
  if (!grid) return;

  loading.style.display = "block";
  noResults.style.display = "none";

  try {
    const q = query(collection(db, "stands"), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    grid.innerHTML = "";
    let count = 0;
    querySnapshot.forEach((doc) => {
      const stand = doc.data();
      const card = createStandCard(stand, doc.id);
      grid.appendChild(card);
      count++;
    });
    if (count === 0) noResults.style.display = "block";
  } catch (error) {
    grid.innerHTML = `<div class='alert alert-danger'>Error al cargar el catálogo</div>`;
  } finally {
    loading.style.display = "none";
  }
}

function createStandCard(stand, id) {
  const col = document.createElement("div");
  col.className = "col-md-4 mb-4 fade-in";
  const cover = stand.cover_image || (stand.images && stand.images[0]) || null;
  col.innerHTML = `
    <div class="md-card stand-card h-100">
      ${
        cover
          ? `<img src="${cover}" alt="${stand.name}" class="card-img-top">`
          : ""
      }
      <div class="card-body">
        <h5 class="card-title">${stand.name}</h5>
        <p class="card-text">${stand.short_description}</p>
        <p class="mb-1"><strong>Curso:</strong> ${stand.curso || "-"}</p>
        <p class="mb-1"><strong>Integrantes:</strong> ${
          Array.isArray(stand.integrantes) ? stand.integrantes.join(", ") : "-"
        }</p>
        <div class="d-flex align-items-center mb-2">
          <span class="badge bg-primary me-2">${stand.category}</span>
          ${
            stand.is_pet_related
              ? '<span class="badge badge-pet">PET</span>'
              : ""
          }
        </div>
        <button class="btn btn-outline-primary" data-id="${id}" onclick="showQuickView('${id}')">Vista rápida</button>
        <a href="stand.html?id=${id}" class="btn btn-primary ms-2">Ver más</a>
      </div>
    </div>
  `;
  return col;
}

window.showQuickView = async function (id) {
  // Implementación básica para vista rápida
  const modal = new bootstrap.Modal(document.getElementById("quickViewModal"));
  const standSnap = await getDoc(doc(db, "stands", id));
  if (!standSnap.exists()) return;
  const standData = standSnap.data();
  if (!standData) return;
  document.getElementById("modalStandName").textContent = standData.name;
  const modalImg = document.getElementById("modalStandImage");
  const modalCover =
    standData.cover_image || (standData.images && standData.images[0]) || null;
  if (modalCover) {
    modalImg.src = modalCover;
    modalImg.style.display = "block";
  } else {
    modalImg.style.display = "none";
  }
  document.getElementById("modalCategory").textContent = standData.category;
  document.getElementById("modalPetBadge").style.display =
    standData.is_pet_related ? "inline-block" : "none";
  document.getElementById("modalDescription").textContent =
    standData.short_description;
  document.getElementById("modalEmail").textContent =
    standData.contacts?.email || "-";
  document.getElementById("modalPhone").textContent =
    standData.contacts?.phone || "-";
  document.getElementById("modalCurso").textContent = standData.curso || "-";
  document.getElementById("modalIntegrantes").textContent = Array.isArray(
    standData.integrantes
  )
    ? standData.integrantes.join(", ")
    : "-";
  document.getElementById("modalViewMore").href = `stand.html?id=${id}`;
  modal.show();
};
