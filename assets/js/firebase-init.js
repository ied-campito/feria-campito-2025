// firebase-init.js - Inicialización de Firebase
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";

// ===== IMPORTANTE: CONFIGURACIÓN DE FIREBASE =====
// Reemplace estos valores con los de su proyecto Firebase
// Puede obtenerlos en: Firebase Console > Project Settings > General > Your apps
const firebaseConfig = {
  apiKey: "AIzaSyBzxJ-DFauwPBtpZQMIVH9CY9XUB5rcpMA",
  authDomain: "feria-de-emprendimiento.firebaseapp.com",
  projectId: "feria-de-emprendimiento",
  storageBucket: "feria-de-emprendimiento.firebasestorage.app",
  messagingSenderId: "152427911941",
  appId: "1:152427911941:web:dd14846484d0acc1ec356c",
  measurementId: "G-E73KBZ7DY1",
};

// Variables globales para Firebase
let app;
let db;
let auth;
let storage;

// Función para inicializar Firebase
export function initializeFirebase() {
  try {
    // Inicializar Firebase App
    app = initializeApp(firebaseConfig);

    // Inicializar servicios
    db = getFirestore(app);
    auth = getAuth(app);
    storage = getStorage(app);

    console.log("✅ Firebase inicializado correctamente");
    return { app, db, auth, storage };
  } catch (error) {
    console.error("❌ Error al inicializar Firebase:", error);

    // Mostrar mensaje de error al usuario
    const body = document.querySelector("body");
    if (body) {
      const alertDiv = document.createElement("div");
      alertDiv.className =
        "alert alert-warning alert-dismissible fade show position-fixed top-0 start-50 translate-middle-x mt-3";
      alertDiv.style.zIndex = "9999";
      alertDiv.style.maxWidth = "600px";
      alertDiv.innerHTML = `
                <strong>⚠️ Configuración pendiente:</strong> 
                Por favor configure las credenciales de Firebase en el archivo <code>firebase-init.js</code>
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            `;
      body.appendChild(alertDiv);
    }

    return null;
  }
}

// Función para obtener Firestore
export function getDB() {
  if (!db) {
    const firebase = initializeFirebase();
    return firebase ? firebase.db : null;
  }
  return db;
}

// Función para obtener Auth
export function getAuthInstance() {
  if (!auth) {
    const firebase = initializeFirebase();
    return firebase ? firebase.auth : null;
  }
  return auth;
}

// Función para obtener Storage
export function getStorageInstance() {
  if (!storage) {
    const firebase = initializeFirebase();
    return firebase ? firebase.storage : null;
  }
  return storage;
}

// Exportar para uso en otros módulos
export { app, db, auth, storage };

// Inicializar automáticamente al importar este módulo para que las
// variables exportadas (auth, db, storage) no sean undefined cuando otros
// módulos las importen y las utilicen inmediatamente.
initializeFirebase();
