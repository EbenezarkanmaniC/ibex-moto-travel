const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const main = read("js/main.js");
const hosts = [
  ["http://localhost:3000", "/"],
  ["https://ibexmoto.com", "/"],
  ["https://ebenezarkanmanic.github.io", "/ibex-moto-travel/"],
  ["https://ebenezarkanmanic.github.io", "/ibex-moto-travel-prod/"],
];

function htmlFiles(directory = root) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name.startsWith(".") || entry.name === "node_modules") return [];
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) return htmlFiles(file);
    return entry.name.endsWith(".html") ? [file] : [];
  });
}

for (const [origin, basePath] of hosts) {
  test(`assets, navigation, and booking routes on ${origin}${basePath}`, async () => {
    for (const file of htmlFiles()) {
      if (["header.html", "footer.html"].includes(path.basename(file))) continue;
      const html = fs.readFileSync(file, "utf8");
      const bootstrap = html.match(/<base href="\/">\s*<script>([\s\S]*?)<\/script>/);
      assert.ok(bootstrap, `Missing base setup in ${file}`);
      const location = new URL(basePath + path.relative(root, file), origin);
      const base = { href: "/" };
      vm.runInNewContext(bootstrap[1], {
        window: { location },
        document: { querySelector: () => base },
      });
      assert.equal(base.href, basePath);
      const baseURI = new URL(base.href, origin).href;
      for (const asset of ["css/style.css", "images/locations/tour-05.webp", "js/main.js"]) {
        assert.equal(new URL(asset, baseURI).pathname, basePath + asset);
        assert.ok(fs.existsSync(path.join(root, asset)));
      }
      assert.ok(html.indexOf(bootstrap[0]) < html.indexOf("fonts/fonts.css") ||
        !html.includes("fonts/fonts.css"));
    }

    const location = new URL(basePath + "tours/java-expedition/index.html", origin);
    const context = {
      URL,
      window: { location },
      document: { baseURI: origin + basePath },
    };
    vm.createContext(context);
    const routes = main.slice(
      main.indexOf("var ROUTE_PAGE_MAP"),
      main.indexOf("var setFaviconForCurrentHost"),
    );
    vm.runInContext(routes, context);
    assert.equal(context.getCanonicalPageName(), "toursingle1.html");
    assert.equal(context.getActiveRouteKey(), "/tours");
    assert.equal(context.getActiveRouteKey("tours"), "/tours");
    assert.equal(context.getActiveRouteKey("journal/"), "/journal");
    assert.equal(context.getActiveRouteKey("./"), "/");
    const dates = main.slice(
      main.indexOf("const isJavaExpedition"),
      main.indexOf("const tour_data_detail"),
    );
    context.window.getJavaBatchDateRange = () => ({
      start: new Date(2027, 3, 1),
      end: new Date(2027, 3, 11),
    });
    vm.runInContext(dates + "\nvar range = getFixedTourDateRange();", context);
    assert.equal(context.range.start.getFullYear(), 2027);
    assert.equal(context.range.start.getMonth(), 3);
    assert.equal(context.range.start.getDate(), 1);
    assert.equal(context.range.end.getMonth(), 3);
    assert.equal(context.range.end.getDate(), 11);

    const destinations = ["./", "about/", "tours/java-expedition/", "journal/", "https://example.com/"];
    const anchors = destinations.map((href) => ({
      href,
      getAttribute() { return this.href; },
      setAttribute(name, value) { this.href = value; },
    }));
    context.window.setTimeout = () => {};
    context.document.querySelectorAll = () => anchors;
    context.document.addEventListener = () => {};
    const fallback = main.slice(
      main.indexOf("var applyLocalRouteFallback"),
      main.indexOf("var optimizeMediaLoading"),
    );
    vm.runInContext(fallback + "\napplyLocalRouteFallback();", context);
    const usePhysicalPages = origin.includes("localhost") || origin.endsWith(".github.io");
    const expected = usePhysicalPages
      ? ["index.html", "aboutus.html", "tours/java-expedition/index.html", "bloggrid.html", "https://example.com/"]
      : destinations;
    assert.deepEqual(anchors.map((anchor) => anchor.href), expected);
    for (const anchor of anchors.slice(0, -1)) {
      const url = new URL(anchor.href, context.document.baseURI);
      assert.ok(url.pathname.startsWith(basePath));
      if (usePhysicalPages) {
        assert.ok(fs.existsSync(path.join(root, url.pathname.slice(basePath.length))));
      }
    }

    let requestedHeader;
    vm.runInNewContext(read("js/shared-header.js"), {
      URL,
      document: {
        baseURI: origin + basePath,
        getElementById: () => ({}),
      },
      XMLHttpRequest: class {
        open(method, url) { requestedHeader = url; }
        send() { this.status = 200; this.responseText = ""; }
      },
    });
    assert.equal(new URL(requestedHeader).pathname, basePath + "header.html");

    const footerRequests = [];
    vm.runInNewContext(read("js/shared-footer.js"), {
      URL,
      window: { location, setTimeout() {} },
      document: {
        baseURI: origin + basePath,
        readyState: "complete",
        querySelectorAll: () => [],
        querySelector: (selector) => selector === ".shared-floating-socials" ? {} : null,
      },
      fetch: async (url) => {
        footerRequests.push(new URL(url, origin + basePath));
        return { ok: false };
      },
    });
    await new Promise(setImmediate);
    assert.equal(footerRequests[0].pathname, basePath + "footer.html");

    for (const [route, destination] of [
      ["about", "aboutus.html"],
      ["tours/south-india-expedition", "tours/index.html"],
      ["tours/java-expedition", "tours/java-expedition/index.html"],
      ["journal/our-experience-in-ladakh", "journal/our-experience-in-ladakh/index.html"],
    ]) {
      const location404 = new URL(basePath + route + "?from=test#details", origin);
      let redirect;
      location404.replace = (url) => { redirect = url; };
      const redirectScript = [...read("404.html").matchAll(/<script>([\s\S]*?)<\/script>/g)]
        .find((match) => match[1].includes("var routeMap"))[1];
      vm.runInNewContext(redirectScript, {
        URL,
        window: { location: location404 },
        document: { baseURI: origin + basePath },
      });
      assert.equal(redirect, basePath + destination + "?from=test#details");
    }
  });
}

