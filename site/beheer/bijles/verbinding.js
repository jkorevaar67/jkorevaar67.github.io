const project = "https://wgocbnhtmzxalvwlpvyo.supabase.co";
const key = "sb_publishable_0yRUp4LVsYdBcdmwLYfqxg_soc0fpQB";

export function beheerClient() {
  return window.supabase.createClient(project, key, {
    auth: {
      storageKey: "wiznova-admin-auth-v1", storage: window.sessionStorage,
      flowType: "pkce", persistSession: true, detectSessionInUrl: false
    }
  });
}

export async function rpc(name, args, token) {
  const headers = {"apikey": key, "Content-Type": "application/json"};
  if (token) headers.Authorization = "Bearer " + token;
  const response = await fetch(project + "/rest/v1/rpc/" + name, {
    method: "POST", headers, body: JSON.stringify(args),
    cache: "no-store", signal: AbortSignal.timeout(15000)
  });
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.message || "De gegevens konden niet worden geladen.");
    error.code = data.code;
    throw error;
  }
  return data;
}
