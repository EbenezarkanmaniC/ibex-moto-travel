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

    const location = new URL(basePath + "tours/south-india/index.html", origin);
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
      main.indexOf("const isSouthIndiaExpedition"),
      main.indexOf("const tour_data_detail"),
    );
    vm.runInContext(dates + "\nvar range = getFixedTourDateRange();", context);
    assert.equal(context.range.start.getFullYear(), 2027);
    assert.equal(context.range.start.getMonth(), 1);
    assert.equal(context.range.start.getDate(), 25);
    assert.equal(context.range.end.getMonth(), 2);
    assert.equal(context.range.end.getDate(), 11);

    const destinations = ["./", "about/", "tours/south-india/", "journal/", "https://example.com/"];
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
      ? ["index.html", "aboutus.html", "tours/south-india/index.html", "bloggrid.html", "https://example.com/"]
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
      ["tours/south-india-expedition", "tours/south-india/index.html"],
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
