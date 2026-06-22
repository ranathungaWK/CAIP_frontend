import { supabase } from "../../lib/supabase";

export const syncUserToBackend = async (userId: string, userEmail: string, userFullName: string) => {
  try {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch("http://localhost:8000/api/auth/sync-user/", {
      method: "POST",
      headers,
      body: JSON.stringify({
        supabase_user_id: userId,
        email: userEmail,
        full_name: userFullName,
      }),
    });
    
    if (!response.ok) {
      console.error("Failed to sync user with backend", await response.text());
    }
  } catch (err) {
    console.error("Error syncing user:", err);
  }
};
