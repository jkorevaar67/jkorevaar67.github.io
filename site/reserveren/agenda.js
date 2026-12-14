import { rpc } from "../beheer/bijles/verbinding.js";
const $ = id => document.getElementById(id);
const durationOptions = [...document.querySelectorAll('input[name="duration"]')];
let duration;
const zone = "Europe/Amsterdam";
const localDate = new Intl.DateTimeFormat("sv-SE", { timeZone: zone, dateStyle:"short" });
const heading = new Intl.DateTimeFormat("nl-NL", { timeZone: zone, weekday:"long", day:"numeric", month:"long" });
const shortDate = new Intl.DateTimeFormat("nl-NL", { timeZone: "UTC", day:"numeric", month:"short" });
const clock = new Intl.DateTimeFormat("nl-NL", { timeZone:zone, hour:"2-digit", minute:"2-digit" });
const dayMs = 86400000;
const notificationEndpoint = "https://formspree.io/f/xeaazyeo";

async function notifyOwner(id, slot, minutes, replyEmail) {
  const notification = new FormData();
  notification.set("email", replyEmail);
  notification.set("_subject", "Wiznova · Nieuwe bijlesaanvraag");
  notification.set("Aanvraagnummer", id);
  notification.set("Datum", heading.format(new Date(slot.starts)));
  notification.set("Tijd", range(slot));
  notification.set("Lesduur", minutes + " minuten");
  notification.set("Aanvraag bekijken", "https://wiznova.nl/site/beheer/bijles/");
  const response = await fetch(notificationEndpoint, {
    method: "POST",
    body: notification,
    headers: {Accept: "application/json"},
    signal: AbortSignal.timeout(10000)
  });
  if (!response.ok) throw Error("E-mailmelding niet bevestigd");
}

async function showNotification(id, slot, minutes, replyEmail) {
  const message = $("mail-status");
  const retry = $("mail-retry");
  message.textContent = "E-mailmelding versturen…";
  retry.hidden = true;
  retry.disabled = true;
  try {
    await notifyOwner(id, slot, minutes, replyEmail);
    message.textContent = "";
  } catch {
    message.textContent = "Je aanvraag is opgeslagen. De e-mailmelding is nog niet bevestigd.";
    retry.onclick = () => showNotification(id, slot, minutes, replyEmail);
    retry.hidden = false;
  } finally {
    retry.disabled = false;
  }
}
const today = Date.parse(localDate.format(new Date()));
let week = 0;
let selected;
let requestId;
let submitting = false;
let generation = 0;
const availability = new Map();
const availabilityTtl = 30_000;

async function getAvailability(minutes, fresh) {
  const cached = availability.get(minutes);
  if (!fresh && cached && Date.now() - cached.received < availabilityTtl) return cached.slots;
  const slots = await rpc("wiznova_bijles_tijden", {p_minuten: minutes});
  if (!Array.isArray(slots)) throw Error("Onverwachte reactie van de agenda");
  return slots;
}

function updateMathTrack() {
  const upperYear = Number($("school-year").value) > 3;
  const track = $("math-track");
  $("math-track-field").hidden = !upperYear;
  track.disabled = !upperYear;
  track.required = upperYear;
  if (!upperYear) track.value = "";
}

$("school-year").addEventListener("change", updateMathTrack);
updateMathTrack();

function range(slot) {
  return clock.format(new Date(slot.starts)) + "–" + clock.format(new Date(slot.ends));
}

function resetSelection() {
  selected = undefined;
  requestId = undefined;
  $("form").hidden = true;
  $("form").elements.agree.checked = false;
}

