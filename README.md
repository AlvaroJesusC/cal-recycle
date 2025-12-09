# 🌱 Cal-Recycle - Plataforma de Gestión Ambiental

<div align="center">

![Cal-Recycle Logo](assets/readme.png)

**Sistema web para monitorizar la huella de carbono y fomentar prácticas de reciclaje sostenibles**

[![PHP](https://img.shields.io/badge/PHP-7.x%2F8.x-777BB4?style=flat&logo=php&logoColor=white)](https://www.php.net/)
[![MySQL](https://img.shields.io/badge/MySQL-5.7+-4479A1?style=flat&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=flat&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)

[Demo](#-demo) • [Características](#-características-principales) • [Instalación](#-instalación) • [Documentación](#-documentación)

</div>

---

## 📖 Tabla de Contenidos

- [Descripción del Proyecto](#-descripción-del-proyecto)
- [Características Principales](#-características-principales)
- [Stack Tecnológico](#-stack-tecnológico)
- [Arquitectura del Sistema](#-arquitectura-del-sistema)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Instalación](#-instalación)
- [Configuración](#-configuración)
- [Uso](#-uso)
- [API REST](#-api-rest)
- [Base de Datos](#-base-de-datos)
- [Capturas de Pantalla](#-capturas-de-pantalla)
- [Seguridad](#-seguridad)
- [Contribuir](#-contribuir)
- [Licencia](#-licencia)
- [Contacto](#-contacto)

---

## 🎯 Descripción del Proyecto

**Cal-Recycle** (Mapa Ecológico) es una plataforma web integral diseñada para ayudar a ciudadanos y empresas del distrito de Ate (Lima, Perú) a:

- 🗺️ **Localizar puntos de reciclaje** cercanos mediante un mapa interactivo
- 📊 **Calcular su huella de carbono** personal
- ♻️ **Fomentar prácticas sostenibles** de reciclaje
- 🌍 **Reducir emisiones de CO₂** relacionadas con residuos sólidos

### 🎯 Objetivo Principal

Reducir en un **20%** las emisiones de gases de efecto invernadero relacionadas con residuos sólidos en el primer año de implementación.

---

## ✨ Características Principales

### 🗺️ Mapa Interactivo de Puntos Ecológicos

- Visualización de puntos de reciclaje en Google Maps
- Filtrado por categoría (Plástico, Papel, Vidrio, Electrónicos, etc.)
- Filtrado por distrito
- CRUD completo para gestionar puntos (Crear, Leer, Actualizar, Eliminar)
- Solo usuarios autenticados pueden agregar puntos
- Los usuarios solo pueden editar/eliminar sus propios puntos

### 🧮 Calculadora de Huella de Carbono

Calcula tu impacto ambiental basado en:

- **🚗 Transporte**: Coche, autobús, bicicleta, avión
- **⚡ Energía**: Electricidad, gas natural, paneles solares
- **🍔 Alimentación**: Dieta omnívora, vegetariana, vegana
- **♻️ Reciclaje**: Plástico, papel, vidrio, metal, electrónicos

### 👤 Sistema de Usuarios

- Registro e inicio de sesión seguro
- Perfiles personalizados
- Historial de huellas de carbono
- Gestión de puntos ecológicos propios

### ⭐ Sistema de Reseñas

- Calificación por estrellas (1-5)
- Comentarios sobre puntos ecológicos
- Solo usuarios autenticados pueden crear reseñas
- Los usuarios pueden eliminar sus propias reseñas

### 📱 Diseño Responsive

- Optimizado para móviles, tablets y desktop
- Menú hamburguesa en dispositivos móviles
- Sidebar colapsable en el mapa
- Grid adaptativo de características

---

## 🛠️ Stack Tecnológico

### Frontend

| Tecnología | Versión | Descripción |
|------------|---------|-------------|
| **HTML5** | Estándar | Estructura semántica de las páginas |
| **CSS3** | Vanilla | Estilos personalizados y animaciones |
| **JavaScript** | ES6+ | Lógica del cliente, manipulación del DOM |
| **Tailwind CSS** | v3.x (CDN) | Framework CSS para página de autenticación |
| **SweetAlert2** | v11 | Alertas y confirmaciones visuales |
| **Google Maps** | Embed API | Visualización de mapas interactivos |
| **Google Fonts** | Inter | Tipografía principal |

### Backend

| Tecnología | Versión | Descripción |
|------------|---------|-------------|
| **PHP** | 7.x / 8.x | Lenguaje del servidor |
| **MySQL** | 5.7+ / MariaDB | Base de datos relacional |
| **PDO** | Nativo PHP | Abstracción de base de datos |
| **Sessions** | PHP nativo | Manejo de autenticación |

### Servidor de Desarrollo

- **XAMPP**: Apache + MySQL + PHP
- **Apache**: Servidor web
- **Puerto**: `localhost/map-ecologico/`

---

## 🏗️ Arquitectura del Sistema

### Patrón: Cliente-Servidor con API REST

```mermaid
graph TB
    A[👤 Usuario/Navegador] -->|HTTP Requests| B[🌐 Frontend HTML/CSS/JS]
    B -->|Fetch API| C[🔌 Backend PHP API REST]
    C -->|PDO| D[🗄️ MySQL Database]
    D -->|Resultados| C
    C -->|JSON Response| B
    B -->|Renderizado| A
    
    E[📍 Google Maps API] -->|Embed| B
    F[🔔 SweetAlert2] -->|Alertas| B
```

### Flujo de Datos

```mermaid
sequenceDiagram
    participant U as Usuario
    participant F as Frontend
    participant A as API REST
    participant DB as Database
    
    U->>F: Interacción (clic, formulario)
    F->>A: Fetch Request (JSON)
    A->>DB: Query SQL (PDO)
    DB-->>A: Resultados
    A-->>F: Response JSON
    F->>F: Actualizar DOM
    F-->>U: Interfaz actualizada
```

---

## 📁 Estructura del Proyecto

```
map-ecologico/
│
├── 📄 index.html              # Página de login/registro
├── 📄 home.html               # Página principal (landing)
├── 📄 mapa.html               # Mapa interactivo
├── 📄 calcular.html           # Calculadora de huella
├── 📄 categorias.html         # Categorías de reciclaje
├── 📄 perfil.html             # Perfil del usuario
├── 📄 reseñas.html            # Reseñas de usuarios
├── 📄 navbar.html             # Componente de navegación
│
├── 📂 api/                    # Backend REST API
│   ├── auth.php               # Autenticación
│   ├── puntos.php             # CRUD de puntos
│   ├── usuario.php            # Gestión de usuarios
│   ├── guardar-huella.php     # Guardar cálculos
│   ├── resenas-crear.php      # Crear reseñas
│   ├── resenas-listar.php     # Listar reseñas
│   ├── resenas-eliminar.php   # Eliminar reseñas
│   └── eliminar.php           # Eliminar puntos
│
├── 📂 config/
│   └── db.php                 # Configuración de DB
│
├── 📂 css/                    # Hojas de estilo
│   ├── styles.css             # Estilos globales
│   ├── mapa.css               # Estilos del mapa
│   ├── mapaResponsive.css     # Responsive mapa
│   ├── responsive.css         # Responsive general
│   ├── perfil.css             # Estilos perfil
│   ├── categorias.css         # Estilos categorías
│   ├── reseñas.css            # Estilos reseñas
│   └── loopcarusel.css        # Carrusel infinito
│
├── 📂 js/                     # Scripts JavaScript
│   ├── mapa.js                # Lógica del mapa
│   ├── calculos.js            # Calculadora
│   ├── perfil.js              # Gestión de perfil
│   ├── resenas.js             # Gestión de reseñas
│   ├── navbar.js              # Carga del navbar
│   └── editar.js              # Funciones de edición
│
├── 📂 svg/                    # Iconos SVG (42 archivos)
│   ├── recycle.svg
│   ├── bottle.svg
│   ├── map.svg
│   └── ...
│
└── 📂 assets/                 # Recursos multimedia
    ├── bg1.jpeg - bg4.jpeg    # Fondos del carrusel
    └── icono.png              # Logo del proyecto
```

---

## 🚀 Instalación

### Requisitos Previos

- **XAMPP** (o similar: WAMP, LAMP, MAMP)
- **PHP** 7.x o superior
- **MySQL** 5.7 o superior
- Navegador web moderno (Chrome, Firefox, Edge)

### Pasos de Instalación

1. **Clonar el repositorio**

```bash
git clone https://github.com/tu-usuario/map-ecologico.git
cd map-ecologico
```

2. **Mover a la carpeta de XAMPP**

```bash
# Windows
move map-ecologico C:\xampp\htdocs\

# Linux/Mac
mv map-ecologico /opt/lampp/htdocs/
```

3. **Crear la base de datos**

- Abrir phpMyAdmin: `http://localhost/phpmyadmin`
- Crear una nueva base de datos llamada `cal_recycle`
- Importar el archivo SQL (si está disponible) o crear las tablas manualmente

4. **Configurar la conexión a la base de datos**

Editar el archivo `config/db.php`:

```php
<?php
define('DB_HOST', 'localhost');
define('DB_USER', 'root');           // Tu usuario de MySQL
define('DB_PASS', '');               // Tu contraseña de MySQL
define('DB_NAME', 'cal_recycle');
```

5. **Iniciar los servicios**

- Abrir el Panel de Control de XAMPP
- Iniciar **Apache** y **MySQL**

6. **Acceder a la aplicación**

Abrir en el navegador:
```
http://localhost/map-ecologico/
```

---

## ⚙️ Configuración

### Configuración de Base de Datos

El archivo `config/db.php` contiene la configuración de conexión:

```php
function getConnection() {
    try {
        $conn = new PDO(
            "mysql:host=".DB_HOST.";dbname=".DB_NAME.";charset=utf8mb4", 
            DB_USER, 
            DB_PASS
        );
        $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        return $conn;
    } catch(PDOException $e) {
        die(json_encode(['success' => false, 'mensaje' => 'Error de conexión']));
    }
}
```

### Variables de Entorno (Opcional)

Para mayor seguridad en producción, considera usar variables de entorno:

```php
define('DB_HOST', getenv('DB_HOST') ?: 'localhost');
define('DB_USER', getenv('DB_USER') ?: 'root');
define('DB_PASS', getenv('DB_PASS') ?: '');
define('DB_NAME', getenv('DB_NAME') ?: 'cal_recycle');
```

---

## 📖 Uso

### 1. Registro e Inicio de Sesión

1. Acceder a `http://localhost/map-ecologico/`
2. Hacer clic en **"Registrarse"**
3. Completar el formulario con:
   - Nombre
   - Apellidos
   - Email
   - Contraseña (mínimo 6 caracteres)
4. Iniciar sesión con las credenciales creadas

### 2. Explorar el Mapa

1. Navegar a **"Mapa ecológico"** desde el menú
2. Ver la lista de puntos ecológicos en el sidebar
3. Filtrar por **categoría** y/o **distrito**
4. Hacer clic en **"Ver en el mapa"** para visualizar la ubicación

### 3. Agregar un Punto Ecológico

1. Hacer clic en **"+ Agregar"** en el mapa
2. Completar el formulario:
   - Nombre del lugar
   - Categoría
   - Dirección
   - Distrito
   - Horario (opcional)
   - Descripción (opcional)
3. Hacer clic en **"Agregar"**

### 4. Calcular Huella de Carbono

1. Navegar a **"Calculadora de huella de carbono"**
2. Completar las secciones:
   - Transporte
   - Energía del hogar
   - Alimentación
   - Reciclaje
3. Ver el resultado calculado en kg CO₂/año
4. Recibir recomendaciones personalizadas

### 5. Dejar una Reseña

1. Navegar a **"Reseñas"**
2. Hacer clic en **"Agregar reseña"**
3. Seleccionar calificación (1-5 estrellas)
4. Escribir comentario
5. Enviar reseña

---

## 🔌 API REST

### Endpoints de Autenticación

| Método | Endpoint | Descripción | Parámetros |
|--------|----------|-------------|------------|
| `POST` | `/api/auth.php?action=login` | Iniciar sesión | `email`, `contrasena` |
| `POST` | `/api/auth.php?action=register` | Registrar usuario | `nombre`, `apellidos`, `email`, `contrasena` |
| `GET` | `/api/auth.php?action=check` | Verificar sesión | - |
| `GET` | `/api/auth.php?action=logout` | Cerrar sesión | - |

### Endpoints de Puntos Ecológicos

| Método | Endpoint | Descripción | Parámetros |
|--------|----------|-------------|------------|
| `GET` | `/api/puntos.php?action=list` | Listar todos los puntos | - |
| `GET` | `/api/puntos.php?action=filter` | Filtrar puntos | `categoria`, `distrito` |
| `GET` | `/api/puntos.php?action=get&id={id}` | Obtener un punto | `id` |
| `POST` | `/api/puntos.php?action=create` | Crear punto | `nombre`, `categoria`, `direccion`, `distrito`, `horario`, `descripcion` |
| `POST` | `/api/puntos.php?action=update` | Actualizar punto | `id`, `nombre`, `categoria`, `direccion`, `distrito`, `horario`, `descripcion` |
| `GET` | `/api/puntos.php?action=delete&id={id}` | Eliminar punto | `id` |

### Endpoints de Reseñas

| Método | Endpoint | Descripción | Parámetros |
|--------|----------|-------------|------------|
| `GET` | `/api/resenas-listar.php` | Listar reseñas | - |
| `POST` | `/api/resenas-crear.php` | Crear reseña | `calificacion`, `comentario`, `id_punto` |
| `DELETE` | `/api/resenas-eliminar.php?id={id}` | Eliminar reseña | `id` |

### Endpoints de Usuario

| Método | Endpoint | Descripción | Parámetros |
|--------|----------|-------------|------------|
| `GET` | `/api/usuario.php?action=get` | Obtener datos del usuario | - |
| `POST` | `/api/usuario.php?action=update` | Actualizar perfil | `nombre`, `apellidos`, `email` |

### Ejemplo de Uso de la API

**Login:**

```javascript
const response = await fetch('api/auth.php?action=login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'usuario@example.com',
    contrasena: 'mipassword123'
  })
});

const data = await response.json();
// { success: true, mensaje: 'Login exitoso', usuario: {...} }
```

**Crear Punto:**

```javascript
const response = await fetch('api/puntos.php?action=create', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
    nombre: 'Centro de Reciclaje Ate',
    categoria: 'Plástico',
    direccion: 'Av. Principal 123',
    distrito: 'Ate',
    horario: 'Lun-Vie 8:00-18:00',
    descripcion: 'Reciclaje de plásticos y envases'
  })
});

const data = await response.json();
// { success: true, mensaje: 'Punto creado exitosamente' }
```

---

## 🗄️ Base de Datos

### Diagrama de Entidad-Relación

```mermaid
erDiagram
    USUARIOS ||--o{ PUNTOS_ECOLOGICOS : crea
    USUARIOS ||--o{ RESENAS : escribe
    USUARIOS ||--o{ HUELLAS_CARBONO : registra
    PUNTOS_ECOLOGICOS ||--o{ RESENAS : tiene
    
    USUARIOS {
        int id_usuario PK
        string nombre
        string apellidos
        string email UK
        string contrasena
        datetime fecha_registro
    }
    
    PUNTOS_ECOLOGICOS {
        int id PK
        int id_usuario FK
        string nombre
        string categoria
        string direccion
        string distrito
        string horario
        text descripcion
        datetime fecha_creacion
    }
    
    RESENAS {
        int id_resena PK
        int id_usuario FK
        int id_punto FK
        int calificacion
        text comentario
        datetime fecha_creacion
    }
    
    HUELLAS_CARBONO {
        int id_huella PK
        int id_usuario FK
        float total_co2
        json detalles
        datetime fecha_calculo
    }
```

### Tablas Principales

#### `usuarios`

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id_usuario` | INT (PK) | Identificador único |
| `nombre` | VARCHAR(100) | Nombre del usuario |
| `apellidos` | VARCHAR(100) | Apellidos del usuario |
| `email` | VARCHAR(255) UNIQUE | Correo electrónico |
| `contrasena` | VARCHAR(255) | Hash de contraseña (BCRYPT) |
| `fecha_registro` | DATETIME | Fecha de registro |

#### `puntos_ecologicos`

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | INT (PK) | Identificador único |
| `id_usuario` | INT (FK) | Usuario que creó el punto |
| `nombre` | VARCHAR(255) | Nombre del lugar |
| `categoria` | VARCHAR(50) | Categoría de reciclaje |
| `direccion` | VARCHAR(255) | Dirección completa |
| `distrito` | VARCHAR(100) | Distrito |
| `horario` | VARCHAR(100) | Horario de atención |
| `descripcion` | TEXT | Descripción detallada |
| `fecha_creacion` | DATETIME | Fecha de creación |

#### `resenas`

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id_resena` | INT (PK) | Identificador único |
| `id_usuario` | INT (FK) | Usuario que escribió la reseña |
| `id_punto` | INT (FK) | Punto ecológico reseñado |
| `calificacion` | INT (1-5) | Calificación en estrellas |
| `comentario` | TEXT | Comentario de la reseña |
| `fecha_creacion` | DATETIME | Fecha de creación |

#### `huellas_carbono`

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id_huella` | INT (PK) | Identificador único |
| `id_usuario` | INT (FK) | Usuario que realizó el cálculo |
| `total_co2` | FLOAT | Total de CO₂ en kg/año |
| `detalles` | JSON | Detalles del cálculo |
| `fecha_calculo` | DATETIME | Fecha del cálculo |

---

## 📸 Capturas de Pantalla

### Página de Inicio de Sesión

![Login Page](docs/screenshots/login.png)

*Página de autenticación con carrusel de fondo y formularios deslizantes*

### Página Principal (Home)

![Home Page](docs/screenshots/home.png)

*Landing page con hero section, carrusel de categorías y features*

### Mapa Interactivo

![Map Page](docs/screenshots/mapa.png)

*Mapa con sidebar de puntos ecológicos y filtros*

### Calculadora de Huella de Carbono

![Calculator Page](docs/screenshots/calculadora.png)

*Formulario interactivo para calcular la huella de carbono*

### Perfil de Usuario

![Profile Page](docs/screenshots/perfil.png)

*Perfil personal con estadísticas y gestión de datos*

---

## 🔒 Seguridad

### Medidas Implementadas

#### Backend

✅ **Prepared Statements (PDO)**
- Prevención de SQL Injection
- Todos los queries usan parámetros vinculados

```php
$stmt = $conn->prepare("SELECT * FROM usuarios WHERE email = :email");
$stmt->execute([':email' => $email]);
```

✅ **Password Hashing con BCRYPT**
- Contraseñas nunca almacenadas en texto plano
- Uso de `password_hash()` y `password_verify()`

```php
$hashed = password_hash($password, PASSWORD_BCRYPT);
password_verify($password, $hashed);
```

✅ **Validación de Sesiones**
- Verificación de autenticación en cada petición
- Sesiones PHP seguras

✅ **Verificación de Propiedad**
- Los usuarios solo pueden editar/eliminar sus propios recursos
- Validación de `id_usuario` en el backend

#### Frontend

✅ **Escape de HTML**
- Prevención de XSS (Cross-Site Scripting)
- Función `escapeHtml()` para sanitizar entradas

```javascript
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML.replace(/'/g, "\\'");
}
```

✅ **Validación de Formularios**
- Validación HTML5 (required, minlength, type)
- Validación adicional con JavaScript

✅ **Confirmaciones para Acciones Destructivas**
- SweetAlert2 para confirmar eliminaciones
- Prevención de acciones accidentales

### Recomendaciones para Producción

> [!WARNING]
> Antes de desplegar en producción, implementa las siguientes medidas adicionales:

1. **HTTPS**: Usar certificado SSL/TLS
2. **Variables de Entorno**: No hardcodear credenciales
3. **Rate Limiting**: Limitar peticiones por IP
4. **CORS**: Configurar correctamente los headers
5. **Logs**: Implementar sistema de logging
6. **Backups**: Programar backups automáticos de la BD
7. **Validación de Archivos**: Si se implementa subida de archivos

---

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Sigue estos pasos:

### 1. Fork del Proyecto

```bash
# Hacer fork desde GitHub
# Clonar tu fork
git clone https://github.com/tu-usuario/map-ecologico.git
```

### 2. Crear una Rama

```bash
git checkout -b feature/nueva-funcionalidad
```

### 3. Hacer Cambios

- Escribe código limpio y comentado
- Sigue las convenciones del proyecto
- Prueba tus cambios localmente

### 4. Commit

```bash
git add .
git commit -m "feat: descripción de la nueva funcionalidad"
```

### 5. Push y Pull Request

```bash
git push origin feature/nueva-funcionalidad
```

Luego crea un Pull Request en GitHub.

### Convenciones de Commits

Usamos [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` Nueva funcionalidad
- `fix:` Corrección de bugs
- `docs:` Cambios en documentación
- `style:` Cambios de formato (no afectan el código)
- `refactor:` Refactorización de código
- `test:` Añadir o modificar tests
- `chore:` Tareas de mantenimiento

---

## 📝 Roadmap

### Versión 1.0 (Actual)

- [x] Sistema de autenticación
- [x] Mapa interactivo con CRUD
- [x] Calculadora de huella de carbono
- [x] Sistema de reseñas
- [x] Diseño responsive

### Versión 1.1 (Próximamente)

- [ ] Sistema de roles (Admin, Usuario)
- [ ] Panel de administración
- [ ] Notificaciones por email
- [ ] Exportar datos a PDF
- [ ] Gráficos de estadísticas
- [ ] API pública con documentación Swagger

### Versión 2.0 (Futuro)

- [ ] App móvil (React Native)
- [ ] Gamificación (puntos, badges)
- [ ] Red social ecológica
- [ ] Integración con redes sociales
- [ ] Modo oscuro
- [ ] Multiidioma (i18n)

---

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo [LICENSE](LICENSE) para más detalles.

```
MIT License

Copyright (c) 2025 Cal-Recycle

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction...
```

---

## 👥 Equipo

### Desarrolladores

- **[Tu Nombre]** - *Desarrollador Full Stack* - [GitHub](https://github.com/tu-usuario)

### Agradecimientos

- Google Maps por la API de mapas
- SweetAlert2 por las alertas visuales
- La comunidad de código abierto

---

## 📞 Contacto

### Proyecto

- **Repositorio**: [https://github.com/tu-usuario/map-ecologico](https://github.com/tu-usuario/map-ecologico)
- **Issues**: [https://github.com/tu-usuario/map-ecologico/issues](https://github.com/tu-usuario/map-ecologico/issues)
- **Discussions**: [https://github.com/tu-usuario/map-ecologico/discussions](https://github.com/tu-usuario/map-ecologico/discussions)

### Desarrollador

- **Email**: tu-email@example.com
- **LinkedIn**: [Tu Perfil](https://linkedin.com/in/tu-perfil)
- **Twitter**: [@tu_usuario](https://twitter.com/tu_usuario)

---

## 🌟 Soporte

Si este proyecto te ha sido útil, considera:

- ⭐ Dar una estrella al repositorio
- 🐛 Reportar bugs
- 💡 Sugerir nuevas funcionalidades
- 🤝 Contribuir con código
- 📢 Compartir el proyecto

---

<div align="center">

**Construyendo un futuro más sostenible juntos** 🌱

[![GitHub stars](https://img.shields.io/github/stars/tu-usuario/map-ecologico?style=social)](https://github.com/tu-usuario/map-ecologico/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/tu-usuario/map-ecologico?style=social)](https://github.com/tu-usuario/map-ecologico/network/members)

</div>
