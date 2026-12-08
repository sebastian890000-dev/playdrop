// El rol de administrador vive en la tabla profiles de Supabase y lo verifica
// la base en cada operación del panel (ver is_admin() en supabase/schema.sql).
// Esto solo decide qué se muestra en pantalla.
export const isAdmin = (user) => user?.role === "admin";
