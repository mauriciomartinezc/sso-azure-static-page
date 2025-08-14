// Clase para manejar la autenticación con Azure AD
class AzureAuth {
    constructor() {
        this.msalInstance = null;
        this.currentAccount = null;
        this.isAuthenticated = false;
        this.initializeMSAL();
    }

    // Inicializar MSAL
    async initializeMSAL() {
        try {
            this.msalInstance = new msal.PublicClientApplication(window.AppConfig.msalConfig);
            
            // Manejar la respuesta de redirección
            await this.msalInstance.handleRedirectPromise()
                .then((response) => {
                    if (response) {
                        this.handleLoginSuccess(response);
                    } else {
                        this.checkExistingSession();
                    }
                })
                .catch((error) => {
                    console.error('Error handling redirect:', error);
                    this.handleAuthError(error);
                });
        } catch (error) {
            console.error('Error initializing MSAL:', error);
            this.handleAuthError(error);
        }
    }

    // Verificar si hay una sesión existente
    checkExistingSession() {
        const accounts = this.msalInstance.getAllAccounts();
        if (accounts.length > 0) {
            this.currentAccount = accounts[0];
            this.isAuthenticated = true;
            this.showDashboard();
        } else {
            this.showLogin();
        }
    }

    // Iniciar sesión con popup
    async loginWithPopup() {
        try {
            this.showLoading(true);
            const response = await this.msalInstance.loginPopup(window.AppConfig.loginRequest);
            this.handleLoginSuccess(response);
        } catch (error) {
            console.error('Login failed:', error);
            this.handleAuthError(error);
        } finally {
            this.showLoading(false);
        }
    }

    // Iniciar sesión con redirección
    async loginWithRedirect() {
        try {
            this.showLoading(true);
            await this.msalInstance.loginRedirect(window.AppConfig.loginRequest);
        } catch (error) {
            console.error('Login redirect failed:', error);
            this.handleAuthError(error);
            this.showLoading(false);
        }
    }

    // Manejar el éxito del login
    handleLoginSuccess(response) {
        console.log('Login successful:', response);
        this.currentAccount = response.account;
        this.isAuthenticated = true;
        this.showDashboard();
        this.loadUserProfile();
    }

    // Cerrar sesión
    async logout() {
        try {
            this.showLoading(true);
            const logoutRequest = {
                account: this.currentAccount,
                postLogoutRedirectUri: window.AppConfig.msalConfig.auth.postLogoutRedirectUri
            };
            
            await this.msalInstance.logoutPopup(logoutRequest);
            this.handleLogoutSuccess();
        } catch (error) {
            console.error('Logout failed:', error);
            this.handleAuthError(error);
        } finally {
            this.showLoading(false);
        }
    }

    // Manejar el éxito del logout
    handleLogoutSuccess() {
        this.currentAccount = null;
        this.isAuthenticated = false;
        this.showLogin();
        this.clearUserData();
    }

    // Obtener token de acceso
    async getAccessToken() {
        try {
            if (!this.currentAccount) {
                throw new Error('No hay cuenta autenticada');
            }

            const request = {
                ...window.AppConfig.tokenRequest,
                account: this.currentAccount
            };

            const response = await this.msalInstance.acquireTokenSilent(request);
            return response.accessToken;
        } catch (error) {
            console.warn('Token silencioso falló, intentando con popup:', error);
            
            try {
                const response = await this.msalInstance.acquireTokenPopup(window.AppConfig.tokenRequest);
                return response.accessToken;
            } catch (popupError) {
                console.error('Error obteniendo token:', popupError);
                throw popupError;
            }
        }
    }

    // Cargar perfil del usuario desde Microsoft Graph
    async loadUserProfile() {
        try {
            const accessToken = await this.getAccessToken();
            const userProfile = await this.callGraphAPI(window.AppConfig.endpoints.userProfile, accessToken);
            
            this.updateUserInterface(userProfile);
            await this.loadUserPhoto(accessToken);
        } catch (error) {
            console.error('Error loading user profile:', error);
            this.handleAuthError(error);
        }
    }

