/**
 * Script para cargar datos de ejemplo en Firestore
 *
 * INSTRUCCIONES:
 * 1. Asegúrese de haber configurado Firebase correctamente
 * 2. Abra index.html en el navegador
 * 3. Abra la consola del desarrollador (F12)
 * 4. Copie y pegue TODO este archivo en la consola
 * 5. Presione Enter y espere a que termine
 */

import {
  getFirestore,
  collection,
  addDoc,
  setDoc,
  doc,
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getDB } from "../assets/js/firebase-init.js";

// Datos de ejemplo de stands
const sampleStands = [
  {
    name: "EcoBolsas PET",
    slug: "ecobolsas-pet",
    short_description: "Bolsas reutilizables hechas 100% de PET reciclado",
    description:
      "EcoBolsas PET es un emprendimiento que transforma botellas plásticas en bolsas reutilizables de alta calidad. Cada bolsa evita que 15 botellas PET terminen en vertederos o el océano. Nuestro proceso de reciclaje es completamente artesanal y genera empleo local.",
    category: "producto",
    tags: ["reciclaje", "bolsas", "sostenible", "PET", "reutilizable"],
    is_pet_related: true,
    contacts: {
      email: "contacto@ecobolsaspet.com",
      phone: "+57 301 234 5678",
      instagram: "@ecobolsaspet",
      facebook: "EcoBolsasPET",
    },
    images: [
      "https://via.placeholder.com/800x600/0f766e/ffffff?text=EcoBolsas+PET+1",
      "https://via.placeholder.com/800x600/14b8a6/ffffff?text=EcoBolsas+PET+2",
      "https://via.placeholder.com/800x600/10b981/ffffff?text=EcoBolsas+PET+3",
    ],
    createdAt: new Date(),
  },
  {
    name: "ReciclArte Campito",
    slug: "reciclarte-campito",
    short_description: "Campaña de recolección y arte con PET",
    description:
      "ReciclArte Campito es una iniciativa estudiantil que combina la recolección de botellas PET con la creación de obras de arte. Hemos recolectado más de 5,000 botellas en el último año y creado murales, esculturas y piezas decorativas que adornan nuestro colegio.",
    category: "campaña",
    tags: ["recolección", "arte", "educación", "PET", "comunidad"],
    is_pet_related: true,
    contacts: {
      email: "reciclarte@campito.edu.co",
      phone: "+57 302 345 6789",
      instagram: "@reciclarte_campito",
    },
    images: [
      "https://via.placeholder.com/800x600/0891b2/ffffff?text=ReciclArte+1",
      "https://via.placeholder.com/800x600/06b6d4/ffffff?text=ReciclArte+2",
    ],
    createdAt: new Date(),
  },
  {
    name: "Muebles Verde PET",
    slug: "muebles-verde-pet",
    short_description: "Mobiliario urbano con plástico reciclado",
    description:
      "Fabricamos bancas, mesas y otros muebles para espacios públicos utilizando PET reciclado mezclado con otros materiales sostenibles. Nuestros productos son resistentes al agua, duraderos y ayudan a mantener las botellas plásticas fuera del medio ambiente.",
    category: "producto",
    tags: ["mobiliario", "urbano", "PET", "reciclaje", "resistente"],
    is_pet_related: true,
    contacts: {
      email: "info@mueblesverdepet.co",
      phone: "+57 303 456 7890",
      website: "www.mueblesverdepet.co",
      instagram: "@mueblesverdepet",
    },
    images: [
      "https://via.placeholder.com/800x600/059669/ffffff?text=Muebles+Verde+1",
      "https://via.placeholder.com/800x600/10b981/ffffff?text=Muebles+Verde+2",
      "https://via.placeholder.com/800x600/34d399/ffffff?text=Muebles+Verde+3",
    ],
    createdAt: new Date(),
  },
  {
    name: "Textiles EcoFibra",
    slug: "textiles-ecofibra",
    short_description: "Ropa y accesorios de fibra PET",
    description:
      "EcoFibra transforma botellas PET en fibra textil de alta calidad. Producimos camisetas, sudaderas, bolsos y accesorios con diseños modernos y conciencia ambiental. Cada prenda está hecha con un promedio de 8 botellas recicladas.",
    category: "producto",
    tags: ["textiles", "ropa", "moda", "PET", "sostenible"],
    is_pet_related: true,
    contacts: {
      email: "ventas@ecofibra.co",
      phone: "+57 304 567 8901",
      instagram: "@ecofibra_textiles",
      website: "www.ecofibra.co",
    },
    images: [
      "https://via.placeholder.com/800x600/7c3aed/ffffff?text=EcoFibra+1",
      "https://via.placeholder.com/800x600/8b5cf6/ffffff?text=EcoFibra+2",
    ],
    createdAt: new Date(),
  },
  {
    name: "Huerta Escolar Orgánica",
    slug: "huerta-escolar-organica",
    short_description: "Agricultura sostenible y compostaje",
    description:
      "Nuestro proyecto de huerta escolar enseña a los estudiantes sobre agricultura orgánica, compostaje y alimentación saludable. Cultivamos vegetales y hierbas sin pesticidas, y utilizamos envases reciclados como macetas.",
    category: "reciclaje",
    tags: ["agricultura", "orgánico", "educación", "compostaje", "salud"],
    is_pet_related: false,
    contacts: {
      email: "huerta@campito.edu.co",
      phone: "+57 305 678 9012",
      instagram: "@huerta_campito",
    },
    images: [
      "https://via.placeholder.com/800x600/84cc16/ffffff?text=Huerta+1",
      "https://via.placeholder.com/800x600/a3e635/ffffff?text=Huerta+2",
    ],
    createdAt: new Date(),
  },
  {
    name: "BioPlás Innovación",
    slug: "bioplas-innovacion",
    short_description: "Investigación en bioplásticos",
    description:
      "Grupo de investigación estudiantil enfocado en desarrollar alternativas biodegradables al plástico convencional. Experimentamos con almidón de yuca, maicena y otros materiales naturales para crear envases compostables.",
    category: "reciclaje",
    tags: [
      "investigación",
      "bioplásticos",
      "innovación",
      "ciencia",
      "biodegradable",
    ],
    is_pet_related: false,
    contacts: {
      email: "bioplas@campito.edu.co",
      phone: "+57 306 789 0123",
      instagram: "@bioplas_campito",
    },
    images: [
      "https://via.placeholder.com/800x600/f59e0b/ffffff?text=BioPlás+1",
      "https://via.placeholder.com/800x600/fbbf24/ffffff?text=BioPlás+2",
    ],
    createdAt: new Date(),
  },
  {
    name: "PET-Pack Empaque",
    slug: "petpack-empaque",
    short_description: "Soluciones de empaque con PET reciclado",
    description:
      "PET-Pack diseña y produce envases y empaques a partir de PET reciclado para negocios locales. Ayudamos a empresas a reducir su huella de carbono mientras ofrecemos soluciones de empaque funcionales y atractivas.",
    category: "producto",
    tags: ["empaque", "packaging", "PET", "empresas", "diseño"],
    is_pet_related: true,
    contacts: {
      email: "hola@petpack.co",
      phone: "+57 307 890 1234",
      website: "www.petpack.co",
      instagram: "@petpack_co",
    },
    images: [
      "https://via.placeholder.com/800x600/ec4899/ffffff?text=PET-Pack+1",
      "https://via.placeholder.com/800x600/f472b6/ffffff?text=PET-Pack+2",
      "https://via.placeholder.com/800x600/f9a8d4/ffffff?text=PET-Pack+3",
    ],
    createdAt: new Date(),
  },
  {
    name: "Red de Puntos Verdes",
    slug: "red-puntos-verdes",
    short_description: "Red comunitaria de recolección",
    description:
      "La Red de Puntos Verdes conecta hogares, escuelas y negocios con centros de acopio de material reciclable. Facilitamos la logística de recolección de PET, papel, cartón y otros materiales, asegurando que lleguen a plantas de reciclaje certificadas.",
    category: "campaña",
    tags: ["recolección", "logística", "comunidad", "PET", "reciclaje"],
    is_pet_related: true,
    contacts: {
      email: "red@puntosverdes.co",
      phone: "+57 308 901 2345",
      website: "www.redpuntosverdes.co",
      facebook: "RedPuntosVerdes",
    },
    images: [
      "https://via.placeholder.com/800x600/0f766e/ffffff?text=Puntos+Verdes+1",
      "https://via.placeholder.com/800x600/14b8a6/ffffff?text=Puntos+Verdes+2",
    ],
    createdAt: new Date(),
  },
];

