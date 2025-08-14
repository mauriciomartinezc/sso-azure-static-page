// Azure AD Configuration
const msalConfig = {
    auth: {
        clientId: "YOUR_CLIENT_ID", // Reemplazar con el Client ID de tu aplicación Azure AD
        authority: "https://login.microsoftonline.com/YOUR_TENANT_ID", // Reemplazar con tu Tenant ID
        redirectUri: window.location.origin + "/index.html", // URL de redirección después del login
        postLogoutRedirectUri: window.location.origin + "/index.html" // URL de redirección después del logout
    },
    cache: {
        cacheLocation: "localStorage", // Configurar el almacenamiento de tokens
        storeAuthStateInCookie: false, // Establecer en true para IE11 o Edge
        secureCookies: false // Establecer en true si la aplicación se ejecuta en HTTPS
    },
    system: {
        loggerOptions: {
            loggerCallback: (level, message, containsPii) => {
                if (containsPii) {
                    return;
                }
                switch (level) {
                    case msal.LogLevel.Error:
                        console.error(message);
                        return;
                    case msal.LogLevel.Info:
                        console.info(message);
                        return;
                    case msal.LogLevel.Verbose:
                        console.debug(message);
                        return;
                    case msal.LogLevel.Warning:
                        console.warn(message);
                        return;
                }
            }
        }
    }
};

// Scopes solicitados para el token de acceso
const loginRequest = {
    scopes: [
        "User.Read", // Permiso para leer el perfil del usuario
        "profile",   // Información básica del perfil
        "openid",    // ID Token
        "email"      // Email del usuario
    ]
};

// Configuración del token silencioso
const tokenRequest = {
    scopes: [
        "User.Read",
        "profile",
        "openid", 
        "email"
    ],
    forceRefresh: false // Establecer en true para omitir la caché de tokens
};

// Configuración de Microsoft Graph API
const graphConfig = {
    graphMeEndpoint: "https://graph.microsoft.com/v1.0/me",
    graphMePhotoEndpoint: "https://graph.microsoft.com/v1.0/me/photo/$value"
};

// Configuración de la aplicación
const appConfig = {
    name: "Mi Aplicación SSO",
    version: "1.0.0",
    environment: "production", // development, staging, production
    features: {
        dashboard: true,
        profile: true,
        settings: true
    },
    ui: {
        theme: "light", // light, dark, auto
        language: "es", // es, en
        showWelcomeMessage: true,
        autoLogoutMinutes: 60 // Tiempo en minutos para logout automático
    }
};

// Headers para las peticiones a Microsoft Graph
const graphHeaders = {
    'Content-Type': 'application/json'
};

// Configuración de endpoints adicionales
const endpoints = {
    userProfile: "https://graph.microsoft.com/v1.0/me",
    userPhoto: "https://graph.microsoft.com/v1.0/me/photo/$value",
    userManager: "https://graph.microsoft.com/v1.0/me/manager",
    userDirectReports: "https://graph.microsoft.com/v1.0/me/directReports"
};

// Configuración de manejo de errores
const errorConfig = {
    showDetailedErrors: false, // En producción debería ser false
    logErrors: true,
    retryAttempts: 3,
    retryDelay: 1000 // milisegundos
};

// Exportar configuraciones para usar en otros archivos
window.AppConfig = {
    msalConfig,
    loginRequest,
    tokenRequest,
    graphConfig,
    appConfig,
    graphHeaders,
    endpoints,
    errorConfig
};