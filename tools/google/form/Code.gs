/**
 * Code Constellation website: the contact form.
 * It belongs to the Google Sheet "Code Constellation website".
 *
 * doPost  a visitor presses "Send enquiry": saved in the tab "Enquiries", then an email to the studio inbox.
 * daily   every morning at about 10:30: tests the form and opens the main pages. Results in the tab "Checks".
 * start   run once by hand: builds the tabs, sets the morning clock and does the first round.
 *
 * The Google numbers come from a second script, which sends them here. The form never depends on it.
 */
const INBOX = "codeconstellation.business@gmail.com";
const SITE = "https://codeconstellation.in";
const ZONE = "Asia/Kolkata";
const DAY = "d mmm yyyy";
const MOMENT = "d mmm yyyy, hh:mm";
const KEY = "@@KEY@@"; // the second script shows this key

/* ---------- The form ---------- */
function doPost(e) {
  const p = (e && e.parameter) || {};
  try {
    if (p.key) return say(p.key === KEY ? takeNumbers(JSON.parse(p.numbers)) : { ok: false });
    const name = clean(p.name, 120).replace(/\s+/g, " ");
    const email = clean(p.email, 160);
    const brief = clean(p.brief, 4000);
    if (!name || !brief || !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]{2,}$/.test(email)) return say({ ok: false, why: "missing" });
    if (p.test === "daily") return say({ ok: Boolean(tab("Enquiries")), test: true, mails: MailApp.getRemainingDailyQuota() });

    const cache = CacheService.getScriptCache();
    const mark = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, email + brief, Utilities.Charset.UTF_8));
    if (cache.get(mark)) return say({ ok: true }); // pressed twice
    const lately = Number(cache.get("lately") || 0);
    if (lately >= 30) return say({ ok: false, why: "busy" });
    cache.put("lately", String(lately + 1), 600);

    const time = new Date();
    const page = clean(p.page, 200);
    const from = clean(p.from, 200);
    const robot = Boolean(p.homepage); // people never see this field, only robots fill it in
    // The Sheet and the email do not wait for each other. One of the two is enough to have the enquiry.
    const failed = [];
    try {
      add("Enquiries", [time, text(name), text(email), text(brief), text(page), text(from), robot ? "Spam" : "New", ""], MOMENT);
    } catch (err) {
      failed.push("Not saved in the Sheet: " + err);
    }
    try {
      if (!robot) sendMail(name, email, brief, page, from, time);
    } catch (err) {
      failed.push("No email sent: " + err);
    }
    failed.forEach((f) => quietly(() => note("Form", "Problem", f)));
    if (failed.length === 2) return say({ ok: false, why: "error" });
    cache.put(mark, "1", 600);
    return say({ ok: true });
  } catch (err) {
    quietly(() => note("Form", "Problem", String(err)));
    return say({ ok: false, why: "error" });
  }
}

function sendMail(name, email, brief, page, from, time) {
  MailApp.sendEmail({
    to: INBOX,
    replyTo: email,
    name: "Code Constellation website",
    subject: "New enquiry from the website: " + name,
    body: [
      "Name: " + name,
      "Email: " + email,
      "",
      brief,
      "",
      "Page: " + (page || "not known"),
      "Came from: " + (from || "not known"),
      "Time: " + Utilities.formatDate(time, ZONE, "d MMM yyyy, HH:mm") + " in India",
      "",
      "Press Reply to answer. Your answer goes to the visitor.",
    ].join("\n"),
  });
}

function doGet() {
  return say({ ok: true, what: "Code Constellation website form" });
}

/* ---------- Every morning ---------- */
function daily() {
  attempt("Form test", testForm);
  attempt("Website", openSite);
}

/* Uses the address that stands in the website right now, so it tests what a visitor would use. */
function testForm() {
  const page = UrlFetchApp.fetch(SITE + "/contact", { muteHttpExceptions: true }).getContentText();
  const address = (page.match(/https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec/) || [])[0];
  if (!address) throw new Error("The website does not say where the form goes");
  const answer = UrlFetchApp.fetch(address, {
    method: "post",
    payload: { name: "Daily test", email: "test@codeconstellation.in", brief: "Daily test", test: "daily" },
    muteHttpExceptions: true,
  });
  let got = {};
  try {
    got = JSON.parse(answer.getContentText());
  } catch (err) {}
  if (!got.ok || !got.test) throw new Error("The form did not answer, code " + answer.getResponseCode());
  if (got.mails < 5) throw new Error("Only " + got.mails + " emails left today");
  return "Works";
}

function openSite() {
  const paths = ["/", "/work", "/about", "/contact", "/sitemap.xml", "/robots.txt", "/llms.txt"];
  const bad = UrlFetchApp.fetchAll(paths.map((p) => ({ url: SITE + p, muteHttpExceptions: true })))
    .map((r, i) => (r.getResponseCode() === 200 ? "" : paths[i] + " gave " + r.getResponseCode()))
    .filter(String);
  if (bad.length) throw new Error(bad.join(", "));
  return "All main pages open";
}

