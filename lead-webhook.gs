/***** CONFIG *****/
const SPREADSHEET_ID = "1zz14_DJAHr6nvtmG_FfZH7h14a5OC8GcHwbKT35rorM";
const BOOKING_SHEET_NAME = "Booking Leads";
const INTEREST_SHEET_NAME = "Register Interest";
const BROCHURE_SHEET_NAME = "Broucher contact";
const BROCHURE_CONSENT_TEXT = "I consent to IBEXMOTO contacting me on WhatsApp about this brochure request.";
const ENQUIRY_SHEET_NAME = "Enquiry";
const EMAIL_TO = "ebenezar16899@gmail.com";
const EMAIL_CC = "expedition@ibexmoto.com,sirajhudin1@gmail.com,ebenezarkanmanic@gmail.com";
const TIMEZONE = Session.getScriptTimeZone() || "Asia/Kolkata";

/***** ENTRY POINTS *****/
function doGet() {
  return jsonResponse({
    ok: true,
    supports_brochure_requests: true,
    brochure_form_version: 4,
    supported_brochure_form_versions: [2, 3, 4],
    message: "Web app is live. Use POST for lead submission."
  });
}

function doPost(e) {
  try {
    const data = parseRequestBody(e);
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);

    const leadType = String(data.lead_type || "").toLowerCase().trim();
    let result;

    if (leadType === "brochure_request") {
      result = handleBrochureRequest(ss, data);
      return jsonResponse({ ok: true, type: "brochure_request", ...result });
    } else if (leadType === "register_interest") {
      result = handleRegisterInterest(ss, data);
      return jsonResponse({ ok: true, type: "register_interest", ...result });
    } else if (leadType === "contact_enquiry") {
      result = handleEnquiryLead(ss, data);
      return jsonResponse({ ok: true, type: "contact_enquiry", ...result });
    } else {
      result = handleBookingLead(ss, data);
      return jsonResponse({ ok: true, type: "booking", ...result });
    }
  } catch (err) {
    console.error("doPost error", err);
    return jsonResponse({
      ok: false,
      error: String(err && err.stack ? err.stack : err)
    });
  }
}

