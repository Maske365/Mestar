const T = {
 hr: { title:"Pronađite pravog majstora", sub:"Pretražite po zanatu, županiji i gradu te kontaktirajte majstora izravno.",
  search:"Što trebate? npr. klima Split", allCat:"Svi zanati", allCounty:"Sve županije", allCity:"Svi gradovi",
  byRating:"Najbolje ocijenjeni", byName:"Po nazivu", found:"Pronađeno majstora: ", none:"Nema rezultata. Pokušajte s manje filtara.",
  noRating:"Još nema ocjena", reviews:"Ocjene i recenzije", source:"Izvor kontakta", checked:"preuzeto",
  demo:"Pregledna verzija: baza još nije spojena pa se ocjene ne mogu slati.",
  howTitle:"Kako provjeravamo recenzije", how:"Recenzent potvrđuje svoju e-mail adresu i prilaže fotografiju izvedenih radova. Svaku recenziju pregleda urednik prije objave. To ne jamči da je svaka tvrdnja točna.",
  privacy:"Privatnost i uklanjanje podataka", leave:"Ostavite ocjenu", email:"Vaša e-mail adresa", sendLink:"Pošalji poveznicu za potvrdu",
  sent:"Provjerite e-mail i kliknite poveznicu.", name:"Ime koje će biti prikazano", rating:"Ocjena", comment:"Opišite posao (najmanje 10 znakova)",
  photo:"Fotografija izvedenih radova (obavezno)", consent:"Potvrđujem da sam bio/la kupac, da je fotografija moja i da na njoj nema osoba ni osobnih podataka.",
  submit:"Pošalji recenziju", sending:"Šaljem…", thanks:"Hvala! Recenzija će biti objavljena nakon pregleda.",
  dup:"Već ste ocijenili ovog majstora.", fail:"Slanje nije uspjelo: ", noReviews:"Još nema objavljenih recenzija.", bad:"Ova se fotografija ne može pročitati. Odaberite JPG, PNG ili WEBP." },
 en: { title:"Find the right tradesperson", sub:"Search by trade, county and town, then contact them directly.",
  search:"What do you need? e.g. plumber Osijek", allCat:"All trades", allCounty:"All counties", allCity:"All towns",
  byRating:"Top rated", byName:"By name", found:"Specialists found: ", none:"No results. Try fewer filters.",
  noRating:"No ratings yet", reviews:"Ratings and reviews", source:"Contact source", checked:"collected",
  demo:"Preview mode: the database is not connected yet, so reviews cannot be sent.",
  howTitle:"How we check reviews", how:"Reviewers confirm their email address and attach a photo of the work. A moderator checks every review before it is published. This does not guarantee that every statement is accurate.",
  privacy:"Privacy and data removal", leave:"Leave a rating", email:"Your email address", sendLink:"Send confirmation link",
  sent:"Check your email and click the link.", name:"Name to display", rating:"Rating", comment:"Describe the job (at least 10 characters)",
  photo:"Photo of the work done (required)", consent:"I confirm I was the customer, the photo is mine and it shows no people or personal data.",
  submit:"Send review", sending:"Sending…", thanks:"Thank you! Your review will appear after it is checked.",
  dup:"You have already reviewed this specialist.", fail:"Sending failed: ", noReviews:"No published reviews yet.", bad:"This photo can't be read. Choose a JPG, PNG or WEBP." }
};
let cats = [], people = [], ratings = {};
const t = k => T[lang][k];
const catName = s => cats.find(c => c.slug === s)?.["name_" + lang] || s;
// Ignores case and Croatian accents: "elektricar" finds "Električar".
const norm = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");

function options(sel, first, items) {
  const keep = sel.value;
  sel.replaceChildren(new Option(first, ""), ...items.map(([v, label]) => new Option(label, v)));
  sel.value = items.some(([v]) => v === keep) ? keep : "";
}
function fill() {
  options($("#cat"), t("allCat"), cats.map(c => [c.slug, `${c["name_" + lang]} (${people.filter(p => p.trades.includes(c.slug)).length})`]));
  const uniq = a => [...new Set(a)].sort((x, y) => x.localeCompare(y, "hr")).map(v => [v, v]);
  options($("#county"), t("allCounty"), uniq(people.map(p => p.county)));
  options($("#city"), t("allCity"), uniq(people.filter(p => !$("#county").value || p.county === $("#county").value).map(p => p.city)));
  const s = $("#sort").value || "rating";
  $("#sort").replaceChildren(new Option(t("byRating"), "rating"), new Option(t("byName"), "name")); $("#sort").value = s;
}
function stars(id) {
  const r = ratings[id];
  return el("span", { className: r ? "rating" : "rating none" }, r ? `★ ${Number(r.average).toFixed(1)} (${r.total})` : "☆ " + t("noRating"));
}
function render() {
  const words = norm($("#q").value).split(/\s+/).filter(Boolean);
  const list = people.filter(p => {
    const text = norm([p.name, p.city, p.county, ...p.trades.flatMap(s => { const c = cats.find(c => c.slug === s); return [c?.name_hr, c?.name_en]; })].join(" "));
    return words.every(w => text.includes(w))
      && (!$("#cat").value || p.trades.includes($("#cat").value))
      && (!$("#county").value || p.county === $("#county").value)
      && (!$("#city").value || p.city === $("#city").value);
  });
  const score = p => ratings[p.id] ? Number(ratings[p.id].average) * 1000 + Number(ratings[p.id].total) : 0;
  list.sort((a, b) => ($("#sort").value === "rating" && score(b) - score(a)) || a.name.localeCompare(b.name, "hr"));
  $("#count").textContent = list.length ? t("found") + list.length : t("none");
  $("#list").replaceChildren(...list.map(p => el("article", {},
    el("div", { className: "top" }, el("h3", {}, p.name), stars(p.id)),
    el("p", { className: "tags" }, ...p.trades.map(s => el("span", {}, catName(s)))),
    el("p", {}, `${p.city} · ${p.county}`),
    p.phone && el("p", {}, el("a", { className: "phone", href: "tel:" + p.phone.replace(/[^+\d]/g, "") }, p.phone)),
    p.email && el("p", {}, el("a", { href: "mailto:" + p.email }, p.email)),
    el("p", { className: "src" }, el("a", { href: p.source_url, target: "_blank", rel: "noopener nofollow" }, t("source")), ` · ${t("checked")} ${p.checked_on}`),
    el("button", { type: "button", onclick: () => openReviews(p) }, t("reviews")))));
}
function language() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-t]").forEach(n => n.textContent = t(n.dataset.t));
  $("#q").placeholder = t("search"); $("#q").setAttribute("aria-label", t("search"));
  $("#lang").textContent = lang === "hr" ? "English" : "Hrvatski";
  fill(); render();
}

