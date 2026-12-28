/**
 * Code Constellation website: the Google numbers.
 * Every morning at about 10:00 it reads Google Search Console: clicks, how often we were shown, our place,
 * the top searches, and which pages are in Google. It sends them to the form script, which writes them
 * into the Sheet "Code Constellation website". It cannot open any file and it cannot send email.
 * It uses the Google Cloud project "Code Constellation", where the Search Console API is switched on.
 */
const FORM = "@@FORM@@";
const KEY = "@@KEY@@";
const SITE = "https://codeconstellation.in";
const PROPERTY = "sc-domain:codeconstellation.in";
const ZONE = "Asia/Kolkata";

function daily() {
  const send = { days: [], notes: [] };
  const attempt = (what, job) => {
    try {
      send.notes.push([what, "OK", job()]);
    } catch (err) {
      send.notes.push([what, "Problem", String(err.message || err)]);
    }
  };
  attempt("Google reach", () => {
    send.days = reach();
    return send.days.length ? "Numbers up to " + nice(send.days[send.days.length - 1][0]) : "Google has no numbers for the last 30 days";
  });
  attempt("Pages in Google", pagesInGoogle);
  const r = UrlFetchApp.fetch(FORM, { method: "post", payload: { key: KEY, numbers: JSON.stringify(send) }, muteHttpExceptions: true });
  if (r.getResponseCode() !== 200 || !JSON.parse(r.getContentText()).ok) throw new Error("The Sheet did not take the numbers");
}

/* Google is two to three days late and corrects the newest days, so the last 30 days are sent again. */
function reach() {
  const range = { startDate: day(-31), endDate: day(-1) };
  const days = ask(Object.assign({ dimensions: ["date"], rowLimit: 100 }, range));
  const words = ask(Object.assign({ dimensions: ["date", "query"], rowLimit: 5000 }, range));
  return days
    .map((r) => {
      const date = r.keys[0];
      const top = words.filter((w) => w.keys[0] === date).sort((a, b) => b.impressions - a.impressions).slice(0, 5).map((w) => w.keys[1] + " (" + w.impressions + ")").join(", ");
      return [date, r.clicks, r.impressions, r.impressions ? Math.round(r.position * 10) / 10 : "", top];
    })
    .sort((a, b) => (a[0] < b[0] ? -1 : 1));
}

function pagesInGoogle() {
  const map = UrlFetchApp.fetch(SITE + "/sitemap.xml").getContentText();
  const pages = (map.match(/<loc>[^<]+<\/loc>/g) || []).map((l) => l.replace(/<\/?loc>/g, ""));
  let inside = 0;
  let home = "not yet";
  const missing = [];
  // Ten pages at a time: one by one it takes minutes.
  for (let i = 0; i < pages.length; i += 10) {
    const some = pages.slice(i, i + 10);
    UrlFetchApp.fetchAll(some.map((url) => request("https://searchconsole.googleapis.com/v1/urlInspection/index:inspect", { inspectionUrl: url, siteUrl: PROPERTY }))).forEach((answer, n) => {
      const url = some[n];
      const s = read(answer).inspectionResult.indexStatusResult;
      if (s.verdict === "PASS") inside++;
      else missing.push(url.replace(SITE, "") || "/");
      if (url === SITE + "/" && s.lastCrawlTime) home = nice(Utilities.formatDate(new Date(s.lastCrawlTime), ZONE, "yyyy-MM-dd"));
    });
  }
  const more = missing.length > 5 ? " and " + (missing.length - 5) + " more" : "";
  return inside + " of " + pages.length + " pages. Google last read Home: " + home + "." + (missing.length ? " Not in yet: " + missing.slice(0, 5).join(", ") + more : "");
}

/* ---------- Helpers ---------- */
function ask(body) {
  return google("https://www.googleapis.com/webmasters/v3/sites/" + encodeURIComponent(PROPERTY) + "/searchAnalytics/query", body).rows || [];
}
function google(url, body) {
  return read(UrlFetchApp.fetchAll([request(url, body)])[0]);
}
function request(url, body) {
  return { url: url, method: "post", contentType: "application/json", payload: JSON.stringify(body), headers: { Authorization: "Bearer " + ScriptApp.getOAuthToken() }, muteHttpExceptions: true };
}
function read(answer) {
  if (answer.getResponseCode() !== 200) throw new Error("Google answered " + answer.getResponseCode() + ": " + answer.getContentText().slice(0, 200));
  return JSON.parse(answer.getContentText());
}
function day(n) {
  return Utilities.formatDate(new Date(Date.now() + n * 864e5), ZONE, "yyyy-MM-dd");
}
function nice(date) {
  return Utilities.formatDate(new Date(date + "T00:00:00+05:30"), ZONE, "d MMM yyyy");
}

/* Run once by hand: sets the morning clock and does the first round. */
function start() {
  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("daily").timeBased().everyDays(1).atHour(10).nearMinute(0).inTimezone(ZONE).create();
  daily();
}