/***** HANDLERS *****/
function handleBrochureRequest(ss, data) {
  const mobile = String(data.mobile || "").trim().replace(/[\s()-]/g, "");
  if (!/^\+[1-9]\d{7,14}$/.test(mobile)) {
    throw new Error("Enter a WhatsApp number with its country code.");
  }
  if (data.consent !== true) {
    throw new Error("Consent to brochure-related WhatsApp communication is required.");
  }

  const name = firstValue(data, ["name"]);
  const age = firstValue(data, ["age"]);
  const location = firstValue(data, ["location"]);
  const email = firstValue(data, ["email"]);
  const riderType = firstValue(data, ["rider_type"]);
  const motorcycle = firstValue(data, ["motorcycle"]);
  const pillionName = firstValue(data, ["pillion_name"]);
  const pillionAge = firstValue(data, ["pillion_age"]);
  const brochureFormVersion = data.brochure_form_version;
  const motorcycleLabels = {
    "honda-crf-150cc": "Honda CRF 150CC",
    "yamaha-wr-155cc": "Yamaha WR 155CC",
    "honda-cb-150cc": "Honda CB 150CC",
    "kawasaki-klx-150cc": "Kawasaki KLX 150CC"
  };
  const routeLabels = {
    "batch-1": "Bali to Yogyakarta (Apr 1-11, 2027)",
    "batch-2": "Yogyakarta to Bali (Apr 12-22, 2027)"
  };
  const preferredRouteIds = Array.isArray(data.preferred_routes) ? data.preferred_routes : [];
  const hasDetails = data.brochure_form_version !== undefined || name || age || location || email || riderType || motorcycle;
  if (brochureFormVersion !== undefined &&
      brochureFormVersion !== 2 && brochureFormVersion !== 3 && brochureFormVersion !== 4) {
    throw new Error("Unsupported brochure form version.");
  }
  if (hasDetails) {
    if (!name || name.length > 120 || !location || location.length > 120) {
      throw new Error("Name and location are required (up to 120 characters each).");
    }
    if (!Number.isSafeInteger(Number(age)) || Number(age) < 18) {
      throw new Error("Enter a whole-number age of 18 or above.");
    }
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("Enter a valid email address.");
    }
    if (riderType !== "rider" && riderType !== "pillion") {
      throw new Error("Select Rider or Pillion.");
    }
  }
  if (brochureFormVersion === 3 || brochureFormVersion === 4) {
    const hasUniqueValidRoutes = preferredRouteIds.length > 0 &&
      preferredRouteIds.length <= Object.keys(routeLabels).length &&
      new Set(preferredRouteIds).size === preferredRouteIds.length &&
      preferredRouteIds.every((route) => Object.prototype.hasOwnProperty.call(routeLabels, route));
    if (!hasUniqueValidRoutes) {
      throw new Error("Select at least one valid travel direction.");
    }
    if (riderType === "pillion") {
      if (!pillionName || pillionName.length > 120 ||
          !Number.isSafeInteger(Number(pillionAge)) || Number(pillionAge) < 18) {
        throw new Error("Enter the pillion's name and whole-number age of 18 or above.");
      }
    }
  }
  if (brochureFormVersion === 4 &&
      !Object.prototype.hasOwnProperty.call(motorcycleLabels, motorcycle)) {
    throw new Error("Select a valid motorcycle.");
  }

  const detailHeaders = [
    "Name", "Age", "Location", "Email", "Rider / Pillion",
    "Pillion Name", "Pillion Age", "Preferred Route(s)", "Selected Motorcycle"
  ];
  const sheet = ensureSheetWithHeaders(ss, BROCHURE_SHEET_NAME, [
    "Submitted At",
    "Request Reference",
    "Expedition",
    "WhatsApp Number",
    "Communication Consent",
    "Consent Recorded At",
    "Status",
    "Source Page",
    ...detailHeaders
  ]);
  sheet.getRange(1, 9, 1, detailHeaders.length).setValues([detailHeaders]);
  const now = new Date();
  const requestId = Utilities.getUuid();
  const status = "Pending manual confirmation";
  sheet.appendRow([
    formatDateTime(now),
    requestId,
    "Java Expedition",
    "'" + mobile,
    BROCHURE_CONSENT_TEXT,
    now.toISOString(),
    status,
    "'" + firstValue(data, ["source_page"]),
    name ? "'" + name : "",
    age ? Number(age) : "",
    location ? "'" + location : "",
    email ? "'" + email : "",
    riderType,
    pillionName ? "'" + pillionName : "",
    pillionAge ? Number(pillionAge) : "",
    preferredRouteIds.map((route) => routeLabels[route]).join(", "),
    motorcycleLabels[motorcycle] || ""
  ]);

  return { request_id: requestId, verification_status: status };
}

function handleBookingLead(ss, data) {
  const sheet = ensureSheetWithHeaders(ss, BOOKING_SHEET_NAME, bookingHeaders());

  const riderType = firstValue(data, ["rider_type"]) || "single";
  const ownBike = firstValue(data, ["own_bike"]);
  const primaryName = firstValue(data, ["single_name", "person1_name", "name"]);
  const primaryAge = firstValue(data, ["single_age", "person1_age", "age"]);
  const primaryLocation = firstValue(data, ["single_location", "person1_location", "location"]);
  const primaryEmail = firstValue(data, ["single_email", "person1_email", "email"]);
  const primaryPhone = firstValue(data, ["single_phone", "person1_phone", "phone", "mobile"]);

  const secondaryName = firstValue(data, ["person2_name", "double_name"]);
  const secondaryAge = firstValue(data, ["person2_age", "double_age"]);
  const secondaryLocation = firstValue(data, ["person2_location", "double_location"]);
  const secondaryEmail = firstValue(data, ["person2_email", "double_email"]);
  const secondaryPhone = firstValue(data, ["person2_phone", "double_phone"]);

  const now = new Date();
  const submittedAt = formatDateTime(now);

  const row = [
    submittedAt,
    firstValue(data, ["tour_title"]),
    firstValue(data, ["tour_page"]),
    riderType,
    ownBike,
    primaryName,
    primaryAge,
    primaryLocation,
    primaryEmail,
    primaryPhone,
    secondaryName,
    secondaryAge,
    secondaryLocation,
    secondaryEmail,
    secondaryPhone,
    normalizeBoolean(data.same_as_person1),
    firstValue(data, ["tour_date"]),
    firstValue(data, ["tour_time"]),
    firstValue(data, ["adults"]),
    firstValue(data, ["children"]),
    firstValue(data, ["total_amount"]),
    safeJson(data)
  ];

  sheet.appendRow(row);

  const subject = "New booking lead received";
  const html = bookingEmailHtml({
    tourTitle: firstValue(data, ["tour_title"]),
    tourPage: firstValue(data, ["tour_page"]),
    riderType,
    ownBike,
    primaryName,
    primaryAge,
    primaryLocation,
    primaryEmail,
    primaryPhone,
    secondaryName,
    secondaryAge,
    secondaryLocation,
    secondaryEmail,
    secondaryPhone,
    tourDate: firstValue(data, ["tour_date"]),
    tourTime: firstValue(data, ["tour_time"]),
    adults: firstValue(data, ["adults"]),
    children: firstValue(data, ["children"]),
    totalAmount: firstValue(data, ["total_amount"]),
    submittedAt
  });

  const emailResult = safeSendEmail(subject, html, data);

  return {
    sheet: BOOKING_SHEET_NAME,
    submitted_at: submittedAt,
    email: emailResult
  };
}