/* The second script sends days [date, clicks, shown, place, searches] and notes [check, result, details]. */
function takeNumbers(sent) {
  const sheet = tab("Google");
  const last = sheet.getLastRow();
  const known = last > 1 ? sheet.getRange(2, 1, last - 1, 1).getValues().map((r) => Utilities.formatDate(new Date(r[0]), ZONE, "yyyy-MM-dd")) : [];
  sent.days.forEach((d) => {
    const row = [new Date(d[0] + "T00:00:00+05:30"), d[1], d[2], d[3], text(d[4])];
    const at = known.indexOf(d[0]);
    if (at < 0) add("Google", row, DAY);
    else sheet.getRange(at + 2, 1, 1, 5).setValues([row]);
  });
  if (sheet.getLastRow() > 2) sheet.getRange(2, 1, sheet.getLastRow() - 1, 5).sort(1);
  sent.notes.forEach((n) => note(n[0], n[1], n[2]));
  return { ok: true };
}

/* ---------- Helpers ---------- */
function quietly(job) {
  try {
    job();
  } catch (err) {
    console.error(err);
  }
}
function attempt(what, job) {
  try {
    note(what, "OK", job());
  } catch (err) {
    note(what, "Problem", String(err.message || err));
  }
}
function note(what, result, details) {
  const sheet = add("Checks", [new Date(), what, result, text(details)], MOMENT);
  if (sheet.getLastRow() > 1500) sheet.deleteRows(2, 700); // about a year stays
}
/* A new last row. The date in its first cell is written the way we read it. */
function add(name, row, pattern) {
  const sheet = tab(name);
  sheet.appendRow(row);
  sheet.getRange(sheet.getLastRow(), 1).setNumberFormat(pattern);
  return sheet;
}
function tab(name) {
  return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
}
function clean(v, max) {
  return String(v || "").replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").trim().slice(0, max);
}
/* Words stay words in the Sheet: never a formula, a date or a number. */
function text(v) {
  return v ? "'" + v : "";
}
function say(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------- Run once by hand ---------- */
function start() {
  buildTabs();
  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("daily").timeBased().everyDays(1).atHour(10).nearMinute(30).inTimezone(ZONE).create();
  daily();
}

function buildTabs() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  book.setSpreadsheetTimeZone(ZONE);
  if (book.getSheetByName("Sheet1")) book.getSheetByName("Sheet1").setName("Overview");
  const list = (name, heads, widths, source) => {
    if (book.getSheetByName(name)) return null;
    const s = book.insertSheet(name, book.getNumSheets());
    s.getRange(1, 1, s.getMaxRows(), heads.length).setFontFamily("Arial").setFontSize(10).setVerticalAlignment("top").setWrap(true);
    band(s.getRange(1, 1, 1, heads.length).setValues([heads]));
    s.getRange("A1").setNote(source);
    widths.forEach((w, i) => s.setColumnWidth(i + 1, w));
    if (s.getMaxColumns() > heads.length) s.deleteColumns(heads.length + 1, s.getMaxColumns() - heads.length);
    s.setFrozenRows(1);
    return s;
  };
  const e = list("Enquiries", ["Time", "Name", "Email", "What they need", "Page", "Came from", "Status", "Notes"], [150, 160, 230, 420, 120, 180, 110, 260], "Source: the contact form on codeconstellation.in. New enquiries arrive by themselves. Change Status and Notes by hand.");
  if (e) {
    e.getRange("A2:A").setNumberFormat(MOMENT);
    e.getRange("G2:G").setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(["New", "Replied", "Call booked", "Won", "Lost", "Spam", "Test"], true).build());
    colour(e, "G2:G", { New: "#FFF2CC", Won: "#D9EAD3" });
  }
  const v = list("Visitors", ["Date", "Visitors", "Visits", "Page views", "Top pages", "Came from", "Countries"], [120, 100, 100, 100, 300, 260, 240], "Source: Metricool visitor counter on codeconstellation.in. The daily report writes one row for each finished day.");
  if (v) {
    v.getRange("A2:A").setNumberFormat(DAY).setHorizontalAlignment("left");
    v.getRange("B2:D").setNumberFormat("#,##0");
    v.getRange("B1:D1").setHorizontalAlignment("right");
  }
  const g = list("Google", ["Date", "Clicks", "Times shown", "Average place", "Top searches"], [120, 100, 120, 120, 560], "Source: Google Search Console, property codeconstellation.in. Google is two to three days late and corrects the newest days.");
  if (g) {
    g.getRange("A2:A").setNumberFormat(DAY).setHorizontalAlignment("left");
    g.getRange("B2:C").setNumberFormat("#,##0");
    g.getRange("D2:D").setNumberFormat("0.0");
    g.getRange("B1:D1").setHorizontalAlignment("right");
  }
  const c = list("Checks", ["Time", "Check", "Result", "Details"], [160, 160, 110, 640], "Source: automatic checks, every morning.");
  if (c) {
    c.getRange("A2:A").setNumberFormat(MOMENT).setHorizontalAlignment("left");
    colour(c, "C2:C", { OK: "#D9EAD3", Problem: "#F4CCCC" });
  }

  const o = book.getSheetByName("Overview");
  if (o.getRange("A1").getValue()) return;
  o.setHiddenGridlines(true);
  o.getRange("A1:F60").setFontFamily("Arial").setFontSize(10).setVerticalAlignment("middle");
  o.getRange("A1").setValue("Code Constellation website").setFontSize(16).setFontWeight("bold");
  o.getRange("A2").setValue("Visitors come from Metricool, search numbers from Google, enquiries from the contact form. New numbers arrive every morning.").setFontColor("#5F5B6B");
  band(o.getRange("A4:F4").setValues([["Numbers", "Last 7 days", "7 days before", "Change", "Change in %", "Counted up to"]]));
  const lines = [["Visitors", "Visitors", "B"], ["Visits", "Visitors", "C"], ["Page views", "Visitors", "D"], ["Times shown in Google", "Google", "C"], ["Clicks from Google", "Google", "B"]];
  o.getRange("A5:F9").setValues(
    lines.map(([label, from, col], i) => {
      const r = i + 5;
      const sum = (a, z) => `=IF($F${r}="",0,SUMIFS(${from}!$${col}$2:$${col},${from}!$A$2:$A,">"&($F${r}-${a}),${from}!$A$2:$A,"<="&($F${r}-${z})))`;
      return [label, sum(7, 0), sum(14, 7), `=B${r}-C${r}`, `=IF(C${r}=0,"",D${r}/C${r})`, `=IF(COUNT(${from}!$A$2:$A)=0,"",MAX(${from}!$A$2:$A))`];
    }),
  );
  const asked = (a, z) => `=COUNTIFS(Enquiries!$A$2:$A,">="&($F10-${a}),Enquiries!$A$2:$A,"<"&($F10-${z}),Enquiries!$G$2:$G,"<>Test",Enquiries!$G$2:$G,"<>Spam")`;
  o.getRange("A10:F10").setValues([["Enquiries", asked(6, -1), asked(13, 6), "=B10-C10", '=IF(C10=0,"",D10/C10)', "=TODAY()"]]);
  o.getRange("A5").setNote("Added up day by day. A person who comes back on another day counts again.");
  o.getRange("B5:D10").setNumberFormat("#,##0");
  o.getRange("E5:E10").setNumberFormat("0%");
  o.getRange("F5:F10").setNumberFormat(DAY);
  o.getRange("B4:F10").setHorizontalAlignment("right");

  band(o.getRange("A12:F12").setValues([["Checks", "Result", "Last checked", "Details", "", ""]]));
  ["Form test", "Website", "Google reach", "Pages in Google"].forEach((what, i) => {
    const r = 13 + i;
    const latest = (col) => `=XLOOKUP($A${r},Checks!$B$2:$B,Checks!$${col}$2:$${col},"Not yet",0,-1)`;
    o.getRange(r, 1, 1, 4).setValues([[what, latest("C"), latest("A"), latest("D")]]);
    o.getRange(r, 4, 1, 3).merge().setWrap(true);
    o.setRowHeight(r, 46);
  });
  o.getRange("C13:C16").setNumberFormat(MOMENT);
  o.getRange("B13:D16").setHorizontalAlignment("left");
  colour(o, "B13:B16", { OK: "#D9EAD3", Problem: "#F4CCCC" });
  o.getRange("A17:B17").setValues([["Enquiries waiting for an answer", '=COUNTIF(Enquiries!$G$2:$G,"New")']]);
  o.getRange("B17").setNumberFormat("#,##0").setHorizontalAlignment("left").setFontWeight("bold");
  o.setRowHeight(17, 30);
  [260, 130, 140, 130, 130, 140].forEach((w, i) => o.setColumnWidth(i + 1, w));

  const chart = (title, ranges, row, tint) => {
    const b = o.newChart().setChartType(Charts.ChartType.COLUMN).setNumHeaders(1).setPosition(row, 1, 0, 0);
    ranges.forEach((range) => b.addRange(range));
    b.setOption("title", title).setOption("legend", { position: "none" }).setOption("colors", [tint]).setOption("width", 930).setOption("height", 260);
    b.setOption("vAxis", { minValue: 0, format: "#,##0" }).setOption("hAxis", { format: "d MMM" });
    o.insertChart(b.build());
  };
  const vis = tab("Visitors");
  const goo = tab("Google");
  chart("Visitors per day", [vis.getRange("A1:B400")], 19, "#6A5CFF");
  chart("Times shown in Google per day", [goo.getRange("A1:A400"), goo.getRange("C1:C400")], 34, "#17141F");
}
function band(range) {
  range.setFontWeight("bold").setBackground("#17141F").setFontColor("#FFFFFF");
}
function colour(sheet, where, map) {
  const range = sheet.getRange(where);
  const rules = Object.keys(map).map((word) => SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(word).setBackground(map[word]).setRanges([range]).build());
  sheet.setConditionalFormatRules(sheet.getConditionalFormatRules().concat(rules));
}
