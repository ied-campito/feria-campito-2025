import { auth, db, storage } from "./firebase-init.js";
import "./ripple.js";
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  getDocs,
  getDoc,
  Timestamp,
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";

// Login functionality
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const errorMessage = document.getElementById("errorMessage");

    try {
      await signInWithEmailAndPassword(auth, email, password);
      window.location.href = "dashboard.html";
    } catch (error) {
      errorMessage.textContent = error;
      errorMessage.style.display = "block";
    }
  });
}

// Dashboard functionality
if (window.location.pathname.includes("dashboard.html")) {
  // Auth state observer
  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      window.location.href = "login.html";
      return;
    }

    // Update UI with user info
    document.getElementById("userEmail").textContent = user.email;

    // Load initial data
    loadStands();
    loadEvents();
    loadContacts();
    populateStandsForEvents();
    setupAdminTabs();
  });

  // Logout handler
  document.getElementById("logoutBtn").addEventListener("click", async () => {
    try {
      await signOut(auth);
      window.location.href = "login.html";
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
    }
  });
}

// Stands Management
async function loadStands() {
  const tableBody = document.getElementById("standsTableBody");
  if (!tableBody) return;

  try {
    const standsRef = collection(db, "stands");
    const q = query(standsRef, orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);

    tableBody.innerHTML = "";
    querySnapshot.forEach((doc) => {
      const stand = doc.data();
      const row = `
        <tr>
          <td>${stand.name}</td>
          <td>${stand.category}</td>
          <td>${
            stand.is_pet_related
              ? '<i class="fas fa-check text-success"></i>'
              : ""
          }</td>
          <td>${formatDate(stand.createdAt)}</td>
          <td>
            <button class="btn btn-sm btn-outline-primary me-1" onclick="editStand('${
              doc.id
            }')">
              <i class="fas fa-edit"></i>
            </button>
            <button class="btn btn-sm btn-outline-danger" onclick="deleteStand('${
              doc.id
            }')">
              <i class="fas fa-trash"></i>
            </button>
          </td>
        </tr>
      `;
      tableBody.insertAdjacentHTML("beforeend", row);
    });
  } catch (error) {
    console.error("Error al cargar stands:", error);
  }
}

// Stand form handler
const standForm = document.getElementById("standForm");
if (standForm) {
  standForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const formData = new FormData(standForm);
    const standData = {
      name: formData.get("name"),
      slug: createSlug(formData.get("name")),
      category: formData.get("category"),
      curso: formData.get("curso"),
      integrantes: formData.get("integrantes")
        ? formData
            .get("integrantes")
            .split(/\r?\n/)
            .map((x) => x.trim())
            .filter(Boolean)
        : [],
      short_description: formData.get("short_description"),
      long_description: formData.get("long_description"),
      contacts: {
        email: formData.get("contact_email"),
        phone: formData.get("contact_phone"),
        social: {},
      },
      tags: formData
        .get("tags")
        .split(",")
        .map((tag) => tag.trim()),
      is_pet_related: formData.get("is_pet_related") === "on",
      createdAt: Timestamp.now(),
      cover_image: null,
      images: [],
    };

    try {
      // Handle cover image (URL or file)
      const coverUrl = formData.get("cover_image_url")?.trim();
      const coverFile = formData.get("cover_image_file");
      if (coverUrl) {
        standData.cover_image = coverUrl;
      } else if (coverFile && coverFile.size) {
        const uploaded = await uploadImages([coverFile], standData.slug);
        if (uploaded.length) standData.cover_image = uploaded[0];
      }

      // Upload other image files
      const imageFiles = formData.getAll("images").filter((f) => f && f.size);
      const uploadedImages = await uploadImages(imageFiles, standData.slug);

      // Parse images URLs from text input (comma-separated)
      const imagesUrlsRaw = formData.get("images_urls") || "";
      const imagesUrls = imagesUrlsRaw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      // Combine uploaded images and provided URLs
      standData.images = [...uploadedImages, ...imagesUrls];

      const mode = formData.get("mode");
      const id = formData.get("id");

      if (mode === "edit" && id) {
        // Update existing stand
        const standRef = doc(db, "stands", id);
        await updateDoc(standRef, standData);
        console.log("Stand actualizado con ID:", id);
      } else {
        // Create new stand
        const docRef = await addDoc(collection(db, "stands"), standData);
        console.log("Stand creado con ID:", docRef.id);
      }

      // Reset form and close modal
      standForm.reset();
      bootstrap.Modal.getInstance(document.getElementById("standModal")).hide();

      // Reload stands table
      loadStands();
    } catch (error) {
      console.error("Error al guardar stand:", error);
    }
  });
}

