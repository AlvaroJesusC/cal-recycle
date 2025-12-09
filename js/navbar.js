// Cargar navbar
fetch('navbar.html')
    .then(response => response.text())
    .then(data => {
        document.getElementById('navbar-container').innerHTML = data;

        // Resaltar página actual - con soporte para caracteres especiales como ñ
        const currentPage = decodeURIComponent(window.location.pathname.split('/').pop().replace('.html', '')) || 'index';
        const links = document.querySelectorAll('nav a[data-page]');

        console.log('Página actual detectada:', currentPage); // Para debug

        links.forEach(link => {
            const linkPage = link.getAttribute('data-page');
            if (linkPage === currentPage) {
                link.classList.add('active');
                console.log('Página activa:', linkPage); // Para debug
            }
        });

        // TOGGLE MENÚ MÓVIL
        const menuToggle = document.getElementById('menuToggle');
        const mainNav = document.getElementById('mainNav');

        if (menuToggle && mainNav) {
            menuToggle.addEventListener('click', () => {
                menuToggle.classList.toggle('active');
                mainNav.classList.toggle('active');
            });

            // Cerrar menú al hacer clic en un enlace
            const navLinks = mainNav.querySelectorAll('a');
            navLinks.forEach(link => {
                link.addEventListener('click', () => {
                    menuToggle.classList.remove('active');
                    mainNav.classList.remove('active');
                });
            });
        }
    });

// Función para cerrar sesión
function cerrarSesion() {
    localStorage.removeItem('id_usuario');
    localStorage.removeItem('usuario_nombre');
    window.location.href = 'index.html';
}