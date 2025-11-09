import { db } from "./firebase-init.js";
import "./ripple.js";
import {
  doc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  if (!id) {
    document.getElementById("standDetail").innerHTML =
      "<div class='alert alert-warning'>ID de stand no proporcionado.</div>";
    return;
  }

  loadStandDetail(id);
});

async function loadStandDetail(id) {
  try {
    const standRef = doc(db, "stands", id);
    const standSnap = await getDoc(standRef);

    if (!standSnap.exists()) {
      document.getElementById("standDetail").innerHTML =
        "<div class='alert alert-danger'>Stand no encontrado.</div>";
      return;
    }

    const stand = standSnap.data();

    // Main info
    document.getElementById("standName").textContent = stand.name || "-";
    document.getElementById("standCategory").textContent =
      stand.category || "-";
    document.getElementById("petBadge").style.display = stand.is_pet_related
      ? "inline-block"
      : "none";
    document.getElementById("shortDescription").textContent =
      stand.short_description || "";
    document.getElementById("standDescription").innerHTML =
      stand.long_description || "";

    // Show cover image (if any)
    const cover =
      stand.cover_image ||
      (Array.isArray(stand.images) && stand.images[0]) ||
      null;
    const firstCard = document.querySelector("#standDetail .md-card");
    if (cover && firstCard) {
      // insert cover image above title
      const titleEl = document.getElementById("standName");
      if (titleEl) {
        const imgEl = document.createElement("img");
        imgEl.src = cover;
        imgEl.alt = stand.name || "";
        imgEl.className = "img-fluid mb-3 rounded";
        titleEl.parentNode.insertBefore(imgEl, titleEl);
      }
    }

    // Gallery (only show additional images)
    const gallery = document.getElementById("imageGallery");
    const galleryCard = gallery ? gallery.closest(".md-card") : null;
    gallery.innerHTML = "";
    const images = Array.isArray(stand.images) ? stand.images : [];
    if (!images || images.length === 0) {
      // hide gallery card if no additional images
      if (galleryCard) galleryCard.style.display = "none";
    } else {
      images.forEach((src) => {
        const col = document.createElement("div");
        col.className = "col-6 col-md-4";
        col.innerHTML = `
          <div class="card border-0">
            <img src="${src}" class="img-fluid rounded clickable-image" style="cursor:pointer" />
          </div>
        `;
        gallery.appendChild(col);
      });

      // Image modal handler (delegation)
      gallery.querySelectorAll(".clickable-image").forEach((img) => {
        img.addEventListener("click", (e) => {
          const modalImg = document.getElementById("modalImage");
          modalImg.src = e.currentTarget.src;
          const modal = new bootstrap.Modal(
            document.getElementById("imageModal")
          );
          modal.show();
        });
      });
      if (galleryCard) galleryCard.style.display = "block";
    }

    // Contact info
    document.getElementById("contactEmail").textContent =
      stand.contacts?.email || "-";
    document.getElementById("contactPhone").textContent =
      stand.contacts?.phone || "-";

    // Social links
    const social = stand.contacts?.social || {};
    const socialContainer = document.getElementById("socialLinks");
    socialContainer.innerHTML = "";
    if (social.instagram) {
      socialContainer.insertAdjacentHTML(
        "beforeend",
        `<a href="https://instagram.com/${social.instagram.replace(
          /^@/,
          ""
        )}" target="_blank" class="me-2 text-muted"><i class="fab fa-instagram fa-lg"></i></a>`
      );
    }
    if (social.facebook) {
      socialContainer.insertAdjacentHTML(
        "beforeend",
        `<a href="https://facebook.com/${social.facebook}" target="_blank" class="me-2 text-muted"><i class="fab fa-facebook fa-lg"></i></a>`
      );
    }
    if (social.website) {
      socialContainer.insertAdjacentHTML(
        "beforeend",
        `<a href="${social.website}" target="_blank" class="me-2 text-muted"><i class="fas fa-link fa-lg"></i></a>`
      );
    }

    // Tags
    const tagsContainer = document.getElementById("tagsList");
    tagsContainer.innerHTML = "";
    const tags = Array.isArray(stand.tags) ? stand.tags : [];
    tags.forEach((t) => {
      const span = document.createElement("span");
      span.className = "badge bg-secondary";
      span.textContent = t;
      tagsContainer.appendChild(span);
    });

    // Load related events (talleres) that reference this stand
    loadRelatedTalleres(id);

    // Curso e integrantes
    document.getElementById("standCurso").textContent = stand.curso || "-";
    document.getElementById("standIntegrantes").textContent = Array.isArray(
      stand.integrantes
    )
      ? stand.integrantes.join(", ")
      : "-";
  } catch (error) {
    console.error("Error cargando stand:", error);
    document.getElementById(
      "standDetail"
    ).innerHTML = `<div class='alert alert-danger'>Error al cargar el stand.</div>`;
  }
}

async function loadRelatedTalleres(standId) {
  try {
    // Buscar eventos cuya lista stands_linked contiene el id del stand
    const eventsRef = collection(db, "events");
    const q = query(
      eventsRef,
      where("stands_linked", "array-contains", standId)
    );
    const querySnapshot = await getDocs(q);

    const container = document.getElementById("relatedEvents");
    container.innerHTML = "";
    if (querySnapshot.empty) {
      container.innerHTML =
        "<p class='text-muted'>No hay talleres relacionados.</p>";
      return;
    }

    querySnapshot.forEach((docItem) => {
      const ev = docItem.data();
      const date = ev.startDateTime?.toDate
        ? ev.startDateTime.toDate()
        : new Date(ev.startDateTime);
      const div = document.createElement("div");
      div.className = "mb-3 border-bottom pb-2";
      div.innerHTML = `
        <h5 class="mb-1">${ev.title}</h5>
        <small class="text-muted">${formatDate(date)} - ${
        ev.location || ""
      }</small>
        <p class="mb-0">${(ev.description || "").substring(0, 120)}...</p>
      `;
      container.appendChild(div);
    });
  } catch (error) {
    console.error("Error cargando talleres relacionados:", error);
  }
}

function formatDate(date) {
  if (!date) return "";
  try {
    return new Intl.DateTimeFormat("es-CO", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  } catch (e) {
    return date.toString();
  }
}
