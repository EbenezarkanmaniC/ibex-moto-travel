const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

function createWebhook(initialHeaders = []) {
  const rows = [];
  const headers = initialHeaders.slice();
  let sheetName;
  const sheet = {
    getRange(row, column, rowCount, columnCount) {
      return {
        getValues: () => [Array.from({ length: columnCount }, (_, index) => headers[column - 1 + index] || "")],
        setValues(values) {
          values[0].forEach((value, index) => { headers[column - 1 + index] = value; });
        },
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
    headers,
    sheetName: () => sheetName,
  };
}

test("brochure requests record consent and stay pending regardless of claimed verification", () => {
  const webhook = createWebhook();
  const capabilities = webhook.capabilities();
  assert.equal(capabilities.supports_brochure_requests, true);
  assert.equal(capabilities.brochure_form_version, 4);
  assert.deepEqual(Array.from(capabilities.supported_brochure_form_versions), [2, 3, 4]);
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

test("detailed rider and pillion requests append columns without changing the existing sheet layout", () => {
  for (const riderType of ["rider", "pillion"]) {
    const originalHeaders = Array.from({ length: 8 }, (_, index) => `Existing column ${index + 1}`);
    const webhook = createWebhook(originalHeaders);
    const result = webhook.submit({
      lead_type: "brochure_request",
      brochure_form_version: 2,
      name: "=Test Traveller",
      age: 30,
      location: "=Test City",
      email: "traveller@example.com",
      rider_type: riderType,
      mobile: "+12025550123",
      consent: true,
    });
    assert.equal(result.ok, true);
    assert.equal(webhook.capabilities().brochure_form_version, 4);
    assert.deepEqual(webhook.headers.slice(0, 8), originalHeaders);
    assert.deepEqual(webhook.headers.slice(8), [
      "Name", "Age", "Location", "Email", "Rider / Pillion",
      "Pillion Name", "Pillion Age", "Preferred Route(s)", "Selected Motorcycle",
    ]);
    assert.deepEqual(Array.from(webhook.rows[0].slice(8)), [
      "'=Test Traveller", 30, "'=Test City", "'traveller@example.com", riderType, "", "", "",
      "",
    ]);
    assert.equal(webhook.rows[0][6], "Pending manual confirmation");
  }
});

test("version 3 brochure requests save pillion details and preferred directions", () => {
  const webhook = createWebhook();
  const result = webhook.submit({
    lead_type: "brochure_request",
    brochure_form_version: 3,
    name: "Primary Traveller",
    age: 30,
    pillion_name: "=Second Traveller",
    pillion_age: 24,
    location: "Test City",
    email: "traveller@example.com",
    rider_type: "pillion",
    preferred_routes: ["batch-1", "batch-2"],
    mobile: "+12025550123",
    consent: true,
  });

  assert.equal(result.ok, true);
  assert.deepEqual(webhook.headers.slice(8), [
    "Name", "Age", "Location", "Email", "Rider / Pillion",
    "Pillion Name", "Pillion Age", "Preferred Route(s)", "Selected Motorcycle",
  ]);
  assert.deepEqual(Array.from(webhook.rows[0].slice(8)), [
    "Primary Traveller", 30, "Test City", "traveller@example.com", "pillion",
    "'=Second Traveller", 24,
    "Bali to Yogyakarta (Apr 1-11, 2027), Yogyakarta to Bali (Apr 12-22, 2027)",
    "",
  ]);
});

test("version 4 brochure requests save a valid motorcycle choice", () => {
  const valid = {
    lead_type: "brochure_request",
    brochure_form_version: 4,
    name: "Test Traveller",
    age: 30,
    location: "Test City",
    email: "traveller@example.com",
    rider_type: "rider",
    preferred_routes: ["batch-2"],
    motorcycle: "yamaha-wr-155cc",
    mobile: "+12025550123",
    consent: true,
  };
  const webhook = createWebhook();
  assert.equal(webhook.submit(valid).ok, true);
  assert.deepEqual(webhook.headers.slice(8), [
    "Name", "Age", "Location", "Email", "Rider / Pillion",
    "Pillion Name", "Pillion Age", "Preferred Route(s)", "Selected Motorcycle",
  ]);
  assert.equal(webhook.rows[0][15], "Yogyakarta to Bali (Apr 12-22, 2027)");
  assert.equal(webhook.rows[0][16], "Yamaha WR 155CC");

  for (const motorcycle of ["", "unknown"]) {
    const invalidWebhook = createWebhook();
    assert.equal(invalidWebhook.submit({ ...valid, motorcycle }).ok, false);
    assert.equal(invalidWebhook.rows.length, 0);
    assert.equal(invalidWebhook.headers.length, 0);
  }
});

test("detailed brochure requests reject missing or invalid traveller details before writing", () => {
  const valid = {
    lead_type: "brochure_request",
    brochure_form_version: 2,
    name: "Test Traveller",
    age: 30,
    location: "Test City",
    email: "traveller@example.com",
    rider_type: "rider",
    mobile: "+12025550123",
    consent: true,
  };
  for (const invalid of [
    { name: " " }, { location: "" }, { age: "" }, { age: 17 }, { age: 18.5 },
    { email: "invalid" }, { rider_type: "couple" }, { brochure_form_version: 5 },
  ]) {
    const webhook = createWebhook();
    assert.equal(webhook.submit({ ...valid, ...invalid }).ok, false);
    assert.equal(webhook.rows.length, 0);
    assert.equal(webhook.headers.length, 0);
  }
});

test("version 3 requests require valid travel preferences and pillion details", () => {
  const valid = {
    lead_type: "brochure_request",
    brochure_form_version: 3,
    name: "Test Traveller",
    age: 30,
    location: "Test City",
    email: "traveller@example.com",
    rider_type: "pillion",
    pillion_name: "Second Traveller",
    pillion_age: 24,
    preferred_routes: ["batch-1"],
    mobile: "+12025550123",
    consent: true,
  };
  for (const invalid of [
    { preferred_routes: [] },
    { preferred_routes: ["unknown"] },
    { preferred_routes: ["batch-1", "batch-1"] },
    { pillion_name: "" },
    { pillion_age: 17 },
    { pillion_age: 18.5 },
  ]) {
    const webhook = createWebhook();
    assert.equal(webhook.submit({ ...valid, ...invalid }).ok, false);
    assert.equal(webhook.rows.length, 0);
    assert.equal(webhook.headers.length, 0);
  }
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

test("contact enquiries validate required details before saving or sending email", () => {
  const valid = {
    lead_type: "contact_enquiry",
    name: "Alex Rider",
    email: "alex@example.com",
    phone: "+1 202 555 0123",
    interest: "Ladakh Expedition",
    message: "I would like to know more about your next trip.",
  };
  const webhook = createWebhook();
  const result = webhook.submit(valid);
  assert.equal(result.ok, true);
  assert.equal(result.type, "contact_enquiry");
  assert.equal(webhook.sheetName(), "Enquiry");
  assert.equal(webhook.rows.length, 1);
  assert.equal(webhook.rows[0][2], "alex@example.com");

  for (const invalid of [
    { name: "" },
    { email: "not-an-email" },
    { phone: "1000000000" },
    { phone: "1234567890" },
    { interest: "Unknown" },
    { message: "Tourist" },
  ]) {
    const invalidWebhook = createWebhook();
    assert.equal(invalidWebhook.submit({ ...valid, ...invalid }).ok, false);
    assert.equal(invalidWebhook.rows.length, 0);
    assert.equal(invalidWebhook.headers.length, 0);
  }
});

test("contact honeypot submissions are silently discarded", () => {
  const webhook = createWebhook();
  const result = webhook.submit({
    lead_type: "contact_enquiry",
    website: "https://spam.example",
  });
  assert.deepEqual(result, {
    ok: true,
    type: "contact_enquiry",
    skipped: true,
    reason: "spam_check",
  });
  assert.equal(webhook.rows.length, 0);
  assert.equal(webhook.headers.length, 0);
});