function handleRegisterInterest(ss, data) {
  const sheet = ensureSheetWithHeaders(ss, INTEREST_SHEET_NAME, interestHeaders());

  const now = new Date();
  const submittedAt = formatDateTime(now);

  const row = [
    submittedAt,
    firstValue(data, ["expedition", "tour_title"]),
    firstValue(data, ["name", "single_name", "person1_name"]),
    firstValue(data, ["email", "single_email", "person1_email"]),
    firstValue(data, ["mobile", "phone", "single_phone", "person1_phone"]),
    firstValue(data, ["location", "single_location", "person1_location"]),
    firstValue(data, ["source_page", "tour_page"]),
    safeJson(data)
  ];

  sheet.appendRow(row);

  const subject = "New register interest lead";
  const html = interestEmailHtml({
    expedition: firstValue(data, ["expedition", "tour_title"]),
    name: firstValue(data, ["name", "single_name", "person1_name"]),
    email: firstValue(data, ["email", "single_email", "person1_email"]),
    mobile: firstValue(data, ["mobile", "phone", "single_phone", "person1_phone"]),
    location: firstValue(data, ["location", "single_location", "person1_location"]),
    sourcePage: firstValue(data, ["source_page", "tour_page"]),
    submittedAt
  });

  const emailResult = safeSendEmail(subject, html, data);

  return {
    sheet: INTEREST_SHEET_NAME,
    submitted_at: submittedAt,
    email: emailResult
  };
}

function handleEnquiryLead(ss, data) {
  if (firstValue(data, ["website"])) {
    return { skipped: true, reason: "spam_check" };
  }

  const name = firstValue(data, ["name"]);
  const email = firstValue(data, ["email"]).toLowerCase();
  const phone = firstValue(data, ["phone", "mobile"]);
  const interest = firstValue(data, ["interest"]);
  const message = firstValue(data, ["message"]);
  const phoneDigits = phone.replace(/\D/g, "");
  const validInterests = [
    "Ladakh Expedition",
    "South-India Expedition",
    "Spiti Expedition",
    "Java Expedition",
    "Vietnam Expedition",
    "Cambodia Expedition",
    "Others"
  ];

  if (name.length < 2 || name.length > 120) {
    throw new Error("Enter a name between 2 and 120 characters.");
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Enter a valid email address.");
  }
  if (phoneDigits.length < 7 || phoneDigits.length > 15 ||
      /^(\d)\1+$/.test(phoneDigits) ||
      ["1000000000", "1234567890", "0123456789"].indexOf(phoneDigits) !== -1) {
    throw new Error("Enter a valid phone number.");
  }
  if (validInterests.indexOf(interest) === -1) {
    throw new Error("Select an available area of interest.");
  }
  if (message.length < 10 || message.length > 2000 ||
      message.split(/\s+/).filter(Boolean).length > 60) {
    throw new Error("Enter a message between 10 and 2000 characters, with no more than 60 words.");
  }

  const sheet = ensureSheetWithHeaders(ss, ENQUIRY_SHEET_NAME, enquiryHeaders());

  const now = new Date();
  const submittedAt = formatDateTime(now);

  const row = [
    submittedAt,
    name,
    email,
    phone,
    interest,
    message,
    firstValue(data, ["source_page", "tour_page"]),
    safeJson(data)
  ];

  sheet.appendRow(row);

  const subject = "New contact enquiry received";
  const html = enquiryEmailHtml({
    name: name,
    email: email,
    phone: phone,
    interest: interest,
    message: message,
    sourcePage: firstValue(data, ["source_page", "tour_page"]),
    submittedAt
  });

  const emailResult = safeSendEmail(subject, html, data);

  return {
    sheet: ENQUIRY_SHEET_NAME,
    submitted_at: submittedAt,
    email: emailResult
  };
}

