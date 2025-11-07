import { db } from "./firebase-init.js";
import {
  collection,
  addDoc,
  Timestamp,
} from "https://www.gstatic.com/firebasejs/9.0.0/firebase-firestore.js";

document.addEventListener("DOMContentLoaded", () => {
  const contactForm = document.getElementById("contactForm");

  if (contactForm) {
    contactForm.addEventListener("submit", handleSubmit);
  }
});

async function handleSubmit(e) {
  e.preventDefault();

  // Validar formulario usando Bootstrap
  if (!e.target.checkValidity()) {
    e.target.classList.add("was-validated");
    return;
  }

  const formData = new FormData(e.target);
  const contactData = {
    name: formData.get("name"),
    email: formData.get("email"),
    subject: formData.get("subject"),
    message: formData.get("message"),
    status: "nuevo",
    createdAt: Timestamp.now(),
  };

  try {
    // Desactivar botón mientras se envía
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML =
      '<i class="fas fa-spinner fa-spin me-2"></i>Enviando...';

    // Guardar en Firestore
    await addDoc(collection(db, "contacts"), contactData);

    // Resetear formulario
    e.target.reset();
    e.target.classList.remove("was-validated");

    // Mostrar modal de éxito
    const successModal = new bootstrap.Modal(
      document.getElementById("successModal")
    );
    successModal.show();
  } catch (error) {
    console.error("Error al enviar mensaje:", error);
    alert("Hubo un error al enviar el mensaje. Por favor, intenta nuevamente.");
  } finally {
    // Restaurar botón
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalText;
  }
}