// Datos de ejemplo de eventos
const sampleEvents = [
  {
    title: "Taller: Manualidades con PET",
    slug: "taller-manualidades-pet",
    description:
      "Aprende a crear objetos decorativos y útiles usando botellas PET recicladas. Incluye materiales y herramientas. Cupos limitados.",
    startDateTime: new Date("2025-03-15T10:00:00"),
    endDateTime: new Date("2025-03-15T12:00:00"),
    location: "Aula 204 - IED EL CAMPITO",
    speakers: ["María González - EcoBolsas PET", "Carlos Méndez - Artista"],
    stands_linked: [],
    image: "https://via.placeholder.com/800x400/0f766e/ffffff?text=Taller+PET",
    createdAt: new Date(),
  },
  {
    title: "Charla: Impacto Ambiental del Plástico",
    slug: "charla-impacto-plastico",
    description:
      "Conferencia sobre la problemática global del plástico y cómo pequeñas acciones locales pueden generar grandes cambios. Incluye casos de éxito en Colombia.",
    startDateTime: new Date("2025-03-16T14:00:00"),
    endDateTime: new Date("2025-03-16T15:30:00"),
    location: "Auditorio Principal",
    speakers: [
      "Dr. Juan Ramírez - Ambientalista",
      "Ana López - ONG Verde Vivo",
    ],
    stands_linked: [],
    image:
      "https://via.placeholder.com/800x400/10b981/ffffff?text=Charla+Ambiental",
    createdAt: new Date(),
  },
  {
    title: "Demostración: De Botella a Fibra Textil",
    slug: "demo-botella-fibra",
    description:
      "Observa en vivo el proceso de transformación de botellas PET en fibra textil lista para tejer. Incluye muestra de productos finales.",
    startDateTime: new Date("2025-03-17T11:00:00"),
    endDateTime: new Date("2025-03-17T12:00:00"),
    location: "Stand de Textiles EcoFibra",
    speakers: ["Equipo Textiles EcoFibra"],
    stands_linked: [],
    image: "https://via.placeholder.com/800x400/8b5cf6/ffffff?text=Demo+Textil",
    createdAt: new Date(),
  },
  {
    title: "Panel: Emprendimiento Sostenible",
    slug: "panel-emprendimiento-sostenible",
    description:
      "Panel de discusión con emprendedores locales que han construido negocios exitosos basados en la sostenibilidad. Sesión de preguntas y respuestas.",
    startDateTime: new Date("2025-03-18T15:00:00"),
    endDateTime: new Date("2025-03-18T17:00:00"),
    location: "Auditorio Principal",
    speakers: [
      "Laura Pérez - EcoBolsas PET",
      "Miguel Torres - Muebles Verde PET",
      "Sandra Ruiz - PET-Pack Empaque",
    ],
    stands_linked: [],
    image: "https://via.placeholder.com/800x400/0891b2/ffffff?text=Panel",
    createdAt: new Date(),
  },
];

