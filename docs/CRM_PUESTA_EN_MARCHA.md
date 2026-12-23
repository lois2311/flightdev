# Activar el CRM

El CRM vive en `/crm`. Usa la misma base donde el sitio guarda los leads. Estos pasos se hacen una sola vez, en el proyecto de Supabase **de flightdev** (no en el de Vendra ni en el de Nexo).

Para abrir el correcto: Vercel, proyecto `flightdev`, pestaña **Storage**, y desde ahí la base de Supabase. En el **Table Editor** debe existir la tabla `leads`.

## 1. Preparar la base

En **SQL Editor**, pega y ejecuta el contenido de estos dos archivos, en este orden:

1. `supabase/migrations/0002_phone_first_leads.sql`
2. `supabase/migrations/0003_crm.sql`

Se pueden repetir sin dañar nada. Ninguno borra datos.

## 2. Cerrar el registro público

En **Authentication**, dentro de **Sign In / Providers**, apaga **Allow new users to sign up**. Nadie debe poder crearse una cuenta por su lado.

## 3. Crear a cada persona del equipo

El orden importa: primero la cuenta y después el permiso. Si se hace al revés, alguien podría registrarse antes con ese correo.

1. En **Authentication**, **Users**, **Add user**: correo y contraseña. Marca **Auto Confirm User**.
2. En **SQL Editor**, con el correo en minúsculas y el nombre con el que saluda a los clientes:

```sql
insert into public.crm_members (email, name) values ('correo@ejemplo.com', 'Nombre');
```

## 4. Probar

1. Entra a `/crm` con esa cuenta.
2. Pide una cotización desde la portada, con tu propio número.
3. Debe aparecer en **Hoy**, en «Esperan respuesta».

## Quitar el acceso a alguien

```sql
update public.crm_members set active = false where email = 'correo@ejemplo.com';
```

Deja de ver datos en ese mismo momento, aunque tenga la sesión abierta.

## Cómo está protegido

- Sin sesión, toda dirección de `/crm` lleva a la página de ingreso (`src/proxy.ts`).
- Cada lectura y cada cambio vuelve a verificar la sesión en el servidor (`src/lib/crm/server.ts`).
- La base rechaza a quien no esté activo en `crm_members`, aunque falle lo anterior (`0003_crm.sql`).
- La sesión va en una cookie que los scripts de la página no pueden leer, y las páginas no se indexan en Google.
- Cada cambio guarda quién lo hizo y cuándo.

Pendiente: segundo factor al ingresar, y separar los permisos de administrador y de ventas.