/***** HELPERS *****/
function parseRequestBody(e) {
  if (!e || !e.postData || !e.postData.contents) return {};

  const raw = String(e.postData.contents || "").trim();
  if (!raw) return {};

  const contentType = String(e.postData.type || "").toLowerCase();

  // 1) JSON body (most likely from your frontend)
  if (contentType.indexOf("application/json") !== -1 || raw.startsWith("{") || raw.startsWith("[")) {
    try {
      return JSON.parse(raw);
    } catch (err) {
      console.error("JSON parse failed", err, raw);
      return {};
    }
  }

  // 2) Form encoded fallback
  if (contentType.indexOf("application/x-www-form-urlencoded") !== -1) {
    return parseFormUrlEncoded(raw);
  }

  // 3) Try JSON then fallback form parsing
  try {
    return JSON.parse(raw);
  } catch (_) {
    return parseFormUrlEncoded(raw);
  }
}

function parseFormUrlEncoded(raw) {
  const out = {};
  if (!raw) return out;

  raw.split("&").forEach(function (pair) {
    if (!pair) return;
    const idx = pair.indexOf("=");
    const key = idx >= 0 ? pair.slice(0, idx) : pair;
    const val = idx >= 0 ? pair.slice(idx + 1) : "";
    const k = decodeURIComponent(String(key || "").replace(/\+/g, " "));
    const v = decodeURIComponent(String(val || "").replace(/\+/g, " "));
    out[k] = v;
  });

  return out;
}

function ensureSheetWithHeaders(ss, sheetName, headers) {
  let sh = ss.getSheetByName(sheetName);
  if (!sh) sh = ss.insertSheet(sheetName);

  const firstRow = sh.getRange(1, 1, 1, headers.length).getValues()[0];
  const hasHeaders = firstRow.some(function (v) { return String(v).trim() !== ""; });

  if (!hasHeaders) {
    sh.getRange(1, 1, 1, headers.length).setValues([headers]);
  }

  return sh;
}

function bookingHeaders() {
  return [
    "Submitted At",
    "Tour Title",
    "Tour Page",
    "Rider Type",
    "Own Bike",
    "Primary Name",
    "Primary Age",
    "Primary Location",
    "Primary Email",
    "Primary Phone",
    "Secondary Name",
    "Secondary Age",
    "Secondary Location",
    "Secondary Email",
    "Secondary Phone",
    "Same As Person1",
    "Tour Date",
    "Tour Time",
    "Adults",
    "Children",
    "Total Amount",
    "Raw Payload JSON"
  ];
}

function interestHeaders() {
  return [
    "Submitted At",
    "Expedition",
    "Name",
    "Email",
    "Mobile",
    "Location",
    "Source Page",
    "Raw Payload JSON"
  ];
}

function enquiryHeaders() {
  return [
    "Submitted At",
    "Name",
    "Email",
    "Phone",
    "Interest",
    "Message",
    "Source Page",
    "Raw Payload JSON"
  ];
}

function firstValue(obj, keys) {
  for (let i = 0; i < keys.length; i++) {
    const v = obj[keys[i]];
    if (v !== undefined && v !== null && String(v).trim() !== "") return String(v).trim();
  }
  return "";
}

function normalizeBoolean(v) {
  if (v === true || v === "true" || v === "on" || v === 1 || v === "1") return "true";
  return "false";
}

function formatDateTime(d) {
  return Utilities.formatDate(d, TIMEZONE, "yyyy-MM-dd HH:mm:ss");
}

