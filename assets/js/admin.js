import { auth, db, storage } from "../firebase-init.js";
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/9.0.0/firebase-auth.js";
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
  Timestamp,
} from "https://www.gstatic.com/firebasejs/9.0.0/firebase-firestore.js";
import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from "https://www.gstatic.com/firebasejs/9.0.0/firebase-storage.js";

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
      errorMessage.textContent =
        "Error de autenticación. Verifique sus credenciales.";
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
      images: [],
    };

    try {
      // Upload images first
      const imageFiles = formData.getAll("images");
      const imageUrls = await uploadImages(imageFiles, standData.slug);
      standData.images = imageUrls;

      // Save stand data
      const docRef = await addDoc(collection(db, "stands"), standData);
      console.log("Stand creado con ID:", docRef.id);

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
  // Implementation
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

// Similar implementations for events and contacts management...
// (Code continues with events and contacts CRUD operations)
