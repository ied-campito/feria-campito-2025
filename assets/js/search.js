import { db } from "./firebase-init.js";
import "./ripple.js";
import {
  collection,
  query,
  where,
  getDocs,
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

export class SearchManager {
  constructor(searchInputId, resultsContainerId) {
    this.searchInput = document.getElementById(searchInputId);
    this.resultsContainer = document.getElementById(resultsContainerId);
    this.debounceTimer = null;
    this.initializeEventListeners();
  }

  initializeEventListeners() {
    this.searchInput.addEventListener("input", () => {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = setTimeout(() => this.performSearch(), 300);
    });
  }

  async performSearch() {
    const searchTerm = this.searchInput.value.toLowerCase().trim();
    if (searchTerm.length < 2) {
      this.resultsContainer.innerHTML = "";
      return;
    }

    try {
      const standsRef = collection(db, "stands");
      const q = query(
        standsRef,
        where("searchableContent", "array-contains", searchTerm)
      );

      const querySnapshot = await getDocs(q);
      this.displayResults(querySnapshot);
    } catch (error) {
      console.error("Error en la búsqueda:", error);
      this.showError();
    }
  }

  displayResults(querySnapshot) {
    if (querySnapshot.empty) {
      this.showNoResults();
      return;
    }

    const results = querySnapshot.docs
      .map((doc) => {
        const data = doc.data();
        return `
        <div class="col-md-4 mb-4 fade-in">
      <div class="md-card stand-card">
      <img src="${
        data.cover_image || data.images?.[0] || "assets/images/placeholder.jpg"
      }" 
        alt="${data.name}" class="card-img-top">
            <div class="card-body">
              <h5 class="card-title">${data.name}</h5>
              <p class="card-text">${data.short_description}</p>
              ${
                data.is_pet_related
                  ? '<span class="badge badge-pet">PET</span>'
                  : ""
              }
              <div class="mt-3">
                <a href="stand.html?id=${
                  doc.id
                }" class="btn btn-primary">Ver más</a>
              </div>
            </div>
          </div>
        </div>
      `;
      })
      .join("");

    this.resultsContainer.innerHTML = `
      <div class="row">${results}</div>
    `;
  }

  showNoResults() {
    this.resultsContainer.innerHTML = `
      <div class="alert alert-info">
        No se encontraron resultados para tu búsqueda
      </div>
    `;
  }

  showError() {
    this.resultsContainer.innerHTML = `
      <div class="alert alert-danger">
        Ocurrió un error al realizar la búsqueda. Por favor, intenta nuevamente.
      </div>
    `;
  }
}

// Inicializar búsqueda cuando el DOM esté listo
document.addEventListener("DOMContentLoaded", () => {
  const search = new SearchManager("searchInput", "searchResults");
});