async function openReviews(p) {
  const box = $("#dlgBody"), reviews = el("div"), form = el("div");
  box.replaceChildren(el("h2", {}, p.name), reviews, el("h3", {}, t("leave")), form);
  $("#dlg").showModal();
  if (!db) { form.append(el("p", {}, t("demo"))); reviews.append(el("p", {}, t("noReviews"))); return; }
  const { data } = await db.from("reviews").select("reviewer_name,rating,comment,photo_path,created_at")
    .eq("specialist_id", p.id).eq("status", "approved").order("created_at", { ascending: false });
  if (!data?.length) reviews.append(el("p", {}, t("noReviews")));
  for (const r of data || []) {
    const img = el("img", { alt: t("photo") });
    photoUrl(r.photo_path).then(u => u && (img.src = u));
    reviews.append(el("div", { className: "review" },
      el("strong", {}, `${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)} ${r.reviewer_name}`),
      el("small", {}, " " + new Date(r.created_at).toLocaleDateString(lang)), el("p", {}, r.comment), img));
  }
  const { data: { session } } = await db.auth.getSession();
  form.append(session ? reviewForm(p, session.user) : emailForm(p));
}
function emailForm(p) {
  const input = el("input", { type: "email", required: true, placeholder: t("email") }), msg = el("p");
  return el("form", { onsubmit: async e => {
    e.preventDefault();
    history.replaceState(null, "", "?s=" + p.id);   // come back to this specialist after confirming
    const { error } = await signIn(input.value);
    msg.textContent = error ? t("fail") + error.message : t("sent");
  } }, input, el("button", {}, t("sendLink")), msg);
}
// Redraws the photo on a canvas: shrinks it and drops hidden metadata such as GPS location.
async function cleanPhoto(file) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = el("canvas", { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise(ok => c.toBlob(ok, "image/jpeg", 0.85));
}
function reviewForm(p, user) {
  const name = el("input", { required: true, minLength: 2, maxLength: 40, placeholder: t("name") });
  const rating = el("select", { required: true }, new Option(t("rating"), ""), ...[5,4,3,2,1].map(n => new Option("★".repeat(n), n)));
  const comment = el("textarea", { required: true, minLength: 10, maxLength: 1500, rows: 4, placeholder: t("comment") });
  const photo = el("input", { type: "file", required: true, accept: "image/jpeg,image/png,image/webp" });
  const ok = el("input", { type: "checkbox", required: true }), msg = el("p"), btn = el("button", {}, t("submit"));
  return el("form", { onsubmit: async e => {
    e.preventDefault(); btn.disabled = true; msg.textContent = t("sending");
    try {
      let blob;
      try { blob = await cleanPhoto(photo.files[0]); } catch { msg.textContent = t("bad"); btn.disabled = false; return; }
      const path = `${user.id}/${crypto.randomUUID()}.jpg`;
      const up = await db.storage.from("work-photos").upload(path, blob, { contentType: "image/jpeg" });
      if (up.error) throw up.error;
      const ins = await db.from("reviews").insert({ specialist_id: p.id, reviewer_name: name.value.trim(), rating: Number(rating.value), comment: comment.value.trim(), photo_path: path });
      if (ins.error) throw ins.error;
      e.target.replaceChildren(el("p", {}, t("thanks")));
    } catch (err) {
      msg.textContent = err.code === "23505" ? t("dup") : t("fail") + err.message; btn.disabled = false;
    }
  } }, name, rating, comment, el("label", {}, t("photo"), photo), el("label", { className: "check" }, ok, t("consent")), btn, msg);
}

async function start() {
  if (db) {
    const [c, s, r] = await Promise.all([db.from("categories").select("*").order("sort"),
      db.from("specialists").select("*").eq("visible", true).limit(1000), db.from("specialist_ratings").select("*")]);
    if (c.error || s.error) { $("#count").textContent = (c.error || s.error).message; return; }
    cats = c.data; people = s.data; ratings = Object.fromEntries((r.data || []).map(x => [x.specialist_id, x]));
  } else { ({ categories: cats, specialists: people } = DEMO); $("#demo").hidden = false; }
  ["q","cat","city","sort"].forEach(id => $("#" + id).addEventListener("input", render));
  $("#county").addEventListener("input", () => { fill(); render(); });
  $("#lang").onclick = () => { lang = lang === "hr" ? "en" : "hr"; try { localStorage.setItem("lang", lang); } catch {} language(); };
  $("#dlg .x").onclick = () => $("#dlg").close();
  language();
  const back = people.find(p => p.id == new URLSearchParams(location.search).get("s"));
  if (back) openReviews(back);
}
start();
