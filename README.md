# 🌱 Feria de Emprendimiento 2025 — IED EL CAMPITO

Sitio web oficial de la Feria de Emprendimiento 2025, un catálogo digital permanente que visibiliza iniciativas relacionadas con plásticos PET y prácticas sostenibles.

## 🚀 Características Principales

- 📱 Diseño responsive y moderno con efectos glassmorphism
- 🔍 Buscador avanzado con filtros por categoría
- 📊 Panel de administración protegido
- 📅 Gestión de eventos y stands
- 💬 Sistema de contacto integrado
- 🖼️ Galerías de imágenes
- ♻️ Enfoque en iniciativas PET

## 🛠️ Tecnologías Utilizadas

- HTML5 + CSS3
- Bootstrap 5
- JavaScript (ES6+)
- Firebase (Auth, Firestore, Storage)
- FontAwesome
- Google Fonts

## 📋 Prerrequisitos

1. Node.js instalado
2. Cuenta en Firebase
3. Git instalado
4. Editor de código (recomendado: VS Code)

## 🔧 Instalación

1. Clonar el repositorio:

   ```bash
   git clone https://github.com/tu-usuario/feria-campito-2025.git
   cd feria-campito-2025
   ```

2. Configurar Firebase:

   - Crear un nuevo proyecto en [Firebase Console](https://console.firebase.google.com)
   - Habilitar Authentication (Email/Password)
   - Habilitar Firestore
   - Habilitar Storage
   - Copiar las credenciales del proyecto

3. Configurar el proyecto:

   - Renombrar `firebase-config.example.js` a `firebase-config.js`
   - Pegar las credenciales de Firebase en `firebase-config.js`
   - Aplicar las reglas de seguridad de `firebase-security-rules.txt` en Firebase Console

4. Cargar datos de ejemplo:
   ```bash
   cd sample-data
   node load-sample-data.js
   ```

## 👩‍💼 Administración

1. Crear usuario administrador:

   - Registrar un usuario por email/password
   - En Firestore, crear una colección `admins`
   - Agregar un documento con el UID del usuario y role: "admin"

2. Acceder al panel:
   - Ir a `/admin/login.html`
   - Iniciar sesión con las credenciales de administrador

## 🚀 Despliegue

Ver instrucciones detalladas en [deploy-instructions.md](deploy-instructions.md).

## 📁 Estructura del Proyecto

```
/
├── admin/                  # Panel de administración
├── assets/
│   ├── css/              # Estilos
│   ├── js/               # JavaScript
│   └── images/           # Imágenes estáticas
├── sample-data/           # Datos de ejemplo
├── index.html            # Página principal
├── catalogo.html         # Listado de stands
├── eventos.html          # Agenda de eventos
├── contacto.html         # Formulario de contacto
└── README.md
```

## 🤝 Contribuir

1. Fork del repositorio
2. Crear una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit de tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Crear un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE.md](LICENSE.md) para detalles

## ✨ Agradecimientos

- IED EL CAMPITO por la iniciativa
- Todos los emprendedores participantes
- Comunidad de desarrollo por las herramientas utilizadas

## 📞 Contacto

Para dudas o sugerencias:

- Email: info@feriacampito2025.co
- Website: https://feriacampito2025.co