// Helper functions
function createSlug(text) {
  return text
    .toLowerCase()
    .replace(
      /[áéíóúñ]/g,
      (c) => ({ á: "a", é: "e", í: "i", ó: "o", ú: "u", ñ: "n" }[c])
    )
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function formatDate(timestamp) {
  if (!timestamp) return "";
  const date = timestamp.toDate();
  return new Intl.DateTimeFormat("es-CO", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

async function uploadImages(files, standSlug) {
  const urls = [];
  for (const file of files) {
    if (!file.type.startsWith("image/")) continue;

    const storageRef = ref(storage, `stands/${standSlug}/${file.name}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    // Show upload progress
    uploadTask.on("state_changed", (snapshot) => {
      const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
      document.querySelector(".progress-bar").style.width = progress + "%";
    });

    // Wait for upload to complete
    await uploadTask;
    const url = await getDownloadURL(storageRef);
    urls.push(url);
  }
  return urls;
}

// Export functions for global access
window.editStand = async (standId) => {
  try {
    const standDoc = await getDoc(doc(db, "stands", standId));
    if (!standDoc.exists()) {
      console.error("Stand no encontrado");
      return;
    }

    const standData = standDoc.data();
    const form = document.getElementById("standForm");

    // Set form to edit mode
    form.querySelector('[name="id"]').value = standId;
    form.querySelector('[name="mode"]').value = "edit";

    // Fill form fields
    form.querySelector('[name="name"]').value = standData.name || "";
    form.querySelector('[name="category"]').value = standData.category || "";
    form.querySelector('[name="curso"]').value = standData.curso || "";
    form.querySelector('[name="integrantes"]').value = Array.isArray(
      standData.integrantes
    )
      ? standData.integrantes.join("\n")
      : "";
    form.querySelector('[name="short_description"]').value =
      standData.short_description || "";
    form.querySelector('[name="long_description"]').value =
      standData.long_description || "";
    form.querySelector('[name="contact_email"]').value =
      standData.contacts?.email || "";
    form.querySelector('[name="contact_phone"]').value =
      standData.contacts?.phone || "";
    form.querySelector('[name="tags"]').value = (standData.tags || []).join(
      ", "
    );
    form.querySelector('[name="is_pet_related"]').checked =
      standData.is_pet_related || false;

    // Handle images
    if (standData.cover_image) {
      form.querySelector('[name="cover_image_url"]').value =
        standData.cover_image;
    }
    if (standData.images && standData.images.length) {
      form.querySelector('[name="images_urls"]').value =
        standData.images.join(", ");
    }

    // Show modal
    const modal = new bootstrap.Modal(document.getElementById("standModal"));
    modal.show();
  } catch (error) {
    console.error("Error al cargar stand para editar:", error);
  }
};

window.deleteStand = async (standId) => {
  if (!confirm("¿Está seguro de eliminar este stand?")) return;

  try {
    await deleteDoc(doc(db, "stands", standId));
    loadStands();
  } catch (error) {
    console.error("Error al eliminar stand:", error);
  }
};

// Events Management
async function loadEvents() {
  const tableBody = document.getElementById("eventsTableBody");
  if (!tableBody) return;

  try {
    const eventsRef = collection(db, "events");
    const q = query(eventsRef, orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);

    tableBody.innerHTML = "";
    querySnapshot.forEach((docItem) => {
      const event = docItem.data();
      const row = `
        <tr>
          <td>${event.title}</td>
          <td>${formatDate(event.startDateTime || event.createdAt)}</td>
          <td>${event.location || "-"}</td>
          <td>
            <button class="btn btn-sm btn-outline-primary me-1" onclick="editEvent('${
              docItem.id
            }')">
              <i class="fas fa-edit"></i>
            </button>
            <button class="btn btn-sm btn-outline-danger" onclick="deleteEvent('${
              docItem.id
            }')">
              <i class="fas fa-trash"></i>
            </button>
          </td>
        </tr>
      `;
      tableBody.insertAdjacentHTML("beforeend", row);
    });
  } catch (error) {
    console.error("Error al cargar eventos:", error);
    // Show a developer-friendly hint when permission issues occur
    if (error && error.code === "permission-denied") {
      console.warn(
        "Las reglas de seguridad de Firestore están impidiendo la lectura de eventos. Verifica las reglas o que el usuario tenga permisos."
      );
    }
  }
}

// Populate the multi-select in the event modal with available stands
async function populateStandsForEvents() {
  const select = document.querySelector('select[name="stands_linked"]');
  if (!select) return;
  try {
    select.innerHTML = "";
    const standsRef = collection(db, "stands");
    const q = query(standsRef, orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    querySnapshot.forEach((docItem) => {
      const opt = document.createElement("option");
      opt.value = docItem.id;
      opt.textContent = docItem.data().name || docItem.id;
      select.appendChild(opt);
    });
  } catch (error) {
    console.error("Error al poblar stands para eventos:", error);
  }
}

// Event form handler (basic placeholder)
const eventForm = document.getElementById("eventForm");
if (eventForm) {
  eventForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const formData = new FormData(eventForm);
    const eventData = {
      title: formData.get("title"),
      slug: createSlug(formData.get("title")),
      description: formData.get("description"),
      startDateTime: formData.get("startDateTime")
        ? new Date(formData.get("startDateTime"))
        : null,
      endDateTime: formData.get("endDateTime")
        ? new Date(formData.get("endDateTime"))
        : null,
      location: formData.get("location"),
      speakers: formData.get("speakers")
        ? formData
            .get("speakers")
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
      stands_linked: formData.getAll("stands_linked") || [],
      createdAt: Timestamp.now(),
    };

    try {
      const mode = formData.get("mode");
      const id = formData.get("id");

      if (mode === "edit" && id) {
        // Update existing event
        const eventRef = doc(db, "events", id);
        await updateDoc(eventRef, eventData);
        console.log("Evento actualizado con ID:", id);
      } else {
        // Create new event
        const docRef = await addDoc(collection(db, "events"), eventData);
        console.log("Evento creado con ID:", docRef.id);
      }

      eventForm.reset();
      bootstrap.Modal.getInstance(document.getElementById("eventModal")).hide();
      loadEvents();
    } catch (error) {
      console.error("Error al guardar evento:", error);
      alert("No se pudo guardar el evento. Verifica permisos en Firestore.");
    }
  });
}

window.editEvent = async (eventId) => {
  try {
    const eventDoc = await getDoc(doc(db, "events", eventId));
    if (!eventDoc.exists()) {
      console.error("Evento no encontrado");
      return;
    }

    const eventData = eventDoc.data();
    const form = document.getElementById("eventForm");

    // Set form to edit mode
    form.querySelector('[name="id"]').value = eventId;
    form.querySelector('[name="mode"]').value = "edit";

    // Fill form fields
    form.querySelector('[name="title"]').value = eventData.title || "";
    form.querySelector('[name="description"]').value =
      eventData.description || "";
    form.querySelector('[name="location"]').value = eventData.location || "";

    // Handle dates
    if (eventData.startDateTime) {
      const startDate = eventData.startDateTime.toDate();
      form.querySelector('[name="startDateTime"]').value = startDate
        .toISOString()
        .slice(0, 16);
    }
    if (eventData.endDateTime) {
      const endDate = eventData.endDateTime.toDate();
      form.querySelector('[name="endDateTime"]').value = endDate
        .toISOString()
        .slice(0, 16);
    }

    // Handle speakers
    if (eventData.speakers && eventData.speakers.length) {
      form.querySelector('[name="speakers"]').value =
        eventData.speakers.join("\n");
    }

    // Handle linked stands
    const standsSelect = form.querySelector('[name="stands_linked"]');
    if (standsSelect && eventData.stands_linked) {
      eventData.stands_linked.forEach((standId) => {
        const option = standsSelect.querySelector(`option[value="${standId}"]`);
        if (option) option.selected = true;
      });
    }

    // Show modal
    const modal = new bootstrap.Modal(document.getElementById("eventModal"));
    modal.show();
  } catch (error) {
    console.error("Error al cargar evento para editar:", error);
  }
};

window.deleteEvent = async (eventId) => {
  if (!confirm("¿Está seguro de eliminar este evento?")) return;
  try {
    await deleteDoc(doc(db, "events", eventId));
    loadEvents();
  } catch (error) {
    console.error("Error al eliminar evento:", error);
  }
};

// Contacts Management
async function loadContacts() {
  const tableBody = document.getElementById("contactsTableBody");
  if (!tableBody) return;

  try {
    const contactsRef = collection(db, "contacts");
    const q = query(contactsRef, orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);

    tableBody.innerHTML = "";
    querySnapshot.forEach((docItem) => {
      const contact = docItem.data();
      const row = `
        <tr>
          <td>${formatDate(contact.createdAt)}</td>
          <td>${contact.name || contact.email || "-"}</td>
          <td>${contact.email || "-"}</td>
          <td>${contact.status || "Nuevo"}</td>
          <td>
            <button class="btn btn-sm btn-outline-primary me-1" onclick="viewContact('${
              docItem.id
            }')">
              <i class="fas fa-eye"></i>
            </button>
            <button class="btn btn-sm btn-outline-danger" onclick="deleteContact('${
              docItem.id
            }')">
              <i class="fas fa-trash"></i>
            </button>
          </td>
        </tr>
      `;
      tableBody.insertAdjacentHTML("beforeend", row);
    });
  } catch (error) {
    console.error("Error al cargar contactos:", error);
  }
}

window.viewContact = async (contactId) => {
  // Placeholder to view contact details
};

window.deleteContact = async (contactId) => {
  if (!confirm("¿Eliminar mensaje de contacto?")) return;
  try {
    await deleteDoc(doc(db, "contacts", contactId));
    loadContacts();
  } catch (error) {
    console.error("Error al eliminar contacto:", error);
  }
};

// End of events & contacts management

// Ensure navbar links toggle bootstrap tabs correctly in the dashboard
function setupAdminTabs() {
  try {
    const navLinks = document.querySelectorAll(
      '#navbarAdmin a[data-bs-toggle="tab"]'
    );
    navLinks.forEach((a) => {
      a.addEventListener("click", (e) => {
        // Prevent default anchor jump
        e.preventDefault();
        // Use Bootstrap Tab API to show the tab
        try {
          const tab = new bootstrap.Tab(a);
          tab.show();
        } catch (err) {
          // fallback: manually activate
          const target = a.getAttribute("href");
          document
            .querySelectorAll(".tab-pane")
            .forEach((p) => p.classList.remove("show", "active"));
          document
            .querySelectorAll("#navbarAdmin .nav-link")
            .forEach((n) => n.classList.remove("active"));
          const pane = document.querySelector(target);
          if (pane) pane.classList.add("show", "active");
          a.classList.add("active");
        }
      });
    });
  } catch (error) {
    // ignore if DOM not present
  }
}
