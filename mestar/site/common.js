const $ = s => document.querySelector(s);
const db = CONFIG.SUPABASE_URL && window.supabase ? supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_KEY) : null;
let lang = "hr";
try { lang = localStorage.getItem("lang") || lang; } catch {}
// Builds DOM nodes with text content only, so user-written text is never run as HTML.
function el(tag, props = {}, ...kids) {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids.filter(k => k !== null && k !== undefined && k !== false));
  return n;
}
async function signIn(email) {
  return db.auth.signInWithOtp({ email, options: { emailRedirectTo: location.href } });
}
async function photoUrl(path) {
  const { data } = await db.storage.from("work-photos").createSignedUrl(path, 3600);
  return data?.signedUrl;
}