test("homepage hero fills the viewport and cycles through its responsive video playlist", async () => {
  const html = read("index.html");
  assert.match(html, /class="hero home-video-hero"/);
  assert.match(html, /height: 100svh/);
  assert.match(html, /height: 100dvh/);
  assert.match(html, /Expeditions crafted for those who seek the unseen/);
  assert.doesNotMatch(html, /Tips & insights we collected through the years/);
  assert.match(html, /text-shadow:\s*2px 2px 0 #252a26/);
  assert.doesNotMatch(html, /-webkit-text-stroke/);
  assert.match(html, /class="hero-video-buffer"/);
  assert.match(html, /inset: -3px/);
  assert.doesNotMatch(html.match(/<video class="hero-video[^"]*"[^>]*>/)[0], /\bloop\b/);

  const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    .find((match) => match[1].includes("var videoSequence"))[1];
  const videoEvents = new Map();
  const windowEvents = {};
  let viewportWidth = 1440;
  const makeVideo = (initialSource, active = false) => {
    let sourcePath = initialSource;
    const source = {
      getAttribute: () => sourcePath,
      setAttribute: (_name, value) => { sourcePath = value; },
    };
    const classes = new Set(active ? ["is-active"] : []);
    const events = {};
    const video = {
      source,
      classes,
      get sourcePath() { return sourcePath; },
      getAttribute(name) {
        return name === "data-desktop-src" ? "images/WebsiteLandscape.mp4" : "images/WebsiteVertical.mp4";
      },
      removeAttribute() {},
      querySelector: () => source,
      load() {},
      play: () => Promise.resolve(),
      pause() {},
      addEventListener(name, callback) { events[name] = callback; },
      classList: {
        add(name) { classes.add(name); },
        remove(name) { classes.delete(name); },
      },
    };
    videoEvents.set(video, events);
    return video;
  };
  const video = makeVideo("images/WebsiteLandscape.mp4", true);
  const standbyVideo = makeVideo(null);
  const videoWrap = { classList: { add() {} } };
  const context = {
    document: {
      querySelector(selector) {
        if (selector === ".hero .hero-video") return video;
        if (selector === ".hero .hero-video-buffer") return standbyVideo;
        return videoWrap;
      },
    },
    window: {
      matchMedia: () => ({ matches: viewportWidth <= 991 }),
      addEventListener(name, callback) { windowEvents[name] = callback; },
    },
  };

  vm.runInNewContext(script, context);
  let activeVideo = video;
  for (const expected of [
    "https://ik.imagekit.io/xu0yqqzly/tr:w-1200,q-75,f-mp4,vc-h264/33.mp4",
    "https://ik.imagekit.io/xu0yqqzly/tr:w-1200,q-75,f-mp4,vc-h264/55.mp4",
    "https://ik.imagekit.io/xu0yqqzly/tr:w-1200,q-75,f-mp4,vc-h264/77.mp4",
    "images/WebsiteLandscape.mp4",
  ]) {
    videoEvents.get(activeVideo).ended();
    await Promise.resolve();
    activeVideo = activeVideo === video ? standbyVideo : video;
    assert.equal(activeVideo.sourcePath, expected);
  }

  viewportWidth = 390;
  windowEvents.resize();
  assert.equal(activeVideo.sourcePath, "images/WebsiteVertical.mp4");
  videoEvents.get(activeVideo).ended();
  await Promise.resolve();
  activeVideo = activeVideo === video ? standbyVideo : video;
  assert.equal(activeVideo.sourcePath, "https://ik.imagekit.io/xu0yqqzly/tr:w-800,q-75,f-mp4,vc-h264/33.mp4");
});

test("expedition cards show the correct order, dates and actions", () => {
  for (const file of [
    "index.html",
    "tours/index.html",
    "tours/ladhak-expedition/index.html",
    "tours/himalayan-expedition/index.html",
    "tours/java-expedition/index.html",
  ]) {
    const html = read(file);
    const cards = [...html.matchAll(/<div class="tour-title h5">([^<]+)<\/div>([\s\S]*?)<div class="content-bottom">/g)];
    assert.ok(cards.length >= 2, file);
    assert.equal(cards[0][1], "Java Expedition", file);
    assert.match(cards[0][2], /Batch 1: Apr 1 - 11, 2027<br>Batch 2: Apr 12 - 22, 2027/);
    assert.match(cards[0][2], /href="tours\/java-expedition\/index\.html" class="tf-btn register-account primary hover-1 d-inline-flex align-items-center gap-2">Book Now/);
    assert.equal(cards.at(-1)[1], "South-India Expedition", file);
    assert.match(cards.at(-1)[2], /COMING SOON - Dec 2027/);
    assert.match(cards.at(-1)[2], /<button[^>]*>Register Interest/);
  }
});

test("Java expedition images open the detail page from both tour sections", () => {
  for (const file of ["index.html", "tours/index.html"]) {
    const html = read(file);
    assert.match(
      html,
      /<a href="tours\/java-expedition\/index\.html" class="images-group img-style" aria-label="View Java Expedition">[\s\S]*?<img\b[\s\S]*?<\/a>/,
      file,
    );
  }
});

test("Java motorcycle carousel arrows wrap at both ends", () => {
  const html = read("tours/java-expedition/index.html");
  assert.match(html, /direction > 0 && currentScroll >= maxScroll - 2\)\s*\{\s*target = 0;/);
  assert.match(html, /direction < 0 && currentScroll <= 2\)\s*\{\s*target = maxScroll;/);
  assert.match(html, /track\.scrollTo\(\{ left: target, behavior: "smooth" \}\)/);
});

test("Java expedition provides both complete batch itineraries", () => {
  const html = read("tours/java-expedition/index.html");
  assert.match(html, /Java Expedition \| Ride Beyond the Ordinary/);
  assert.match(html, /11 Days \/ 10 Nights/);
  assert.match(html, /id="java-batch-1" value="batch-1"[^>]* checked/);
  assert.match(html, /id="java-batch-2" value="batch-2"/);
  assert.match(html, /class="java-route-options">[\s\S]*?class="java-route-card" for="java-batch-1"[\s\S]*?batch1\.jpg[\s\S]*?Bali &rarr; Yogyakarta[\s\S]*?class="java-route-card" for="java-batch-2"[\s\S]*?batch2\.jpg[\s\S]*?Yogyakarta &rarr; Bali[\s\S]*?<\/div>\s*<div class="property-calendar">[\s\S]*?id="daysGridCustom"[\s\S]*?<ul class="tour-plan-list" id="java-route-1"/);
  const brochureRoutes = [...html.matchAll(/<input\b[^>]*name="preferred_routes"[^>]*>/g)].map(([tag]) => tag);
  assert.equal(brochureRoutes.length, 2);
  assert.ok(brochureRoutes.every((tag) => /\btype="radio"/.test(tag)));
  assert.match(html, /class="form-wg group-ip java-primary-fields"/);
  assert.doesNotMatch(html, /Batch [12]: .*Apr \d+ - \d+, 2027<\/label>/);
  assert.doesNotMatch(html, />Calendar<\/div>|Select a batch above to see its expedition dates\./);

  const routes = [1, 2].map((batch) => {
    const match = html.match(new RegExp(`<ul class="tour-plan-list" id="java-route-${batch}"[^>]*>([\\s\\S]*?)</ul>`));
    assert.ok(match, `Missing batch ${batch} itinerary`);
    const days = [...match[1].matchAll(/<div class="title-plan h5">Day (\d+): ([^<]+)<\/div>/g)];
    assert.deepEqual(days.map((day) => Number(day[1])), Array.from({ length: 11 }, (_, i) => i + 1));
    return days.map((day) => day[2]);
  });
  assert.match(routes[0][0], /Denpasar/);
  assert.match(routes[0][10], /Yogyakarta/);
  assert.match(routes[1][0], /Yogyakarta/);
  assert.match(routes[1][10], /Denpasar/);
  assert.match(routes[0][8], /Pacitan to Jomblang Cave/);
  assert.match(routes[1][8], /Mount Ijen rest/);
});

test("Java expedition displays motorcycle photos and offers four brochure ride choices", () => {
  const html = read("tours/java-expedition/index.html");
  const includedIndex = html.indexOf("What is included: The Arsenal");
  const showcaseIndex = html.indexOf('class="box-property-detail property-feature java-bike-showcase"');
  const excludedIndex = html.indexOf('id="java-exclusions"');
  assert.ok(includedIndex >= 0 && includedIndex < showcaseIndex && showcaseIndex < excludedIndex);

  const showcase = html.slice(showcaseIndex, excludedIndex);
  assert.match(showcase, /Find Your Perfect Ride!/);
  assert.doesNotMatch(showcase, /<input\b/);
  assert.match(html, /\.java-bike-display-card--contain \.java-bike-display-card__image img\s*\{\s*object-fit: contain;/);
  assert.match(html, /\.java-bike-display-card__name\s*\{\s*display: block/);
  assert.match(html, /\.java-bike-display-card__name\s*\{[^}]*background: var\(--primary-color\);[^}]*color: var\(--white\);/);
  for (const [image, name] of [
    ["hondacrf150.jpeg", "Honda CRF 150CC"],
    ["yamahawr155.jpeg", "Yamaha WR 155CC"],
    ["honda150cc.jpeg", "Honda CB 150CC"],
    ["kawsakiklx150.jpeg", "Kawasaki KLX 150CC"],
  ]) {
    assert.ok(showcase.includes(image), `Missing display image ${image}`);
    assert.ok(showcase.includes(name), `Missing display name ${name}`);
    const imageIndex = showcase.indexOf(image);
    const nameIndex = showcase.indexOf(`<span class="java-bike-display-card__name">${name}</span>`);
    assert.ok(nameIndex > imageIndex, `Display name ${name} should follow its image`);
  }
  assert.match(showcase, /java-bike-display-card java-bike-display-card--contain">[\s\S]*?honda150cc\.jpeg/);

  const brochureForm = html.match(/<form id="brochureRequestForm">([\s\S]*?)<\/form>/)[1];
  const motorcycleInputs = [...brochureForm.matchAll(/<input\b[^>]*name="motorcycle"[^>]*>/g)]
    .map(([tag]) => tag);
  assert.deepEqual(motorcycleInputs.map((tag) => tag.match(/value="([^"]+)"/)[1]), [
    "honda-crf-150cc", "yamaha-wr-155cc", "honda-cb-150cc", "kawasaki-klx-150cc",
  ]);
  assert.ok(motorcycleInputs.every((tag) => /\brequired\b/.test(tag)));
});

test("Java calendar follows batch selection across load and resize", () => {
  const html = read("tours/java-expedition/index.html");
  const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    .find((match) => match[1].includes("function getJavaBatchDateRange"))[1];
  const radios = [...html.matchAll(/<input\b(?=[^>]*type="radio")(?=[^>]*name="java-route")[^>]*>/g)].map(([tag]) => ({
    dataset: {
      start: tag.match(/data-start="([^"]+)"/)[1],
      end: tag.match(/data-end="([^"]+)"/)[1],
    },
    checked: /\schecked(?:\s|>)/.test(tag),
    addEventListener(event, callback) { this[event] = callback; },
  }));
  assert.equal(radios.length, 2);

  const grid = {
    children: [],
    style: {},
    set innerHTML(value) { this.children = []; },
    appendChild(cell) { this.children.push(cell); },
  };
  const elements = {
    daysGridCustom: grid,
    monthYearCustom: {},
    prevMonthBtn: {},
    nextMonthBtn: {},
  };
  const documentEvents = {};
  const windowEvents = {};
  const document = {
    activeElement: null,
    getElementById: (id) => elements[id] || null,
    querySelector: (selector) => selector === 'input[name="java-route"]:checked'
      ? radios.find((radio) => radio.checked) : null,
    querySelectorAll: () => radios,
    createElement: () => {
      const classes = new Set();
      return { classes, classList: { add: (...names) => names.forEach((name) => classes.add(name)) } };
    },
    addEventListener: (event, callback) => { documentEvents[event] = callback; },
  };
  const window = {
    innerWidth: 1200,
    matchMedia: () => ({ matches: window.innerWidth < 768 }),
    addEventListener: (event, callback) => { windowEvents[event] = callback; },
  };
  vm.runInNewContext(script.slice(0, script.indexOf("function getShareableUrl")), {
    document, window, setTimeout: () => {},
  });
  documentEvents.DOMContentLoaded();

  function assertCalendar(start, end) {
    assert.equal(elements.monthYearCustom.textContent, "April 2027");
    const selected = grid.children.filter((cell) => cell.classes.has("selected-range"));
    const day = (cell) => Number(cell.innerHTML.match(/class="day-number">(\d+)/)[1]);
    assert.deepEqual(selected.map(day), Array.from({ length: 11 }, (_, i) => start + i));
    assert.deepEqual(selected.filter((cell) => cell.classes.has("selected-start")).map(day), [start]);
    assert.deepEqual(selected.filter((cell) => cell.classes.has("selected-end")).map(day), [end]);
    assert.equal(elements.prevMonthBtn.disabled, true);
    assert.equal(elements.nextMonthBtn.disabled, true);
  }

  assertCalendar(1, 11);
  radios[0].checked = false;
  radios[1].checked = true;
  radios[1].change();
  assertCalendar(12, 22);
  windowEvents.load();
  window.innerWidth = 375;
  windowEvents.resize();
  assertCalendar(12, 22);
  radios[0].checked = true;
  radios[1].checked = false;
  radios[0].change();
  assertCalendar(1, 11);
});

test("Java itinerary video follows the expanded day and responsive layout", async () => {
  const html = read("tours/java-expedition/index.html");
  const dayVideos = [
    "https://ik.imagekit.io/xu0yqqzly/airport.mp4",
    "https://ik.imagekit.io/xu0yqqzly/tr:w-800,q-75,f-mp4,vc-h264/77.mp4",
    "https://ik.imagekit.io/xu0yqqzly/tr:w-800,q-75,f-mp4,vc-h264/33.mp4",
  ];
  const assignments = [
    [1, 1, dayVideos[0]],
    [1, 2, dayVideos[1]],
    [1, 3, dayVideos[2]],
    [1, 11, dayVideos[0]],
    [2, 11, dayVideos[0]],
    [2, 10, dayVideos[1]],
    [2, 9, dayVideos[2]],
  ];
  for (const [batch, day, video] of assignments) {
    assert.ok(html.includes(`id="batch-${batch}-day-${day}" data-bs-parent="#java-route-${batch}" data-video-src="${video}"`));
  }
  assert.doesNotMatch(html, /id="batch-2-day-[123]"[^>]*data-video-src=/);
  assert.doesNotMatch(html, /\.tour-plan-item > #tourInfoVideo\s*\{[^}]*height:/s);
  assert.doesNotMatch(html.match(/<video id="tourInfoVideoPlayer"[^>]*>/)[0], /\bcontrols\b/);
  const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    .find((match) => match[1].includes("function initJavaItineraryVideo"))[1];
  const eventTarget = () => ({
    events: {},
    addEventListener(event, callback) { this.events[event] = callback; },
  });
  const panels = Array.from({ length: 3 }, (_, index) => ({
    ...eventTarget(),
    dataset: { videoSrc: dayVideos[index] },
    classList: { contains: () => false },
    insertAdjacentElement(position, element) {
      panels.forEach((panel) => { panel.nextElementSibling = null; });
      this.nextElementSibling = element;
      element.parentElement = this;
    },
  }));
  const radios = [eventTarget(), eventTarget()];
  const card = {};
  const container = {
    hidden: true,
    parentElement: card,
  };
  const status = { hidden: true };
  const fallback = { hidden: true };
  const retry = { ...eventTarget(), hidden: true };
  let playbackFails = false;
  const video = {
    ...eventTarget(),
    dataset: { desktopSrc: "landscape.mp4", mobileSrc: "vertical.mp4" },
    getAttribute: () => video.src,
    setAttribute: (name, value) => { video.src = value; },
    load() {},
    play() {
      video.plays = (video.plays || 0) + 1;
      return playbackFails ? Promise.reject(new Error("Autoplay blocked")) : Promise.resolve();
    },
    pause() { video.pauses = (video.pauses || 0) + 1; },
  };
  const elements = {
    tourInfoCard: card,
    tourInfoVideo: container,
    tourInfoVideoPlayer: video,
    tourInfoVideoFallback: fallback,
    tourInfoVideoStatus: status,
    tourInfoVideoRetry: retry,
    "java-route-1": { contains: (panel) => panels.slice(0, 2).includes(panel) },
    "java-route-2": { contains: (panel) => panel === panels[2] },
  };
  let selectedBatch = "batch-1";
  const document = {
    getElementById: (id) => elements[id],
    querySelector: () => ({ value: selectedBatch }),
    querySelectorAll: (selector) => selector.includes(".plan-content") ? panels : radios,
  };
  let width = 1400;
  const window = {
    ...eventTarget(),
    matchMedia: (query) => ({ matches: query.includes("min-width") ? width >= 1200 : width <= 991 }),
  };
  const init = script.slice(script.indexOf("function initJavaItineraryVideo"), script.indexOf("function isMobileCalendarView"));
  vm.runInNewContext(init + "\ninitJavaItineraryVideo();", { document, window, console: { warn() {} } });

  panels[0].events["show.bs.collapse"]();
  assert.equal(container.hidden, false);
  assert.equal(video.src, dayVideos[0]);
  assert.equal(video.plays, 1);
  panels[1].events["show.bs.collapse"]();
  panels[0].events["hide.bs.collapse"]();
  assert.equal(container.hidden, false);
  assert.equal(video.src, dayVideos[1]);
  assert.equal(video.plays, 2);

  width = 900;
  window.events.resize();
  assert.equal(video.src, dayVideos[1]);
  assert.equal(container.parentElement, panels[1]);
  selectedBatch = "batch-2";
  radios[1].events.change();
  assert.equal(container.hidden, true);
  assert.equal(video.pauses, 1);
  panels[2].events["show.bs.collapse"]();
  assert.equal(container.hidden, false);
  assert.equal(container.parentElement, panels[2]);
  assert.equal(video.src, dayVideos[2]);
  width = 1200;
  window.events.resize();
  assert.equal(container.parentElement, panels[2]);
  assert.equal(video.src, dayVideos[2]);
  panels[2].events["hide.bs.collapse"]();
  assert.equal(container.hidden, true);
  playbackFails = true;
  panels[2].events["show.bs.collapse"]();
  await Promise.resolve();
  assert.equal(fallback.hidden, false);
  assert.equal(retry.hidden, false);
  assert.match(status.textContent, /could not play automatically/);
  playbackFails = false;
  retry.events.click();
  assert.equal(fallback.hidden, true);
});

test("internal HTML URLs respect the base path", () => {
  for (const file of htmlFiles()) {
    const html = fs.readFileSync(file, "utf8").replace(/<base[^>]*>/g, "");
    assert.doesNotMatch(html, /\b(?:href|src|action)=["']\/(?!\/)/, file);
    for (const match of html.matchAll(/srcset="([^"]*)"/g)) {
      assert.doesNotMatch(match[1], /(^|,\s*)\/(?!\/)/, file);
    }
    for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
      if (!/type=["']application\/ld\+json/.test(match[1])) {
        new vm.Script(match[2], { filename: file });
      }
    }
  }
  assert.match(read("js/shared-footer.js"), /new URL\('footer\.html[^']*', document\.baseURI\)/);
});
