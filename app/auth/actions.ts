"use server"

import { createClient } from "@supabase/supabase-js"

// Create admin client with service role key to bypass RLS and email confirmation
const supabaseAdmin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

export async function signUpWithAutoConfirm(email: string, password: string, fullName: string) {
  try {
    // Create user with admin client - this bypasses email confirmation
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirm email
      user_metadata: {
        full_name: fullName,
      },
    })

    if (authError) {
      return { error: authError.message }
    }

    // Create customer profile
    if (authData.user) {
      const { error: profileError } = await supabaseAdmin.from("customers").insert({
        id: authData.user.id,
        email: authData.user.email,
        full_name: fullName,
      })

      if (profileError) {
        console.error("Profile creation error:", profileError)
        // Don't fail signup if profile creation fails
      }
    }

    return { success: true }
  } catch (error) {
    console.error("Signup error:", error)
    return { error: "An unexpected error occurred" }
  }
}

export async function loginWithAutoConfirm(email: string, password: string) {
  try {
    // First, try to get the user by email to check if they exist
    const { data: users, error: getUserError } = await supabaseAdmin.auth.admin.listUsers()

    if (getUserError) {
      return { error: "Login failed. Please try again." }
    }

    const user = users.users.find((u) => u.email === email)

    if (!user) {
      return { error: "Invalid email or password" }
    }

    // If user exists but email is not confirmed, confirm it
    if (!user.email_confirmed_at) {
      console.log("[v0] Auto-confirming email for user:", email)
      const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(user.id, {
        email_confirm: true,
      })

      if (updateError) {
        console.error("[v0] Failed to confirm email:", updateError)
        return { error: "Failed to confirm email. Please contact support." }
      }
    }

    // Return success - the client will handle the actual sign in
    return { success: true }
  } catch (error) {
    console.error("Login error:", error)
    return { error: "An unexpected error occurred" }
  }
}

export async function logout() {
  try {
    const supabaseAdmin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })

    return { success: true }
  } catch (error) {
    console.error("Logout error:", error)
    return { error: "An unexpected error occurred" }
  }
}
