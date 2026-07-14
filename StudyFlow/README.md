# StudyFlow

StudyFlow es una plataforma web desarrollada como proyecto académico para ayudar a los estudiantes a organizar su vida universitaria de forma centralizada. Permite gestionar cursos, tareas, eventos, progreso y perfil personal desde una interfaz sencilla y responsive.

## Objetivo

StudyFlow tiene como objetivo ofrecer una herramienta web para la organización académica de estudiantes, facilitando la planificación de actividades, el seguimiento del rendimiento y la centralización de información clave en un solo lugar.

## Características

- Registro de usuarios.
- Inicio de sesión.
- Dashboard con resumen general.
- Gestión de cursos.
- Gestión de tareas.
- Calendario académico.
- Estadísticas de progreso.
- Perfil de usuario.
- Persistencia mediante LocalStorage.
- Diseño responsive.

## Tecnologías utilizadas

- HTML5
- CSS3
- JavaScript (ES6)
- Bootstrap 5
- Bootstrap Icons
- LocalStorage

## Estructura del proyecto

```text
StudyFlow/
├── assets/
│   ├── favicon/
│   ├── icons/
│   └── img/
├── css/
│   ├── animations.css
│   ├── calendario.css
│   ├── components.css
│   ├── cursos.css
│   ├── dashboard.css
│   ├── estadisticas.css
│   ├── layout.css
│   ├── login.css
│   ├── perfil.css
│   ├── responsive.css
│   ├── style.css
│   ├── tareas.css
│   ├── variables.css
│   └── ...
├── js/
│   ├── app.js
│   ├── auth.js
│   ├── calendario.js
│   ├── cursos.js
│   ├── dashboard.js
│   ├── estadisticas.js
│   ├── perfil.js
│   ├── storage.js
│   ├── tareas.js
│   ├── theme.js
│   ├── ui.js
│   └── validation.js
├── index.html
├── login.html
├── registro.html
├── dashboard.html
├── cursos.html
├── tareas.html
├── calendario.html
├── estadisticas.html
├── perfil.html
└── README.md
```

## Instalación

1. Abre la carpeta del proyecto en Visual Studio Code.
2. Instala la extensión Live Server si aún no la tienes.
3. Haz clic derecho sobre el archivo `index.html`.
4. Selecciona la opción "Open with Live Server".
5. La aplicación se abrirá en el navegador y podrás comenzar a usarla.

## Uso

- En la página de inicio puedes registrarte o iniciar sesión.
- El dashboard te muestra una vista general de tus tareas, cursos y eventos.
- En Cursos puedes registrar y administrar tus asignaturas.
- En Tareas puedes crear y actualizar entregas y actividades.
- En Calendario puedes organizar eventos y compromisos académicos.
- En Estadísticas puedes revisar el progreso general.
- En Perfil puedes actualizar tu información personal y foto.

## Arquitectura

El proyecto está organizado de forma sencilla para separar responsabilidades:

- La carpeta `css` contiene los estilos generales y por módulo.
- La carpeta `js` contiene la lógica de autenticación, almacenamiento, módulos de interfaz y utilidades compartidas.
- La carpeta `assets` almacena recursos visuales como íconos, imágenes y favicons.
- Los archivos HTML representan cada vista principal de la aplicación: inicio, autenticación, dashboard y módulos.

## Responsive

StudyFlow está diseñado para funcionar correctamente en escritorio, tablet y dispositivos móviles, adaptando su estructura visual para ofrecer una experiencia de uso cómoda en cualquier tamaño de pantalla.

## Capturas

- [Próximamente: captura de pantalla de la vista de inicio]
- [Próximamente: captura de pantalla del dashboard]
- [Próximamente: captura de pantalla del calendario]
- [Próximamente: captura de pantalla del perfil]

## Autores

Nombre del estudiante: [Tu nombre]

## Licencia

Uso académico.