function render(slots) {
  const start = today + week * 7 * dayMs;
  const end = start + 7 * dayMs;
  const groups = new Map();
  for (const slot of slots) {
    const key = localDate.format(new Date(slot.starts));
    const day = Date.parse(key);
    if (day < start || day >= end) continue;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(slot);
  }
  $("status").textContent = groups.size ? "" : "Geen tijdvakken in deze week.";
  for (const day of groups.values()) {
    const section = document.createElement("section");
    section.className = "day";
    const title = document.createElement("h3");
    title.textContent = heading.format(new Date(day[0].starts));
    const list = document.createElement("div");
    list.className = "slots";
    for (const slot of day) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "slot";
      button.disabled = slot.busy || Date.parse(slot.starts) - Date.now() < 36 * 3600000;
      button.setAttribute("aria-pressed","false");
      button.textContent = range(slot) + (button.disabled ? " · Niet beschikbaar" : " · Beschikbaar");
      button.addEventListener("click", () => {
        if (submitting) return;
        document.querySelector('.slot[aria-pressed="true"]')?.setAttribute("aria-pressed","false");
        button.setAttribute("aria-pressed","true");
        selected = slot;
        requestId = crypto.randomUUID();
        $("form").elements.agree.checked = false;
        $("selection").textContent = heading.format(new Date(slot.starts)) + ", " + range(slot);
        $("result").hidden = true;
        $("form").hidden = false;
        $("form").elements.name.focus();
      });
      list.append(button);
    }
    section.append(title, list);
    $("days").append(section);
  }
}

async function load({fresh = false} = {}) {
  const current = ++generation;
  const minutes = duration;
  resetSelection();
  $("days").replaceChildren();
  const first = today + week * 7 * dayMs;
  $("week").textContent = shortDate.format(first) + " t/m " + shortDate.format(first + 6 * dayMs);
  $("prev").disabled = week === 0;
  $("next").disabled = week === 3;
  $("status").textContent = "Beschikbaarheid ophalen…";
  try {
    const cached = availability.get(minutes);
    const useCache = !fresh && cached && Date.now() - cached.received < availabilityTtl;
    const slots = await getAvailability(minutes, fresh);
    if (current !== generation) return;
    if (!useCache) availability.set(minutes, {slots, received: Date.now()});
    render(slots);
  } catch {
    if (current === generation) $("status").textContent = "De agenda is tijdelijk onbereikbaar. Probeer Vernieuwen of gebruik het informatieformulier.";
  }
}

$("prev").onclick = () => { if (!submitting && week > 0) { week--; load(); } };
$("next").onclick = () => { if (!submitting && week < 3) { week++; load(); } };
$("refresh").onclick = () => { if (!submitting) load({fresh: true}); };
for (const option of durationOptions) {
  option.onchange = () => {
    duration = Number(option.value);
    week = 0;
    $("agenda").hidden = false;
    $("result").hidden = true;
    $("mail-notification").hidden = true;
    load();
  };
}

$("form").addEventListener("submit", async event => {
  event.preventDefault();
  if (submitting || !selected) return;
  submitting = true;
  $("submit").disabled = true;
  for (const option of durationOptions) option.disabled = true;
  const {year, track, ...payload} = Object.fromEntries(new FormData($("form")));
  payload.level = year + " " + payload.level.trim() + (track ? " · " + track : "");
  const result = $("result");
  $("mail-notification").hidden = true;
  result.hidden = false;
  result.textContent = "Aanvraag opslaan…";
  try {
    const id = await rpc("wiznova_bijles_aanvragen", {
      p_id: requestId,
      p_start: selected.starts,
      p_minuten: duration,
      p_gegevens: payload,
      p_akkoord: payload.agree === "on"
    });
    result.textContent = "Je aanvraag is ontvangen. Het tijdvak wordt tijdelijk vastgehouden. Het tarief bedraagt €40 per uur. Je ontvangt apart bericht over de beschikbaarheid.";
    const slot = selected;
    const minutes = duration;
    $("form").reset();
    updateMathTrack();
    $("mail-notification").hidden = false;
    availability.clear();
    await Promise.all([load({fresh: true}), showNotification(id, slot, minutes, payload.email.trim())]);
    result.focus();
  } catch (error) {
    if (["P0001", "23P01", "23505"].includes(error.code)) {
      result.textContent = "Dit tijdvak is niet meer beschikbaar. Kies een ander moment.";
      availability.clear();
      await load({fresh: true});
    } else {
      result.textContent = error.code === "22023" ? error.message
        : "Opslaan is niet bevestigd. Probeer hetzelfde formulier opnieuw.";
    }
    result.focus();
  } finally {
    submitting = false;
    $("submit").disabled = false;
    for (const option of durationOptions) option.disabled = false;
  }
});
