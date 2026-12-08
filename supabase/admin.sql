-- =====================================================================
-- Convertir tu cuenta en administrador con el usuario "pardo".
-- 1. Registrate en la tienda (/registro) con tu email y la contraseña que
--    quieras usar para el admin.
-- 2. Cambiá el email de abajo por ese mismo email y corré esto en el SQL Editor.
-- Después entrás en /login escribiendo "pardo" y esa contraseña.
-- =====================================================================

update public.profiles
set role = 'admin', username = 'pardo', name = 'pardo'
where id = (select id from auth.users where email = lower('sebaspardo@admin.com'));
