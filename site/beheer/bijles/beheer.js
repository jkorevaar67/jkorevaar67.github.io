import {beheerClient, rpc} from "./verbinding.js";

const $ = id => document.getElementById(id);
const days = ["", "Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrijdag", "Zaterdag", "Zondag"];
const fields = {name:"Naam",pupil:"Leerling",city:"Woonplaats",phone:"Telefoon",email:"E-mail",
  school:"School",level:"Niveau en leerjaar",book:"Boek",chapter:"Hoofdstuk",problem:"Hulpvraag"};
const zone = "Europe/Amsterdam";
const date = new Intl.DateTimeFormat("nl-NL", {dateStyle:"long", timeZone:zone});
const time = new Intl.DateTimeFormat("nl-NL", {timeStyle:"short", timeZone:zone});
const status = $("manage-status");
const client = window.supabase ? beheerClient() : null;
let working = false;
const drafts = new Map();

function el(tag, content) {
  const node = document.createElement(tag);
  if (content !== undefined) node.textContent = content;
  return node;
}
function button(label, handler) {
  const node = el("button", label);
  node.type = "button";
  node.onclick = handler;
  return node;
}
function renderList(id, items, label, action, data) {
  const itemsToRender = items.map(item => {
    const row = el("li");
    row.append(el("span", label(item)), button("Verwijder", () => run(action, data(item))));
    return row;
  });
  $(id).replaceChildren(...itemsToRender);
}
function range(a) {
  const first = new Date(a.begint);
  return date.format(first) + " van " + time.format(first) + " tot " + time.format(new Date(a.eindigt));
}
function writeAnswer(a, editor, subject, body, help, available) {
  const name = a.gegevens.name;
  const slot = range(a);
  const durationHours = (Date.parse(a.eindigt) - Date.parse(a.begint)) / 3600000;
  const price = "€" + (durationHours * 40);
  editor.hidden = false;
  subject.value = available ? "Wiznova · bevestiging wiskundebijles" : "Wiznova · je aanvraag voor wiskundebijles";
  body.value = available
    ? "Hoi " + name + ",\n\nHet gevraagde moment is beschikbaar. Hierbij bevestig ik je bijles op " + slot + " uur. De kosten zijn " + price + ".\n\nGroetjes,\nJeanet\nWiznova"
    : "Hoi " + name + ",\n\nBedankt voor je aanvraag. Op " + slot + " uur ben ik helaas niet beschikbaar. Je kunt op https://wiznova.nl/site/reserveren/index.html een ander moment kiezen.\n\nGroetjes,\nJeanet\nWiznova";
  help.textContent = available ? "Markeer de aanvraag als bevestigd zodra je je antwoord hebt verstuurd."
    : "Geef het tijdvak na je antwoord vrij. Als je zelf verhinderd bent, blokkeer je het in de agenda bij ‘Eenmalige wijziging’.";
  drafts.set(a.id,{subject:subject.value,body:body.value,help:help.textContent});
  body.focus();
}
function showRequest(a) {
  const card = el("article");
  card.className = "request";
  card.append(el("h3", (a.gegevens.pupil || a.gegevens.name) + " · " + (a.status === "bevestigd" ? "Bevestigd" : "In aanvraag")),
    el("p",range(a)));
  const detail = el("details");
  detail.append(el("summary","Gegevens bekijken"));
  const dl = el("dl");
  for (const [key,label] of Object.entries(fields)) {
    if (a.gegevens[key]) dl.append(el("dt",label),el("dd",a.gegevens[key]));
  }
  detail.append(dl);
  card.append(detail);
  const actions = el("div");
  actions.className = "row";
  const editor = el("div");
  editor.className = "answers";
  editor.hidden = true;
  const subject = el("input"), body = el("textarea"), help = el("p");
  subject.type = "text";
  const subjectLabel = el("label","Onderwerp"), bodyLabel = el("label","Antwoord");
  subjectLabel.append(subject); bodyLabel.append(body);
  const draft = drafts.get(a.id);
  if (draft) {
    editor.hidden = false;
    subject.value = draft.subject;
    body.value = draft.body;
    help.textContent = draft.help;
  }
  for (const input of [subject,body]) {
    input.oninput = () => drafts.set(a.id,{subject:subject.value,body:body.value,help:help.textContent});
  }
  const available = button("Beschikbaar", () => writeAnswer(a,editor,subject,body,help,true));
  const notAvailable = button("Niet beschikbaar", () => writeAnswer(a,editor,subject,body,help,false));
  available.className = "available";
  notAvailable.className = "not-available";
  actions.append(available,notAvailable);
  const mail = el("a","Open in mailprogramma");
  mail.className = "mail";
  mail.href = "mailto:" + encodeURIComponent(a.gegevens.email);
  mail.onclick = () => {
    mail.href = "mailto:" + encodeURIComponent(a.gegevens.email)
      + "?subject=" + encodeURIComponent(subject.value) + "&body=" + encodeURIComponent(body.value);
  };
  editor.append(subjectLabel,bodyLabel,help,mail);
  if (a.status === "aangevraagd") {
    editor.append(button("Markeer als bevestigd", () => run("bevestigen",{id:a.id})));
  }
  actions.append(button("Geef tijdvak vrij", () => {
    if (confirm("Dit tijdvak vrijgeven voor een volgende aanvraag?")) run("vrijgeven",{id:a.id});
  }));
  card.append(actions,editor);
  return card;
}
function render(data) {
  const clock = value => value.slice(0,5);
  renderList("week-list",data.weekuren,w => days[w.dag] + " " + clock(w.van) + "–" + clock(w.tot),
    "week-verwijderen",w => w);
  renderList("extra-list",data.uitzonderingen,u => u.datum.split("-").reverse().join("-") + " " +
    clock(u.van) + "–" + clock(u.tot) + " · " + (u.soort === "extra" ? "Beschikbaar" : "Niet beschikbaar"),
    "uitzondering-verwijderen",u => ({id:u.id}));
  const confirmed = data.aanvragen.filter(a => a.status === "bevestigd");
  const pending = data.aanvragen.filter(a => a.status === "aangevraagd");
  for (const [id, items, empty] of [
    ["confirmed", confirmed, "Geen komende bevestigde bijlessen."],
    ["requests", pending, "Geen open aanvragen."]
  ]) {
    $(id).replaceChildren(...(items.length ? items.map(showRequest) : [el("p", empty)]));
  }
  $("controls").hidden = false;
}
async function run(action, data = {}) {
  if (working) return;
  working = true;
  status.textContent = action === "lezen" ? "Gegevens ophalen…" : "Wijziging opslaan…";
  try {
    if (!client) throw new Error("De beheerlogin kon niet laden. Vernieuw deze pagina.");
    const {data:{session},error} = await client.auth.getSession();
    if (error || !session) throw new Error("Log eerst in via Beheer en open daarna deze pagina opnieuw.");
    render(await rpc("wiznova_bijles_beheer",{p_actie:action,p_data:data},session.access_token));
    status.textContent = action === "lezen" ? "" : "Opgeslagen.";
  } catch (error) {
    status.textContent = error.code === "PGRST202"
      ? "Voer eerst het bijgeleverde SQL-bestand uit in Supabase." : error.message;
  } finally {
    working = false;
  }
}
for (const [id,action] of [["week-form","week-toevoegen"],["extra-form","uitzondering-toevoegen"]]) {
  $(id).onsubmit = event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    if (data.dag) data.dag = Number(data.dag);
    run(action,data);
  };
}
$("whole-day").onclick = () => {
  const fields = $("extra-form").elements;
  fields.soort.value = "bezet";
  fields.van.value = "00:00";
  fields.tot.value = "23:59";
};
$("reload").onclick = () => run("lezen");
run("lezen");
