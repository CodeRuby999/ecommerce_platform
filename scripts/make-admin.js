/**
 * Script para marcar un usuario como administrador
 * 
 * Uso:
 *   node scripts/make-admin.js <email>
 * 
 * Este script actualiza el user_metadata del usuario en Supabase Auth
 * para marcarlo como administrador.
 */

require("dotenv").config({ path: ".env.local" });
const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error("❌ Variables de entorno no configuradas");
  console.error("Necesitas configurar:");
  console.error("  - NEXT_PUBLIC_SUPABASE_URL");
  console.error("  - SUPABASE_SERVICE_ROLE_KEY");
  console.error("\n💡 Nota: Este script usa supabase.auth.admin.* y NO funciona con NEXT_PUBLIC_SUPABASE_ANON_KEY.");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function makeAdmin(email) {
  if (!email) {
    console.error("❌ Por favor proporciona un email");
    console.error("Uso: node scripts/make-admin.js <email>");
    process.exit(1);
  }

  try {
    console.log(`🔍 Buscando usuario con email: ${email}...`);

    // Buscar el usuario por email
    const { data: users, error: listError } = await supabase.auth.admin.listUsers();

    if (listError) {
      console.error("❌ Error al listar usuarios:", listError.message);
      if (
        (listError.status === 401 || listError.status === 403) &&
        (String(listError.message || "").toLowerCase().includes("not allowed") ||
          String(listError.message || "").toLowerCase().includes("permission") ||
          String(listError.message || "").toLowerCase().includes("unauthorized"))
      ) {
        console.error("\n💡 Revisa que SUPABASE_SERVICE_ROLE_KEY esté configurada en .env.local.");
        console.error("   (No uses la anon key para este script)");
      }
      process.exit(1);
    }

    const user = users.users.find((u) => u.email === email);

    if (!user) {
      console.error(`❌ No se encontró un usuario con el email: ${email}`);
      console.error("💡 Asegúrate de que el usuario esté registrado en Supabase Auth");
      process.exit(1);
    }

    console.log(`✅ Usuario encontrado: ${user.email} (ID: ${user.id})`);

    // Actualizar user_metadata para marcar como administrador
    const { data, error } = await supabase.auth.admin.updateUserById(user.id, {
      user_metadata: {
        ...user.user_metadata,
        isAdmin: true,
      },
    });

    if (error) {
      console.error("❌ Error al actualizar usuario:", error.message);
      process.exit(1);
    }

    console.log("✅ Usuario marcado como administrador exitosamente!");
    console.log(`📧 Email: ${data.user.email}`);
    console.log(`🆔 ID: ${data.user.id}`);
    console.log(`👑 isAdmin: ${data.user.user_metadata?.isAdmin}`);

    // También intentar actualizar en la tabla profiles si existe
    try {
      const { error: profileError } = await supabase
        .from("profiles")
        .upsert(
          {
            id: user.id,
            is_admin: true,
            email: user.email,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "id" }
        );

      if (profileError && profileError.code !== "42P01") {
        // 42P01 = table does not exist, lo cual está bien
        console.warn("⚠️  No se pudo actualizar la tabla profiles:", profileError.message);
        console.warn("   Esto es opcional si no tienes una tabla profiles");
      } else {
        console.log("✅ Perfil actualizado en la tabla profiles");
      }
    } catch (profileErr) {
      console.warn("⚠️  No se pudo actualizar la tabla profiles (puede que no exista)");
    }

    console.log("\n🎉 ¡Listo! El usuario ahora puede acceder al panel de administración.");
    console.log("💡 El usuario debe cerrar sesión y volver a iniciar sesión para que los cambios surtan efecto.");
  } catch (error) {
    console.error("❌ Error inesperado:", error.message);
    process.exit(1);
  }
}

// Obtener el email de los argumentos de la línea de comandos
const email = process.argv[2];

makeAdmin(email);

