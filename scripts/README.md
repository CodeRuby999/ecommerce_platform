# Scripts de Administración

## make-admin.js

Script para marcar un usuario como administrador en el sistema.

### Requisitos

1. Tener configuradas las variables de entorno en `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`: URL de tu proyecto Supabase
   - `SUPABASE_SERVICE_ROLE_KEY`: Clave de servicio de Supabase (recomendado para permisos completos)
     - Alternativamente puedes usar `NEXT_PUBLIC_SUPABASE_ANON_KEY`, pero puede tener limitaciones

2. El usuario debe estar registrado en Supabase Auth antes de ejecutar el script.

### Uso

```bash
node scripts/make-admin.js <email>
```

### Ejemplo

```bash
node scripts/make-admin.js admin@ejemplo.com
```

### ¿Qué hace el script?

1. Busca el usuario por email en Supabase Auth
2. Actualiza el `user_metadata` del usuario para añadir `isAdmin: true`
3. Intenta actualizar la tabla `profiles` (si existe) para marcar `is_admin: true`
4. Muestra un mensaje de confirmación

### Notas importantes

- El usuario debe **cerrar sesión y volver a iniciar sesión** para que los cambios surtan efecto
- El script requiere permisos de administrador en Supabase (por eso se recomienda usar `SUPABASE_SERVICE_ROLE_KEY`)
- Si la tabla `profiles` no existe, el script seguirá funcionando usando solo `user_metadata`

### Obtener SUPABASE_SERVICE_ROLE_KEY

1. Ve a tu proyecto en [Supabase Dashboard](https://app.supabase.com)
2. Ve a Settings > API
3. Copia el valor de "service_role" key (¡mantén esta clave segura!)
4. Añádela a tu archivo `.env.local` como `SUPABASE_SERVICE_ROLE_KEY`

