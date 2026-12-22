const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

function createWebhook() {
  const rows = [];
  let sheetName;
  const sheet = {
    getRange() {
      return {
        getValues: () => [Array(8).fill("")],
        setValues() {},
      };
    },
    appendRow(row) { rows.push(row); },
  };
  const context = vm.createContext({
    console: { error() {} },
    Session: { getScriptTimeZone: () => "Asia/Kolkata" },
    SpreadsheetApp: {
      openById: () => ({
        getSheetByName(name) { sheetName = name; return sheet; },
      }),
    },
    Utilities: {
      getUuid: () => "brochure-reference",
      formatDate: (date) => date.toISOString(),
    },
    ContentService: {
      MimeType: { JSON: "application/json" },
      createTextOutput: (body) => ({
        setMimeType: () => JSON.parse(body),
      }),
    },
  });
  vm.runInContext(
    fs.readFileSync(path.join(__dirname, "../lead-webhook.gs"), "utf8"),
    context,
  );
  return {
    submit: (data) => context.doPost({
      postData: { type: "text/plain", contents: JSON.stringify(data) },
    }),
    capabilities: () => context.doGet(),
    rows,
    sheetName: () => sheetName,
  };
}

test("brochure requests record consent and stay pending regardless of claimed verification", () => {
  const webhook = createWebhook();
  assert.equal(webhook.capabilities().supports_brochure_requests, true);
  const result = webhook.submit({
    lead_type: "brochure_request",
    mobile: "+91 (98765) 43210",
    consent: true,
    verification_status: "verified",
    source_page: "=untrusted",
  });
  assert.equal(result.ok, true);
  assert.equal(result.type, "brochure_request");
  assert.equal(result.request_id, "brochure-reference");
  assert.equal(result.verification_status, "Pending manual confirmation");
  assert.equal(webhook.sheetName(), "Broucher contact");
  const row = webhook.rows[0];
  assert.equal(row[3], "'+919876543210");
  assert.equal(row[4], "I consent to IBEXMOTO contacting me on WhatsApp about this brochure request.");
  assert.ok(Number.isFinite(Date.parse(row[5])));
  assert.equal(row[6], "Pending manual confirmation");
  assert.equal(row[7], "'=untrusted");
});

test("brochure requests reject invalid international numbers or missing explicit consent", () => {
  for (const data of [
    { mobile: "9876543210", consent: true },
    { mobile: "+0123456789", consent: true },
    { mobile: "+9198765432101234", consent: true },
    { mobile: "+919876543210", consent: false },
    { mobile: "+919876543210", consent: "true" },
    { mobile: "+919876543210" },
  ]) {
    const webhook = createWebhook();
    assert.equal(webhook.submit({ lead_type: "brochure_request", ...data }).ok, false);
    assert.equal(webhook.rows.length, 0);
  }
});
