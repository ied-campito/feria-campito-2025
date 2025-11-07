# 🚀 Guía de Despliegue en GitHub Pages

Esta guía le ayudará a publicar el sitio web de la Feria de Emprendimiento 2025 en GitHub Pages, un servicio de hosting gratuito de GitHub.

## 📋 Prerrequisitos

Antes de comenzar, asegúrese de tener:

- ✅ Una cuenta en [GitHub](https://github.com)
- ✅ [Git](https://git-scm.com/downloads) instalado en su computadora
- ✅ Firebase configurado y funcionando correctamente
- ✅ El proyecto descargado y probado localmente

## 🎯 Paso 1: Preparar el Proyecto

### 1.1 Verificar Firebase

Antes de desplegar, asegúrese de que Firebase esté configurado:

```javascript
// En assets/js/firebase-init.js debe tener:
const firebaseConfig = {
  apiKey: "SU_API_KEY_REAL",
  authDomain: "su-proyecto.firebaseapp.com",
  projectId: "su-proyecto-id",
  // ... resto de la configuración
};
```

### 1.2 Agregar Dominio a Firebase

1. Vaya a [Firebase Console](https://console.firebase.google.com/)
2. Seleccione su proyecto
3. Vaya a **Authentication > Settings > Authorized domains**
4. Agregue estos dominios:
   - `tu-usuario.github.io`
   - `localhost` (si aún no está)
5. Guarde los cambios

### 1.3 Crear archivo .gitignore

En la raíz del proyecto, cree un archivo llamado `.gitignore` con este contenido:

```
# Archivos del sistema
.DS_Store
Thumbs.db
desktop.ini

# Editores
.vscode/
.idea/
*.swp
*.swo
*~

# Node modules (si agrega npm más adelante)
node_modules/
package-lock.json

# Variables de entorno
.env
.env.local

# Logs
*.log
logs/

# Temporal
temp/
tmp/
```

## 🐙 Paso 2: Crear Repositorio en GitHub

### 2.1 Crear Nuevo Repositorio

1. Vaya a [GitHub](https://github.com)
2. Haga clic en el botón **"+"** (arriba a la derecha) > **"New repository"**
3. Complete la información:
   - **Repository name**: `feria-campito-2025` (o el nombre que prefiera)
   - **Description**: "Sitio web oficial Feria de Emprendimiento 2025 - IED EL CAMPITO"
   - **Visibilidad**: Public ✅ (para usar GitHub Pages gratis)
   - **NO marque** "Initialize this repository with a README" (ya tenemos archivos)
4. Haga clic en **"Create repository"**

### 2.2 Copiar URL del Repositorio

Copie la URL que aparece (algo como):

```
https://github.com/tu-usuario/feria-campito-2025.git
```

## 💻 Paso 3: Inicializar Git Local

Abra una terminal o línea de comandos en la carpeta del proyecto:

### En Windows (CMD o PowerShell):

```cmd
cd C:\ruta\a\feria-emprendimiento-2025
```

### En Mac/Linux (Terminal):

```bash
cd /ruta/a/feria-emprendimiento-2025
```

### 3.1 Inicializar Git

```bash
git init
```

Este comando crea un repositorio Git local en su carpeta.

### 3.2 Agregar Archivos

```bash
git add .
```

Este comando prepara todos los archivos para el commit.

### 3.3 Hacer el Primer Commit

```bash
git commit -m "Initial commit: Feria de Emprendimiento 2025"
```

### 3.4 Renombrar Rama a 'main'

```bash
git branch -M main
```

### 3.5 Conectar con GitHub

```bash
git remote add origin https://github.com/TU-USUARIO/feria-campito-2025.git
```

⚠️ **Importante**: Reemplace `TU-USUARIO` y `feria-campito-2025` con sus datos reales.

### 3.6 Subir Archivos

```bash
git push -u origin main
```

Si es la primera vez usando Git, le pedirá credenciales:

- **Username**: Su usuario de GitHub
- **Password**: Un [Personal Access Token](https://github.com/settings/tokens)

## 🌐 Paso 4: Activar GitHub Pages

### 4.1 Configurar Pages

1. Vaya a su repositorio en GitHub
2. Haga clic en **Settings** (Configuración)
3. En el menú lateral, haga clic en **Pages**
4. En "Source", seleccione:
   - **Branch**: `main`
   - **Folder**: `/ (root)`
5. Haga clic en **Save**

### 4.2 Esperar Despliegue

GitHub comenzará a desplegar su sitio. Esto puede tomar 1-5 minutos.

Verá un mensaje que dice:

```
Your site is ready to be published at https://tu-usuario.github.io/feria-campito-2025/
```

### 4.3 Acceder al Sitio

Una vez completado, su sitio estará disponible en:

```
https://tu-usuario.github.io/feria-campito-2025/
```

## ✅ Paso 5: Verificar el Despliegue

### 5.1 Probar el Sitio

1. Visite la URL de su sitio
2. Verifique que:
   - ✅ Las imágenes cargan correctamente
   - ✅ Los estilos se aplican
   - ✅ Firebase funciona (se cargan los stands)
   - ✅ El buscador funciona
   - ✅ La navegación entre páginas funciona

### 5.2 Probar en Móvil

1. Abra el sitio desde su teléfono
2. Verifique que sea completamente responsivo

### 5.3 Probar Panel Admin

1. Vaya a: `https://tu-usuario.github.io/feria-campito-2025/admin/login.html`
2. Inicie sesión con sus credenciales
3. Verifique que pueda crear/editar stands

## 🔧 Solución de Problemas Comunes

### Problema: "404 - Page not found"

**Solución**:

```bash
# Asegúrese de que index.html esté en la raíz
ls index.html

# Si no está, muévalo a la raíz del proyecto
```

### Problema: Los estilos no cargan

**Causa**: Enlaces absolutos en lugar de relativos.

**Solución**: Verifique que todos los enlaces en HTML sean relativos:

```html
<!-- ❌ Incorrecto -->
<link href="/assets/css/styles.css" rel="stylesheet" />

<!-- ✅ Correcto -->
<link href="assets/css/styles.css" rel="stylesheet" />
```

### Problema: Firebase no funciona

**Solución**:

1. Vaya a Firebase Console > Authentication > Settings
2. Agregue su dominio de GitHub Pages a "Authorized domains"
3. Espere 5 minutos y recargue el sitio

### Problema: "Permission denied (publickey)"

**Solución**: Configure SSH o use HTTPS con Personal Access Token:

```bash
# Cambiar a HTTPS
git remote set-url origin https://github.com/TU-USUARIO/repo.git

# Crear token en: https://github.com/settings/tokens
# Usar el token como contraseña
```

## 🔄 Actualizaciones Futuras

Cuando haga cambios al sitio:

```bash
# 1. Agregar cambios
git add .

# 2. Hacer commit con mensaje descriptivo
git commit -m "Descripción de los cambios"

# 3. Subir cambios
git push origin main

# GitHub Pages se actualizará automáticamente (1-5 minutos)
```

### Ejemplos de Mensajes de Commit

```bash
git commit -m "Agregado nuevo stand: EcoCraft"
git commit -m "Actualizada información de contacto"
git commit -m "Corregido bug en búsqueda"
git commit -m "Mejorado diseño responsive en móviles"
```

## 📊 Monitoreo del Sitio

### Ver Estadísticas

1. GitHub proporciona estadísticas básicas:
   - Vaya a su repositorio
   - Haga clic en **Insights** > **Traffic**
   - Vea vistas y visitantes

### Google Analytics (Opcional)

Para estadísticas detalladas:

1. Cree una cuenta en [Google Analytics](https://analytics.google.com/)
2. Obtenga su ID de seguimiento (ej: `G-XXXXXXXXXX`)
3. Agregue este código antes de `</head>` en todos los HTML:

```html
<!-- Google Analytics -->
<script
  async
  src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"
></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    dataLayer.push(arguments);
  }
  gtag("js", new Date());
  gtag("config", "G-XXXXXXXXXX");
</script>
```

## 🎨 Personalización del Dominio (Opcional)

Si tiene un dominio propio (ej: `feria.campito.edu.co`):

### 1. Configurar DNS

En su proveedor de dominio, agregue estos registros:

```
Tipo: CNAME
Nombre: feria (o www)
Valor: tu-usuario.github.io
```

### 2. Configurar en GitHub

1. En Settings > Pages
2. En "Custom domain", ingrese: `feria.campito.edu.co`
3. Espere que se verifique el DNS
4. ✅ Marque "Enforce HTTPS"

## 📱 Compartir el Sitio

Una vez publicado, comparta su sitio:

### Redes Sociales

```
🌱 ¡Ya está en línea el catálogo digital de la Feria de Emprendimiento 2025!

Descubre proyectos sostenibles con enfoque en reciclaje PET.

🔗 https://tu-usuario.github.io/feria-campito-2025/

#Sostenibilidad #Reciclaje #PET #Emprendimiento
```

### Código QR

Genere un código QR de su URL usando:

- [QR Code Generator](https://www.qr-code-generator.com/)
- Imprímalo para folletos y carteles

## 🔒 Seguridad

### Reglas Importantes

✅ **NUNCA** commit en Git:

- Contraseñas
- API Keys privadas (las de Firebase Client son públicas, está bien)
- Información sensible personal

✅ **Siempre** use `.gitignore` para excluir archivos sensibles

✅ **Configure** correctamente las reglas de Firebase (como se indica en README.md)

## 📞 Soporte

Si encuentra problemas:

1. **Revise la consola del navegador** (F12) para errores
2. **Consulte la documentación**:
   - [GitHub Pages Docs](https://docs.github.com/en/pages)
   - [Firebase Docs](https://firebase.google.com/docs)
3. **Busque en**: [Stack Overflow](https://stackoverflow.com)
4. **Contacte**: feria@campito.edu.co

## ✨ ¡Felicidades!

Su sitio está ahora publicado y accesible desde cualquier parte del mundo. 🌍

---

**Próximos pasos sugeridos**:

- ✅ Compartir la URL con estudiantes y comunidad
- ✅ Agregar más stands según se registren
- ✅ Actualizar información de eventos
- ✅ Monitorear estadísticas de visitas
- ✅ Recopilar feedback y mejorar

¡Mucho éxito con su Feria de Emprendimiento! 🎉🌱♻️
