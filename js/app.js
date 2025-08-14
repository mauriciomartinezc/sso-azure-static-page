// Aplicación principal
class App {
    constructor() {
        this.currentTab = 'dashboard';
        this.autoLogoutTimer = null;
        this.initializeApp();
    }

    // Inicializar la aplicación
    initializeApp() {
        this.bindEvents();
        this.setupAutoLogout();
        this.initializeLastUpdate();
    }

    // Vincular eventos
    bindEvents() {
        // Evento de login
        const loginBtn = document.getElementById('loginBtn');
        if (loginBtn) {
            loginBtn.addEventListener('click', () => {
                this.handleLogin();
            });
        }

        // Evento de logout
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                this.handleLogout();
            });
        }

        // Eventos de navegación de tabs
        const tabLinks = document.querySelectorAll('[data-tab]');
        tabLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const tabName = e.target.getAttribute('data-tab');
                this.switchTab(tabName);
            });
        });

        // Evento para cerrar errores
        document.addEventListener('click', (e) => {
            if (e.target.closest('.alert .btn-close')) {
                const alert = e.target.closest('.alert');
                if (alert) {
                    alert.classList.add('d-none');
                }
            }
        });

        // Eventos de configuración
        this.bindSettingsEvents();

        // Detectar actividad del usuario para resetear auto-logout
        this.bindUserActivityEvents();
    }

    // Vincular eventos de configuración
    bindSettingsEvents() {
        // Guardar configuración
        const saveSettingsBtn = document.querySelector('#settings .btn-primary');
        if (saveSettingsBtn) {
            saveSettingsBtn.addEventListener('click', () => {
                this.saveSettings();
            });
        }

        // Cambio de tema
        const themeSelect = document.querySelector('#settings select[value="light"]');
        if (themeSelect) {
            themeSelect.addEventListener('change', (e) => {
                this.changeTheme(e.target.value);
            });
        }
    }

    // Vincular eventos de actividad del usuario
    bindUserActivityEvents() {
        const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
        events.forEach(event => {
            document.addEventListener(event, () => {
                this.resetAutoLogoutTimer();
            }, true);
        });
    }

    // Manejar login
    async handleLogin() {
        try {
            // Determinar método de login basado en el dispositivo
            if (this.isMobileDevice()) {
                await window.azureAuth.loginWithRedirect();
            } else {
                await window.azureAuth.loginWithPopup();
            }
        } catch (error) {
            console.error('Error during login:', error);
            this.showNotification('Error durante el inicio de sesión', 'error');
        }
    }

    // Manejar logout
    async handleLogout() {
        try {
            const confirmed = await this.showConfirmDialog(
                '¿Cerrar sesión?',
                '¿Está seguro que desea cerrar la sesión?'
            );

            if (confirmed) {
                await window.azureAuth.logout();
                this.clearAutoLogoutTimer();
                this.showNotification('Sesión cerrada exitosamente', 'success');
            }
        } catch (error) {
            console.error('Error during logout:', error);
            this.showNotification('Error al cerrar sesión', 'error');
        }
    }

    // Cambiar de tab
    switchTab(tabName) {
        // Ocultar todos los contenidos de tabs
        const tabContents = document.querySelectorAll('.tab-content');
        tabContents.forEach(content => {
            content.classList.remove('active');
        });

        // Mostrar el tab seleccionado
        const selectedTab = document.getElementById(tabName);
        if (selectedTab) {
            selectedTab.classList.add('active');
        }

        // Actualizar navegación activa
        const navLinks = document.querySelectorAll('[data-tab]');
        navLinks.forEach(link => {
            link.classList.remove('active');
        });

        const activeLink = document.querySelector(`[data-tab="${tabName}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }

        this.currentTab = tabName;

        // Cargar datos específicos del tab si es necesario
        this.loadTabData(tabName);
    }

    // Cargar datos específicos del tab
    loadTabData(tabName) {
        switch (tabName) {
            case 'dashboard':
                this.loadDashboardData();
                break;
            case 'profile':
                this.loadProfileData();
                break;
            case 'settings':
                this.loadSettingsData();
                break;
        }
    }

    // Cargar datos del dashboard
    loadDashboardData() {
        // Simular carga de datos del dashboard
        const lastUpdate = document.getElementById('lastUpdate');
        if (lastUpdate) {
            lastUpdate.textContent = new Date().toLocaleString('es-ES');
        }

        // Animar las tarjetas del dashboard
        const dashboardCards = document.querySelectorAll('#dashboard .col-md-3');
        dashboardCards.forEach((card, index) => {
            card.classList.add('dashboard-card');
            card.style.animationDelay = `${index * 0.1}s`;
        });
    }

    // Cargar datos del perfil
    loadProfileData() {
        // Los datos del perfil se cargan automáticamente desde auth.js
        console.log('Loading profile data...');
    }

    // Cargar configuración
    loadSettingsData() {
        // Cargar configuración guardada
        const savedSettings = this.getSettings();
        
        if (savedSettings.theme) {
            const themeSelect = document.querySelector('#settings select');
            if (themeSelect) {
                themeSelect.value = savedSettings.theme;
            }
        }

        if (savedSettings.notifications !== undefined) {
            const notificationsCheckbox = document.getElementById('notifications');
            if (notificationsCheckbox) {
                notificationsCheckbox.checked = savedSettings.notifications;
            }
        }
    }

    // Guardar configuración
    saveSettings() {
        const settings = {
            theme: document.querySelector('#settings select')?.value || 'light',
            language: document.querySelector('#settings select[multiple]')?.value || 'es',
            notifications: document.getElementById('notifications')?.checked || false
        };

        localStorage.setItem('appSettings', JSON.stringify(settings));
        this.showNotification('Configuración guardada exitosamente', 'success');

        // Aplicar cambios inmediatamente
        this.applySettings(settings);
    }

    // Obtener configuración
    getSettings() {
        try {
            const saved = localStorage.getItem('appSettings');
            return saved ? JSON.parse(saved) : this.getDefaultSettings();
        } catch (error) {
            console.error('Error loading settings:', error);
            return this.getDefaultSettings();
        }
    }

    // Configuración por defecto
    getDefaultSettings() {
        return {
            theme: 'light',
            language: 'es',
            notifications: true
        };
    }

    // Aplicar configuración
    applySettings(settings) {
        if (settings.theme) {
            this.changeTheme(settings.theme);
        }
    }

    // Cambiar tema
    changeTheme(theme) {
        document.body.setAttribute('data-theme', theme);
        
        if (theme === 'dark') {
            document.body.classList.add('dark-theme');
        } else {
            document.body.classList.remove('dark-theme');
        }
    }

    // Configurar auto-logout
    setupAutoLogout() {
        const autoLogoutMinutes = window.AppConfig.appConfig.ui.autoLogoutMinutes || 60;
        this.autoLogoutTime = autoLogoutMinutes * 60 * 1000; // Convertir a milisegundos
        this.resetAutoLogoutTimer();
    }

    // Resetear timer de auto-logout
    resetAutoLogoutTimer() {
        if (this.autoLogoutTimer) {
            clearTimeout(this.autoLogoutTimer);
        }

        if (window.azureAuth && window.azureAuth.isUserAuthenticated()) {
            this.autoLogoutTimer = setTimeout(() => {
                this.performAutoLogout();
            }, this.autoLogoutTime);
        }
    }

    // Realizar auto-logout
    async performAutoLogout() {
        try {
            this.showNotification('Sesión expirada por inactividad', 'warning');
            await window.azureAuth.logout();
        } catch (error) {
            console.error('Error during auto-logout:', error);
        }
    }

    // Limpiar timer de auto-logout
    clearAutoLogoutTimer() {
        if (this.autoLogoutTimer) {
            clearTimeout(this.autoLogoutTimer);
            this.autoLogoutTimer = null;
        }
    }

    // Mostrar notificación
    showNotification(message, type = 'info') {
        // Crear elemento de notificación
        const notification = document.createElement('div');
        notification.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
        notification.style.cssText = 'top: 20px; right: 20px; z-index: 10000; min-width: 300px;';
        
        notification.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;

        document.body.appendChild(notification);

        // Auto-remove después de 5 segundos
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 5000);
    }

    // Mostrar diálogo de confirmación
    showConfirmDialog(title, message) {
        return new Promise((resolve) => {
            const confirmed = confirm(`${title}\n\n${message}`);
            resolve(confirmed);
        });
    }

    // Detectar si es dispositivo móvil
    isMobileDevice() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    }

    // Inicializar última actualización
    initializeLastUpdate() {
        const lastUpdate = document.getElementById('lastUpdate');
        if (lastUpdate) {
            lastUpdate.textContent = new Date().toLocaleString('es-ES');
        }
    }

    // Manejar errores globales
    handleGlobalError(error) {
        console.error('Global error:', error);
        this.showNotification('Ha ocurrido un error inesperado', 'error');
    }

    // Método público para refrescar datos
    refreshData() {
        if (window.azureAuth && window.azureAuth.isUserAuthenticated()) {
            window.azureAuth.loadUserProfile();
            this.loadTabData(this.currentTab);
            this.showNotification('Datos actualizados', 'success');
        }
    }
}

// Inicializar aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    // Crear instancia global de la aplicación
    window.app = new App();

    // Manejar errores globales
    window.addEventListener('error', (e) => {
        window.app.handleGlobalError(e.error);
    });

    window.addEventListener('unhandledrejection', (e) => {
        window.app.handleGlobalError(e.reason);
    });
});

// Exportar para uso global
window.App = App;