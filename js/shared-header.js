(function () {
  "use strict";

  function getSharedHeaderHtml() {
    var urls = ["/header.html?v=20260728-4", "/header.html", "header.html?v=20260728-4", "header.html"];

    for (var i = 0; i < urls.length; i += 1) {
      try {
        var request = new XMLHttpRequest();
        request.open("GET", urls[i], false);
        request.send(null);

        if (request.status >= 200 && request.status < 300 && request.responseText) {
          return request.responseText;
        }
      } catch (error) {
        // Try next URL fallback.
      }
    }

    return "";
  }

  function parseHeaderNode(html) {
    if (!html) return null;

    var parser = new DOMParser();
    var doc = parser.parseFromString(html, "text/html");
    return doc.querySelector("header#header");
  }

  function injectSharedHeader() {
    var mountNode = document.getElementById("shared-header");
    if (!mountNode) return;

    var headerMarkup = getSharedHeaderHtml();
    if (!headerMarkup) return;

    var sharedHeader = parseHeaderNode(headerMarkup);
    if (!sharedHeader) return;

    mountNode.replaceWith(sharedHeader);
  }

  injectSharedHeader();
})();