// Función para cargar stands
async function loadSampleStands() {
  const db = getDB();
  if (!db) {
    console.error("❌ Firebase no está configurado");
    return;
  }

  console.log("📦 Cargando stands de ejemplo...");

  const standsCol = collection(db, "stands");
  let count = 0;

  for (const stand of sampleStands) {
    try {
      // Ensure cover_image field exists (use first image as cover if present)
      if (Array.isArray(stand.images) && stand.images.length > 0) {
        stand.cover_image = stand.images[0];
      }
      await addDoc(standsCol, stand);
      count++;
      console.log(`✅ Stand ${count}/${sampleStands.length}: ${stand.name}`);
    } catch (error) {
      console.error(`❌ Error al cargar ${stand.name}:`, error);
    }
  }

  console.log(`🎉 ${count} stands cargados exitosamente`);
}

// Función para cargar eventos
async function loadSampleEvents() {
  const db = getDB();
  if (!db) {
    console.error("❌ Firebase no está configurado");
    return;
  }

  console.log("📅 Cargando eventos de ejemplo...");

  const eventsCol = collection(db, "events");
  let count = 0;

  for (const event of sampleEvents) {
    try {
      await addDoc(eventsCol, event);
      count++;
      console.log(`✅ Evento ${count}/${sampleEvents.length}: ${event.title}`);
    } catch (error) {
      console.error(`❌ Error al cargar ${event.title}:`, error);
    }
  }

  console.log(`🎉 ${count} eventos cargados exitosamente`);
}

// Función principal para cargar todo
async function loadAllSampleData() {
  console.log("🚀 Iniciando carga de datos de ejemplo...");
  console.log("⏳ Este proceso puede tardar unos segundos...");

  try {
    await loadSampleStands();
    await loadSampleEvents();
    console.log("");
    console.log("✨ ¡Todos los datos se cargaron correctamente!");
    console.log("🔄 Recargue la página para ver los cambios");
  } catch (error) {
    console.error("❌ Error general:", error);
  }
}

// Ejecutar la carga
console.log("=====================================");
console.log("  CARGA DE DATOS DE EJEMPLO");
console.log("  Feria de Emprendimiento 2025");
console.log("=====================================");
console.log("");

// Esperar 1 segundo para asegurar que Firebase esté listo
setTimeout(() => {
  loadAllSampleData();
}, 1000);

// Exportar para uso manual
window.loadSampleData = loadAllSampleData;
window.loadSampleStands = loadSampleStands;
window.loadSampleEvents = loadSampleEvents;

console.log("💡 Tip: También puede ejecutar manualmente:");
console.log("   loadSampleStands() - Para cargar solo stands");
console.log("   loadSampleEvents() - Para cargar solo eventos");
console.log("   loadSampleData() - Para cargar todo");