    // Cargar foto del usuario
    async loadUserPhoto(accessToken) {
        try {
            const response = await fetch(window.AppConfig.endpoints.userPhoto, {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                }
            });

            if (response.ok) {
                const blob = await response.blob();
                const imageUrl = URL.createObjectURL(blob);
                const userPhotoElement = document.getElementById('userPhoto');
                if (userPhotoElement) {
                    userPhotoElement.src = imageUrl;
                }
            }
        } catch (error) {
            console.warn('Error loading user photo:', error);
            // No es crítico si no se puede cargar la foto
        }
    }

    // Llamar a Microsoft Graph API
    async callGraphAPI(endpoint, accessToken) {
        const response = await fetch(endpoint, {
            headers: {
                ...window.AppConfig.graphHeaders,
                'Authorization': `Bearer ${accessToken}`
            }
        });

        if (!response.ok) {
            throw new Error(`Graph API call failed: ${response.status} ${response.statusText}`);
        }

        return await response.json();
    }

    // Actualizar interfaz con datos del usuario
    updateUserInterface(userProfile) {
        // Actualizar nombre en navegación
        const userNameElement = document.getElementById('userName');
        if (userNameElement) {
            userNameElement.textContent = userProfile.displayName || userProfile.name || 'Usuario';
        }

        // Actualizar perfil
        const profileElements = {
            profileName: userProfile.displayName || userProfile.name || 'Usuario',
            profileEmail: userProfile.mail || userProfile.userPrincipalName || 'No disponible',
            profileId: userProfile.id || 'No disponible',
            profileDepartment: userProfile.department || 'No disponible',
            profileJobTitle: userProfile.jobTitle || 'No disponible',
            profilePhone: userProfile.businessPhones?.[0] || userProfile.mobilePhone || 'No disponible'
        };

        Object.entries(profileElements).forEach(([elementId, value]) => {
            const element = document.getElementById(elementId);
            if (element) {
                element.textContent = value;
            }
        });
    }

    // Limpiar datos del usuario
    clearUserData() {
        const elementsToClear = ['userName', 'profileName', 'profileEmail', 'profileId', 'profileDepartment', 'profileJobTitle', 'profilePhone'];
        elementsToClear.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = '';
            }
        });

        const userPhotoElement = document.getElementById('userPhoto');
        if (userPhotoElement) {
            userPhotoElement.src = 'https://via.placeholder.com/150';
        }
    }

    // Mostrar sección de login
    showLogin() {
        document.getElementById('loginSection').classList.remove('d-none');
        document.getElementById('dashboardSection').classList.add('d-none');
        document.getElementById('userInfo').classList.add('d-none');
    }

    // Mostrar dashboard
    showDashboard() {
        document.getElementById('loginSection').classList.add('d-none');
        document.getElementById('dashboardSection').classList.remove('d-none');
        document.getElementById('userInfo').classList.remove('d-none');
        
        // Actualizar timestamp
        const lastUpdateElement = document.getElementById('lastUpdate');
        if (lastUpdateElement) {
            lastUpdateElement.textContent = new Date().toLocaleString('es-ES');
        }
    }

    // Mostrar/ocultar loading
    showLoading(show) {
        const loadingElement = document.getElementById('loadingSpinner');
        if (loadingElement) {
            if (show) {
                loadingElement.classList.remove('d-none');
            } else {
                loadingElement.classList.add('d-none');
            }
        }
    }

    // Manejar errores de autenticación
    handleAuthError(error) {
        console.error('Authentication error:', error);
        
        let errorMessage = 'Ha ocurrido un error durante la autenticación.';
        
        if (error.errorCode) {
            switch (error.errorCode) {
                case 'popup_window_error':
                    errorMessage = 'Error con la ventana emergente. Por favor, habilite las ventanas emergentes.';
                    break;
                case 'user_cancelled':
                    errorMessage = 'Autenticación cancelada por el usuario.';
                    break;
                case 'network_error':
                    errorMessage = 'Error de red. Verifique su conexión a internet.';
                    break;
                default:
                    errorMessage = `Error: ${error.errorMessage || error.message}`;
            }
        }

        this.showError(errorMessage);
    }

    // Mostrar error en la interfaz
    showError(message) {
        const errorElement = document.getElementById('errorMessage');
        const errorTextElement = document.getElementById('errorText');
        
        if (errorElement && errorTextElement) {
            errorTextElement.textContent = message;
            errorElement.classList.remove('d-none');
            
            // Ocultar error después de 5 segundos
            setTimeout(() => {
                errorElement.classList.add('d-none');
            }, 5000);
        }
    }

    // Verificar si el usuario está autenticado
    isUserAuthenticated() {
        return this.isAuthenticated && this.currentAccount !== null;
    }

    // Obtener información del usuario actual
    getCurrentUser() {
        return this.currentAccount;
    }
}

// Crear instancia global de autenticación
window.azureAuth = new AzureAuth();