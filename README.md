# Aplicación Web Estática con SSO Azure Active Directory

Una aplicación web estática moderna que implementa autenticación Single Sign-On (SSO) con Azure Active Directory usando MSAL.js, Bootstrap y JavaScript vanilla.

## 🚀 Características

- ✅ Autenticación SSO con Azure Active Directory
- ✅ Interfaz responsive con Bootstrap 5
- ✅ Dashboard interactivo post-login
- ✅ Gestión de perfil de usuario
- ✅ Auto-logout por inactividad
- ✅ Manejo de errores robusto
- ✅ Compatibilidad con dispositivos móviles
- ✅ Temas claro/oscuro
- ✅ Notificaciones en tiempo real

## 📁 Estructura del Proyecto

```
sso-azure-static-page/
├── index.html              # Página principal
├── css/
│   └── styles.css          # Estilos personalizados
├── js/
│   ├── config.js           # Configuración de Azure AD
│   ├── auth.js             # Lógica de autenticación
│   └── app.js              # Lógica principal de la aplicación
├── images/                 # Imágenes y recursos
└── README.md              # Este archivo
```

## ⚙️ Configuración de Azure Active Directory

### 1. Registrar una nueva aplicación en Azure AD

1. Accede al [Portal de Azure](https://portal.azure.com)
2. Ve a **Azure Active Directory** > **App registrations**
3. Haz clic en **New registration**
4. Completa los siguientes campos:
   - **Name**: `Mi Aplicación SSO`
   - **Supported account types**: Selecciona según tus necesidades
   - **Redirect URI**: `Web` y `http://localhost:3000/index.html` (o tu dominio)

### 2. Configurar permisos de API

1. En tu aplicación registrada, ve a **API permissions**
2. Haz clic en **Add a permission**
3. Selecciona **Microsoft Graph**
4. Selecciona **Delegated permissions**
5. Agrega los siguientes permisos:
   - `User.Read`
   - `profile`
   - `openid`
   - `email`

### 3. Configurar autenticación

1. Ve a **Authentication**
2. En **Platform configurations**, configura:
   - **Redirect URIs**: Agrega todas las URLs donde se ejecutará tu aplicación
   - **Logout URL**: `http://localhost:3000/index.html` (o tu dominio)
3. En **Advanced settings**:
   - Habilita **Access tokens**
   - Habilita **ID tokens**

### 4. Obtener valores de configuración

Necesitarás los siguientes valores:
- **Application (client) ID**: Disponible en la página **Overview**
- **Directory (tenant) ID**: Disponible en la página **Overview**

## 🔧 Configuración de la Aplicación

1. **Edita el archivo `js/config.js`**:

```javascript
const msalConfig = {
    auth: {
        clientId: "TU_CLIENT_ID_AQUI", // Reemplaza con tu Client ID
        authority: "https://login.microsoftonline.com/TU_TENANT_ID_AQUI", // Reemplaza con tu Tenant ID
        redirectUri: "https://tu-dominio.com/index.html", // Reemplaza con tu URL
        postLogoutRedirectUri: "https://tu-dominio.com/index.html"
    },
    // ... resto de la configuración
};
```

2. **Actualiza las URLs de redirección** según tu entorno:
   - Desarrollo: `http://localhost:3000/index.html`
   - Producción: `https://tu-dominio.com/index.html`

## 🚀 Instalación y Ejecución

### Opción 1: Servidor local simple

```bash
# Si tienes Python instalado
python -m http.server 3000

# Si tienes Node.js instalado
npx serve . -p 3000

# Si tienes PHP instalado
php -S localhost:3000
```

### Opción 2: Live Server (VS Code)

1. Instala la extensión "Live Server" en VS Code
2. Haz clic derecho en `index.html`
3. Selecciona "Open with Live Server"

### Opción 3: Nginx (Producción)

```nginx
server {
    listen 80;
    server_name tu-dominio.com;
    root /ruta/a/tu/aplicacion;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

## 🔒 Seguridad

### Configuraciones importantes:

1. **HTTPS**: Siempre usa HTTPS en producción
2. **Configuración de caché**: Configura correctamente el almacenamiento de tokens
3. **Validación de tokens**: Los tokens se validan automáticamente por MSAL.js
4. **Auto-logout**: La aplicación incluye auto-logout por inactividad

### Variables de entorno recomendadas:

```javascript
// Para diferentes entornos
const environment = {
    development: {
        clientId: "dev-client-id",
        authority: "https://login.microsoftonline.com/dev-tenant-id"
    },
    production: {
        clientId: "prod-client-id", 
        authority: "https://login.microsoftonline.com/prod-tenant-id"
    }
};
```

## 📱 Características de la Aplicación

### Autenticación
- Login/logout con Azure AD
- Manejo de tokens automático
- Renovación silenciosa de tokens
- Soporte para popup y redirección

### Dashboard
- Vista de métricas en tiempo real
- Tarjetas interactivas con animaciones
- Lista de actividad reciente
- Actualización automática de timestamps

### Perfil de Usuario
- Información personal del usuario
- Foto de perfil desde Microsoft Graph
- Datos de contacto y departamento
- Integración completa con Azure AD

### Configuración
- Cambio de tema (claro/oscuro)
- Configuración de notificaciones
- Preferencias de usuario
- Persistencia en localStorage

## 🐛 Solución de Problemas

### Error: "AADSTS50011: No reply address"
- Verifica que las URLs de redirección estén configuradas correctamente en Azure AD
- Asegúrate de que coincidan exactamente con las URLs de tu aplicación

### Error: "AADSTS65001: User or administrator has not consented"
- Ve a **API permissions** en Azure AD y haz clic en **Grant admin consent**

### Error: "Popup window error"
- Verifica que las ventanas emergentes estén habilitadas en el navegador
- Considera usar loginWithRedirect() en su lugar

### La aplicación no muestra datos del usuario
- Verifica que los permisos de Microsoft Graph estén configurados
- Revisa la consola del navegador para errores de red
- Confirma que el token tenga los scopes necesarios

## 📚 Recursos Adicionales

- [Documentación de MSAL.js](https://docs.microsoft.com/en-us/azure/active-directory/develop/msal-js-initializing-client-applications)
- [Microsoft Graph API](https://docs.microsoft.com/en-us/graph/)
- [Bootstrap 5 Documentation](https://getbootstrap.com/docs/5.3/)
- [Azure Active Directory Documentation](https://docs.microsoft.com/en-us/azure/active-directory/)

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu característica (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 📞 Soporte

Si tienes problemas o preguntas:
1. Revisa la sección de **Solución de Problemas**
2. Consulta la documentación de Microsoft
3. Abre un issue en este repositorio

---

**Nota**: Esta aplicación está lista para producción pero recuerda configurar correctamente todos los valores de Azure AD antes del despliegue.