function safeJson(obj) {
  try {
    return JSON.stringify(obj);
  } catch (_) {
    return "";
  }
}

function shouldSendEmail(data) {
  const val = String(data.send_email == null ? "" : data.send_email).toLowerCase().trim();
  if (!val) return true;
  if (val === "false" || val === "0" || val === "no") return false;
  return true;
}

function safeSendEmail(subject, htmlBody, data) {
  if (!shouldSendEmail(data || {})) {
    return { ok: true, skipped: true, reason: "send_email=false" };
  }

  try {
    sendEmail(subject, htmlBody);
    return { ok: true, skipped: false };
  } catch (err) {
    const msg = String(err && err.stack ? err.stack : err);
    console.error("EMAIL_ERROR", msg);
    return { ok: false, skipped: false, error: msg };
  }
}

function sendEmail(subject, htmlBody) {
  const options = {
    htmlBody: htmlBody,
    name: "Ibex Moto bookings and interest"
  };

  if (EMAIL_CC && String(EMAIL_CC).trim()) options.cc = EMAIL_CC;
  GmailApp.sendEmail(EMAIL_TO, subject, "HTML only email. Please view in HTML.", options);
}

function rowHtml(label, value) {
  return "<tr><td style='padding:8px;border:1px solid #ddd;font-weight:600;'>" + esc(label) +
         "</td><td style='padding:8px;border:1px solid #ddd;'>" + esc(value || "") + "</td></tr>";
}

function bookingEmailHtml(d) {
  return ""
    + "<h2 style='margin-bottom:12px;'>New booking lead received</h2>"
    + "<table style='border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px;'>"
    + rowHtml("Tour", d.tourTitle)
    + rowHtml("Tour Page", d.tourPage)
    + rowHtml("Rider Type", d.riderType)
    + rowHtml("Own Bike", d.ownBike)
    + rowHtml("Primary Name", d.primaryName)
    + rowHtml("Primary Age", d.primaryAge)
    + rowHtml("Primary Location", d.primaryLocation)
    + rowHtml("Primary Email", d.primaryEmail)
    + rowHtml("Primary Phone", d.primaryPhone)
    + rowHtml("Secondary Name", d.secondaryName)
    + rowHtml("Secondary Age", d.secondaryAge)
    + rowHtml("Secondary Location", d.secondaryLocation)
    + rowHtml("Secondary Email", d.secondaryEmail)
    + rowHtml("Secondary Phone", d.secondaryPhone)
    + rowHtml("Tour Date", d.tourDate)
    + rowHtml("Tour Time", d.tourTime)
    + rowHtml("Adults", d.adults)
    + rowHtml("Children", d.children)
    + rowHtml("Total Amount", d.totalAmount)
    + rowHtml("Submitted At", d.submittedAt)
    + "</table>";
}

function interestEmailHtml(d) {
  return ""
    + "<h2 style='margin-bottom:12px;'>New register interest lead</h2>"
    + "<table style='border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px;'>"
    + rowHtml("Expedition", d.expedition)
    + rowHtml("Name", d.name)
    + rowHtml("Email", d.email)
    + rowHtml("Mobile", d.mobile)
    + rowHtml("Location", d.location)
    + rowHtml("Source Page", d.sourcePage)
    + rowHtml("Submitted At", d.submittedAt)
    + "</table>";
}

function enquiryEmailHtml(d) {
  return ""
    + "<h2 style='margin-bottom:12px;'>New contact enquiry received</h2>"
    + "<table style='border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px;'>"
    + rowHtml("Name", d.name)
    + rowHtml("Email", d.email)
    + rowHtml("Phone", d.phone)
    + rowHtml("Interest", d.interest)
    + rowHtml("Message", d.message)
    + rowHtml("Source Page", d.sourcePage)
    + rowHtml("Submitted At", d.submittedAt)
    + "</table>";
}

function esc(v) {
  return String(v == null ? "" : v)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/***** OPTIONAL MANUAL TEST *****/
function testEmailOnly() {
  const result = safeSendEmail(
    "Test email from Apps Script",
    "<b>Email pipeline works</b><br><br>Time: " + formatDateTime(new Date()),
    { send_email: true }
  );
  Logger.log(result);
}
