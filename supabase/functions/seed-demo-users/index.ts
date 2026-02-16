import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const demoUsers = [
  { email: "admin@demo.com", password: "demo123", role: "admin", full_name: "Admin User" },
  { email: "manager@demo.com", password: "demo123", role: "manager", full_name: "Manager User" },
  { email: "employee@demo.com", password: "demo123", role: "employee", full_name: "Employee User" },
  { email: "partner@demo.com", password: "demo123", role: "partner", full_name: "Partner User" },
  { email: "regional@demo.com", password: "demo123", role: "regional-partner", full_name: "Regional Partner", assigned_region: "central" },
  { email: "secretary@demo.com", password: "demo123", role: "admin-secretary", full_name: "Secretary User" },
  { email: "accounting@demo.com", password: "demo123", role: "admin-accounting", full_name: "Accounting User" },
];

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    const results = [];

    for (const user of demoUsers) {
      // Check if user already exists
      const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
      const existingUser = existingUsers?.users?.find((u) => u.email === user.email);

      if (existingUser) {
        // Update role if user exists
        await supabaseAdmin
          .from("user_roles")
          .upsert({ user_id: existingUser.id, role: user.role }, { onConflict: "user_id,role" });

        // Update profile
        await supabaseAdmin
          .from("profiles")
          .update({ 
            full_name: user.full_name,
            assigned_region: user.assigned_region || null 
          })
          .eq("id", existingUser.id);

        results.push({ email: user.email, status: "updated" });
      } else {
        // Create new user
        const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
          email: user.email,
          password: user.password,
          email_confirm: true,
          user_metadata: { full_name: user.full_name },
        });

        if (createError) {
          results.push({ email: user.email, status: "error", error: createError.message });
          continue;
        }

        if (newUser?.user) {
          // Update role (trigger creates default 'employee' role)
          await supabaseAdmin
            .from("user_roles")
            .update({ role: user.role })
            .eq("user_id", newUser.user.id);

          // Update profile with region if applicable
          if (user.assigned_region) {
            await supabaseAdmin
              .from("profiles")
              .update({ assigned_region: user.assigned_region })
              .eq("id", newUser.user.id);
          }

          results.push({ email: user.email, status: "created" });
        }
      }
    }

    return new Response(JSON.stringify({ success: true, results }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
