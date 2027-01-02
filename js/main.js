/**
  * preloadRemove
  * backToTopProgress
  * breadcrumbDynamic
  * handleHeaderScroll
  * autoPopupInit
  * mobileMenuToggle
  * mobileSubmenuLevel1
  * mobileSubmenuLevel2
  * activeMenu
  * wishlistToggle
  * filterWishlist
  * likeUnlike
  * setActiveMenu
  * formSearchSubmit
  * initRangeSlider
  * peopleTourWidget
*/

(function ($) {
  "use strict";

  // Single source of truth for all lead webhook submissions.
  var DEFAULT_LEAD_WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbz_RcCa4Baca_YqyjubQQZmKkh5NDQ06oGiYdlNzQLM_EpZR3qo55eGFMznSoS-Toz-/exec";
  window.BOOKING_WEBHOOK_URL = (window.BOOKING_WEBHOOK_URL || DEFAULT_LEAD_WEBHOOK_URL).trim();
  window.REGISTER_INTEREST_WEBHOOK_URL = (window.REGISTER_INTEREST_WEBHOOK_URL || window.BOOKING_WEBHOOK_URL).trim();

  var ROUTE_PAGE_MAP = {
    "/": "index.html",
    "/about": "aboutus.html",
    "/contact": "contact/index.html",
    "/tours": "tours/index.html",
    "/tours/ladhak-expedition": "tours/ladhak-expedition/index.html",
    "/tours/south-india": "tours/index.html",
    "/tours/south-india/index.html": "tours/index.html",
    "/tours/south-india-expedition": "tours/index.html",
    "/tours/java-expedition": "tours/java-expedition/index.html",
    "/tours/java-expedition/index.html": "tours/java-expedition/index.html",
    "/tours/himalayan-expedition": "tours/ladhak-expedition/index.html",
    "/gallery": "gallery.html",
    "/gallery.html": "gallery.html",
    "/journal": "bloggrid.html",
    "/journal/our-experience-in-ladakh": "journal/our-experience-in-ladakh/index.html",
    "/journal/timing-the-mountains": "journal/timing-the-mountains/index.html",
    "/journal/riding-two-up-guide": "journal/riding-two-up-guide/index.html",
    "/journal/best-motorcycles-ladakh-expedition": "journal/best-motorcycles-ladakh-expedition/index.html",
    "/journal/acclimatization-at-high-altitude": "journal/acclimatization-at-high-altitude/index.html",
    "/journal/essential-gear-ladakh-motorcycle-trip": "journal/essential-gear-ladakh-motorcycle-trip/index.html",
    "/journal/manali-leh-vs-srinagar-leh": "journal/manali-leh-vs-srinagar-leh/index.html",
  };

  var normalizePathname = function (pathname) {
    var path = new URL(pathname || "/", document.baseURI).pathname;
    var basePath = new URL(document.baseURI).pathname;
    if (basePath !== "/" && path.indexOf(basePath) === 0) {
      path = "/" + path.slice(basePath.length);
    }
    return path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;
  };

  var getCanonicalPageName = function (pathname) {
    var normalizedPath = normalizePathname(pathname || window.location.pathname);
    var mappedPage = ROUTE_PAGE_MAP[normalizedPath];

    if (mappedPage) {
      if (
        mappedPage === "tours/ladhak-expedition/index.html" ||
        mappedPage === "tours/java-expedition/index.html"
      ) {
        return "toursingle1.html";
      }

      return mappedPage;
    }

    var parts = normalizedPath.split("/").filter(Boolean);
    return parts.length ? parts[parts.length - 1] : "index.html";
  };

  var getActiveRouteKey = function (pathname) {
    var normalizedPath = normalizePathname(pathname || window.location.pathname);
    var pathKey = normalizedPath.replace(/^\/+/, "");
    var mappedPage = ROUTE_PAGE_MAP[normalizedPath];

    var baseName = pathKey.split("/").filter(Boolean).pop() || "";

    if (normalizedPath === "/" || pathKey === "index.html") {
      return "/";
    }

    if (
      normalizedPath === "/about" ||
      pathKey === "aboutus.html" ||
      pathKey === "about/index.html" ||
      baseName === "aboutus.html"
    ) {
      return "/about";
    }

    if (
      normalizedPath === "/contact" ||
      pathKey === "contactus.html" ||
      pathKey === "contact/index.html" ||
      baseName === "contactus.html"
    ) {
      return "/contact";
    }

    if (normalizedPath === "/gallery" || pathKey === "gallery.html" || mappedPage === "gallery.html") {
      return "/gallery";
    }

    if (
      normalizedPath === "/tours" ||
      pathKey === "liststylefullwidth.html" ||
      pathKey === "toursingle1.html" ||
      pathKey === "tours/index.html" ||
      pathKey === "tours/ladhak-expedition/index.html" ||
      pathKey.indexOf("tours/") === 0 ||
      baseName === "liststylefullwidth.html" ||
      baseName === "toursingle1.html" ||
      baseName === "index.html" && pathKey.indexOf("tours/") === 0 ||
      mappedPage === "contactus.html" ||
      mappedPage === "contact/index.html" ||
      mappedPage === "liststylefullwidth.html" ||
      mappedPage === "tours/index.html" ||
      mappedPage === "tours/ladhak-expedition/index.html" ||
      mappedPage === "toursingle1.html"
    ) {
      return "/tours";
    }

    if (
      normalizedPath === "/journal" ||
      pathKey === "bloggrid.html" ||
      baseName === "bloggrid.html" ||
      baseName.indexOf("blogdetail") === 0 ||
      pathKey.indexOf("journal/") === 0 ||
      mappedPage === "bloggrid.html" ||
      mappedPage === "bloggrid/index.html"
    ) {
      return "/journal";
    }

    if (normalizedPath === "/" || mappedPage === "index.html") {
      return "/";
    }

    return normalizedPath;
  };

  var getLinkPageName = function (href) {
    if (!href || href.indexOf("#") === 0 || href.indexOf("javascript:") === 0) {
      return "";
    }

    return getActiveRouteKey(href);
  };

  var setFaviconForCurrentHost = function () {
    var faviconHref = new URL("images/logo/logo-146.png?v=20260719-1", document.baseURI).href;

    var ensureLink = function (rel, extraAttrs) {
      var selector = 'link[rel="' + rel + '"]';
      var link = document.querySelector(selector);

      if (!link) {
        link = document.createElement("link");
        link.setAttribute("rel", rel);
        document.head.appendChild(link);
      }

      link.setAttribute("href", faviconHref);
      if (extraAttrs) {
        Object.keys(extraAttrs).forEach(function (key) {
          link.setAttribute(key, extraAttrs[key]);
        });
      }
    };

    ensureLink("icon", { type: "image/png", sizes: "146x122" });
    ensureLink("shortcut icon");
    ensureLink("apple-touch-icon");
  };

  setFaviconForCurrentHost();

  var forcePageTopOnLoad = function () {
    var hasHashTarget = function () {
      return !!window.location.hash;
    };

    var shouldForceTop = function () {
      if (hasHashTarget()) return false;

      var navEntries = window.performance && typeof window.performance.getEntriesByType === "function"
        ? window.performance.getEntriesByType("navigation")
        : [];
      var navType = navEntries.length ? navEntries[0].type : "";

      // Keep scroll reset for refresh/back-forward behavior without breaking hash links.
      return navType === "reload" || navType === "back_forward";
    };

    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }

    if (shouldForceTop()) {
      window.scrollTo(0, 0);
    }

    $(window).on("load pageshow", function () {
      if (shouldForceTop()) {
        window.scrollTo(0, 0);
      }
    });
  };

  var refreshPageOnFormSubmit = function () {
    document.addEventListener("submit", function (event) {
      var form = event.target;
      if (!(form instanceof HTMLFormElement)) return;

      // Skip forms that are not intended for real navigation/submission.
      var action = (form.getAttribute("action") || "").trim();
      if (!action || action === "#") {
        return;
      }

      if (typeof form.checkValidity === "function" && !form.checkValidity()) {
        return;
      }

      setTimeout(function () {
        if (event.defaultPrevented) {
          return;
        }

        if (document.visibilityState === "visible") {
          window.location.reload();
        }
      }, 2000);
    });
  };

  var applyLocalRouteFallback = function () {
    var isLocalPreview =
      window.location.protocol === "file:" ||
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";

    var isGithubPages = /\.github\.io$/i.test(window.location.hostname);

    if (!isLocalPreview && !isGithubPages) return;

    var toLocalHref = function (href) {
      if (!href || href.indexOf("#") === 0 || href.indexOf("//") === 0) {
        return href;
      }
      var url = new URL(href, document.baseURI);
      if (url.origin !== window.location.origin) return href;

      var hash = "";
      var query = "";
      var pathOnly = href;

      var hashIndex = pathOnly.indexOf("#");
      if (hashIndex !== -1) {
        hash = pathOnly.slice(hashIndex);
        pathOnly = pathOnly.slice(0, hashIndex);
      }

      var queryIndex = pathOnly.indexOf("?");
      if (queryIndex !== -1) {
        query = pathOnly.slice(queryIndex);
        pathOnly = pathOnly.slice(0, queryIndex);
      }

      var mapped = ROUTE_PAGE_MAP[normalizePathname(pathOnly)];
      return mapped ? mapped + query + hash : href;
    };

    var remapAnchors = function () {
      document.querySelectorAll('a[href]').forEach(function (anchor) {
        var mappedHref = toLocalHref(anchor.getAttribute("href"));
        if (mappedHref && mappedHref !== anchor.getAttribute("href")) {
          anchor.setAttribute("href", mappedHref);
        }
      });
    };

    remapAnchors();

    // Shared footer links are injected after initial DOM ready.
    window.setTimeout(remapAnchors, 0);
    window.setTimeout(remapAnchors, 800);

    // Safety net for any links injected later.
    document.addEventListener("click", function (event) {
      var anchor = event.target.closest('a[href]');
      if (!anchor) return;

      var href = anchor.getAttribute("href") || "";
      if (href.startsWith("//")) return;

      var mappedHref = toLocalHref(href);
      if (mappedHref && mappedHref !== href) {
        anchor.setAttribute("href", mappedHref);
      }
    });
  };

  var optimizeMediaLoading = function () {
    var eagerZoneSelectors = [
      ".preload",
      "header",
      ".flat-slider",
      ".tf-vacation-hero",
      ".flat-map",
      ".wg-form-contact",
      ".blog-detail-main",
    ];

    var isInEagerZone = function (element) {
      return eagerZoneSelectors.some(function (selector) {
        return !!element.closest(selector);
      });
    };

    var isLikelyAboveFold = function (element, index) {
      if (isInEagerZone(element)) return true;

      if (index < 3) return true;

      // Avoid layout-thrashing geometric reads during startup.
      return element.getAttribute("fetchpriority") === "high";
    };

    var images = Array.from(document.querySelectorAll("img"));
    var imageAboveFoldMap = images.map(function (image, index) {
      if (image.closest("noscript")) return false;
      return isLikelyAboveFold(image, index);
    });

    images.forEach(function (image, index) {
      var applyImageIntrinsicSize = function (imgEl) {
        if (!imgEl.getAttribute("width") && imgEl.naturalWidth) {
          imgEl.setAttribute("width", String(imgEl.naturalWidth));
        }
        if (!imgEl.getAttribute("height") && imgEl.naturalHeight) {
          imgEl.setAttribute("height", String(imgEl.naturalHeight));
        }
      };

      if (!image.getAttribute("decoding")) {
        image.setAttribute("decoding", "async");
      }

      if (!image.getAttribute("fetchpriority") && index === 0) {
        image.setAttribute("fetchpriority", "high");
      }

      if (image.closest("noscript")) return;

      if (!image.getAttribute("loading")) {
        image.setAttribute(
          "loading",
          imageAboveFoldMap[index] ? "eager" : "lazy",
        );
      }

      if (image.complete) {
        applyImageIntrinsicSize(image);
      } else {
        image.addEventListener("load", function () {
          applyImageIntrinsicSize(image);
        }, { once: true });
      }
    });

    var iframes = Array.from(document.querySelectorAll("iframe"));
    var iframeAboveFoldMap = iframes.map(function (frame, index) {
      return isLikelyAboveFold(frame, index);
    });

    iframes.forEach(function (frame, index) {
      if (!frame.getAttribute("loading")) {
        frame.setAttribute(
          "loading",
          iframeAboveFoldMap[index] ? "eager" : "lazy",
        );
      }

      if (!frame.getAttribute("referrerpolicy")) {
        frame.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
      }
    });

    var videos = Array.from(document.querySelectorAll("video"));
    var videoAboveFoldMap = videos.map(function (video, index) {
      return isLikelyAboveFold(video, index);
    });

    videos.forEach(function (video, index) {
      var applyVideoIntrinsicSize = function (videoEl) {
        if (!videoEl.getAttribute("width") && videoEl.videoWidth) {
          videoEl.setAttribute("width", String(videoEl.videoWidth));
        }
        if (!videoEl.getAttribute("height") && videoEl.videoHeight) {
          videoEl.setAttribute("height", String(videoEl.videoHeight));
        }
      };

      if (!video.getAttribute("playsinline")) {
        video.setAttribute("playsinline", "");
      }

      if (!video.getAttribute("preload")) {
        video.setAttribute(
          "preload",
          videoAboveFoldMap[index] ? "metadata" : "none",
        );
      }

      if (video.readyState >= 1) {
        applyVideoIntrinsicSize(video);
      } else {
        video.addEventListener("loadedmetadata", function () {
          applyVideoIntrinsicSize(video);
        }, { once: true });
      }
    });
  };

  var enableSamePageHashNavigation = function () {
    document.addEventListener("click", function (event) {
      var anchor = event.target.closest('a[href^="#"]');
      if (!anchor) return;

      var href = anchor.getAttribute("href") || "";
      if (href.length <= 1 || href === "#") return;

      // Keep Bootstrap-driven controls (collapse, modals, tabs) untouched.
      if (anchor.hasAttribute("data-bs-toggle")) return;

      var target = document.querySelector(href);
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });

      if (window.history && typeof window.history.replaceState === "function") {
        window.history.replaceState(null, "", href);
      }
    });
  };

  var normalizeActionHashLinks = function () {
    var pathWithQuery = window.location.pathname + (window.location.search || "");

    document.querySelectorAll('a.action-btn[href^="#"]').forEach(function (anchor) {
      if (anchor.hasAttribute("data-bs-toggle")) return;

      var href = anchor.getAttribute("href") || "";
      if (href.length <= 1 || href === "#") return;

      anchor.setAttribute("href", pathWithQuery + href);
    });
  };

  var ensureHeroVideoPlayback = function () {
    var heroVideo = document.querySelector(".hero .hero-video");
    if (!heroVideo) return;

    heroVideo.setAttribute("muted", "");
    heroVideo.muted = true;
    heroVideo.setAttribute("playsinline", "");
    heroVideo.playsInline = true;
    heroVideo.setAttribute("autoplay", "");

    var getActiveHeroVideo = function () {
      return document.querySelector(".hero .hero-video.is-active, .hero .hero-video-buffer.is-active") || heroVideo;
    };

    var tryPlay = function () {
      var activeHeroVideo = getActiveHeroVideo();
      var playPromise = activeHeroVideo.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(function () {
          // Ignore autoplay rejection; next user interaction handler will retry.
        });
      }
    };

    if (heroVideo.readyState >= 2) {
      tryPlay();
    } else {
      heroVideo.addEventListener("loadeddata", tryPlay, { once: true });
      heroVideo.addEventListener("canplay", tryPlay, { once: true });
    }

    // Some mobile browsers require a user gesture before playback can begin.
    document.addEventListener("touchstart", tryPlay, { once: true, passive: true });
    document.addEventListener("click", tryPlay, { once: true });

    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible" && getActiveHeroVideo().paused) {
        tryPlay();
      }
    });
  };

  var preloadRemove = function () {
    var $preload = $('.preload');

    setTimeout(function () {
        $preload.css({
            transition: 'opacity 0.4s ease',
            opacity: '0'
        });

        setTimeout(function () {
            $preload.remove();
        }, 400);
    }, 400);
  };

  var backToTopProgress = function () {
    var $gotop = $("#backtotop");
    var $border = $(".border-progress");

    var ticking = false;
    var onScrollFrame = function () {
      var scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      var borderAngle = (scrollPercent / 100) * 360;

      if ($border.length) {
        $border.css("--progress-angle", borderAngle + "deg");
      }

      if (scrollTop > 100) {
        $gotop.addClass("show");
      } else {
        $gotop.removeClass("show");
      }

      ticking = false;
    };

    window.addEventListener("scroll", function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(onScrollFrame);
      }
    }, { passive: true });

    onScrollFrame();

    $gotop.on("click", function () {
        $("html, body").animate({
            scrollTop: 0
        }, 600);
    });
  };

  var breadcrumbDynamic = function () {
    var $breadcrumbContainers = $(".breadcrumb-dynamic");
    if (!$breadcrumbContainers.length) return;

    var path = normalizePathname(window.location.pathname);
    var parts = path.split("/").filter(Boolean);

    var capitalizeWords = function (str) {
        return str
            .split(" ")
            .map(function (w) {
                return w.charAt(0).toUpperCase() + w.slice(1);
            })
            .join(" ");
    };

    var breadcrumbHTML = '<a class="breadcrumb-item" href="index.html">Home</a>';

    $.each(parts, function (index, part) {
        var isLast = index === parts.length - 1;
        var name = capitalizeWords(part.replace(".html", "").replace(/-/g, " "));

        if (!isLast) {
            breadcrumbHTML += '<div class="breadcrumb-item dot"><span class="icon-CaretRight"></span></div>';
            breadcrumbHTML += '<a class="breadcrumb-item" href="' + part + '">' + name + "</a>";
        } else {
            breadcrumbHTML += '<div class="breadcrumb-item dot"><span class="icon-CaretRight"></span></div>';
            breadcrumbHTML += '<div class="breadcrumb-item current">' + name + "</div>";
        }
    });

    $breadcrumbContainers.each(function () {
        $(this).html(breadcrumbHTML);
    });
  };

  var handleHeaderScroll = function () {
    var $header = $("#header");
    if (!$header.length) return;

    var ticking = false;
    var onScrollFrame = function () {
      var scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;

      if (scrollTop > 50) {
        $header.addClass("scrolled");
      } else {
        $header.removeClass("scrolled");
      }

      ticking = false;
    };

    window.addEventListener("scroll", function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(onScrollFrame);
      }
    }, { passive: true });

    onScrollFrame();
  };

  var autoPopupInit = function () {
    var $autoPopupEl = $(".auto-popup");
    if (!$autoPopupEl.length) return;

    var pageKey = "autoPopupHidden_" + window.location.pathname;
    var showPopup = sessionStorage.getItem(pageKey);

    if (showPopup !== "true") {
        setTimeout(function () {
            var modal = new bootstrap.Modal($autoPopupEl[0]);
            modal.show();
        }, 3000);
    }

    var $hideBtn = $(".close-modal");
    if ($hideBtn.length) {
        $hideBtn.on("click", function () {
            sessionStorage.setItem(pageKey, "true");
        });
    }
  };

  var mobileMenuToggle = function () {
    var $toggleBtn = $(".toggle-mobile");
    var $menu = $(".mobile-menu");
    var $overlay = $(".overlay");
    var $closeBtn = $(".close-btn");

    if (!$toggleBtn.length || !$menu.length || !$overlay.length) return;

    var openMenu = function () {
      $menu.addClass("active");
      $overlay.addClass("active");
      $closeBtn.addClass("active");
    };

    var closeMenu = function () {
      $menu.removeClass("active");
      $overlay.removeClass("active");
      $closeBtn.removeClass("active");
    };

    $toggleBtn.on("click", openMenu);
    $overlay.on("click", closeMenu);

    if ($closeBtn.length) {
      $closeBtn.on("click", closeMenu);
    }

    $menu.find("a").on("click", closeMenu);
  };

  var mobileSubmenuLevel1 = function () {
      $(".mobile-dropdown").on("click", function (e) {
          var $parent = $(this).parent();
          var $subMenu = $parent.find(".mb-sub-menu").first();

        if (!$subMenu.length) return;

        e.preventDefault();

        $(".nav-item.active").each(function () {
          if (!$(this).is($parent)) {
            $(this).removeClass("active");
          }
        });

        $parent.toggleClass("active");
      });
  };

  var mobileSubmenuLevel2 = function () {
      $(".sub-link.has-sub").on("click", function (e) {
          e.preventDefault();

          var $parent = $(this).closest(".sub-item");
          var $subSubMenu = $parent.find(".mb-sub-sub-menu").first();

          if ($subSubMenu.length) {
              $parent.closest(".mb-sub-menu").find(".sub-item.open").each(function () {
                  if (!$(this).is($parent)) {
                      $(this).removeClass("open");
                      $(this).find(".mb-sub-sub-menu").first().css("display", "none");
                  }
              });

              var isOpen = $parent.toggleClass("open").hasClass("open");
              $subSubMenu.css("display", isOpen ? "flex" : "none");
          }
      });
  };

  var activeMenu = function () {
    var list = $(".toolbar-item");

    list.on("click", function () {
        list.removeClass("active");
        $(this).addClass("active");
    });
  };

  var wishlistToggle = function () {
      var wishlistBtns = $(".btn-wished");

      wishlistBtns.on("click", function () {
          $(this).toggleClass("active");

          setTimeout(function () {
              filterWishlist();
          }, 300);
      });
  };

  var filterWishlist = function () {
      var wishlistContainer = $(".tf-wishlist");
      var emptyWishlist = $("#empty-wishlist");

      if (!wishlistContainer.length) return;

      var items = wishlistContainer.find(".item");
      var hasActive = false;

      items.each(function () {
          var item = $(this);
          var btnWish = item.find(".btn-wished.active");

          if (!btnWish.length) {
              item.remove();
          } else {
              hasActive = true;
          }
      });

      if (!hasActive) {
          wishlistContainer.hide();
          if (emptyWishlist.length) emptyWishlist.show();
      } else {
          wishlistContainer.show();
          if (emptyWishlist.length) emptyWishlist.hide();
      }
  };

  var setActiveMenu = function () {
    var $navLinks = $('.menu-nav .nav-link, .sub-menu a, .mega-menu a, .mobile-menu .mobile-dropdown');

    $navLinks.removeClass('active');
    $('.menu-item, .nav-item').removeClass('active');

    var currentPath = getActiveRouteKey();

    $navLinks.each(function () {
        var $link = $(this);
      var href = getLinkPageName($link.attr('href') || '');

        if (href === currentPath) {
            $link.addClass('active');

        var $parentMenu = $link.closest('.menu-item, .nav-item');
            if ($parentMenu.length) {
                $parentMenu.addClass('active');
            }
        }
    });
  };

  var normalizeNavigationLinks = function () {
    var linkMap = {
      "index.html": "/",
      "/index.html": "/",
      "aboutus.html": "/about/",
      "/aboutus.html": "/about/",
      "tours/index.html": "/tours/",
      "/tours/index.html": "/tours/",
      "bloggrid.html": "/journal/",
      "/bloggrid.html": "/journal/",
      "contact/index.html": "/contact/",
      "/contact/index.html": "/contact/"
    };

    $("a[href]").each(function () {
      var $link = $(this);
      var href = $link.attr("href") || "";

      if (!href) return;

      if (linkMap[href]) {
        $link.attr("href", linkMap[href].slice(1) || "./");
        return;
      }

      if (href.indexOf("aboutus.html#") === 0 || href.indexOf("/aboutus.html#") === 0) {
        $link.attr("href", "about/#" + href.split("#")[1]);
        return;
      }

      if (href.indexOf("contact/index.html#") === 0 || href.indexOf("/contact/index.html#") === 0) {
        $link.attr("href", "contact/#" + href.split("#")[1]);
        return;
      }

      if (href.indexOf("tours/index.html#") === 0 || href.indexOf("/tours/index.html#") === 0) {
        $link.attr("href", "tours/#" + href.split("#")[1]);
        return;
      }

      if (href.indexOf("bloggrid.html#") === 0 || href.indexOf("/bloggrid.html#") === 0) {
        $link.attr("href", "journal/#" + href.split("#")[1]);
      }
    });
  };

  const isJavaExpedition =
    [
      "/tours/java-expedition",
      "/tours/java-expedition/index.html",
    ].includes(
      normalizePathname(window.location.pathname),
    );
  const getFixedTourDateRange = function () {
    return isJavaExpedition
      ? window.getJavaBatchDateRange()
      : { start: new Date(2026, 8, 25), end: new Date(2026, 9, 4) };
  };

  const tour_data_detail = {
    title: isJavaExpedition
      ? "Java Expedition"
      : "Ladakh: Where Rugged Mountains, Endless Roads, and Extraordinary Adventures Meet",
    place: isJavaExpedition ? "Java, Indonesia" : "Ladhak",
    maxGuest: 10,
    minAge: "18+",
    contact: "+91 7904005588",
    languages: ["Tamil", "English", "Hindi", "Urdu"],
    calendarData: {},
    reviewData: [
      {
        location: 5,
        rooms: 4,
        amenities: 5,
        price: 4,
        services: 5,
        food: 4,
      },
      {
        location: 4,
        rooms: 4,
        amenities: 4,
        price: 3,
        services: 4,
        food: 3,
      },
      {
        location: 5,
        rooms: 5,
        amenities: 5,
        price: 4,
        services: 5,
        food: 5,
      },
    ],
  };

  document.addEventListener("DOMContentLoaded", function () {
    const lockTourWindow = getCanonicalPageName() === "toursingle1.html";
    const { start: fixedStartDate, end: fixedEndDate } = getFixedTourDateRange();
    fixedStartDate.setHours(0, 0, 0, 0);
    fixedEndDate.setHours(0, 0, 0, 0);

    const startMonthIndex =
      fixedStartDate.getFullYear() * 12 + fixedStartDate.getMonth();
    const endMonthIndex = fixedEndDate.getFullYear() * 12 + fixedEndDate.getMonth();

    function getMonthIndex(date) {
      return date.getFullYear() * 12 + date.getMonth();
    }

    function isFixedSelectedDate(year, month, day) {
      const current = new Date(year, month, day);
      current.setHours(0, 0, 0, 0);
      return current >= fixedStartDate && current <= fixedEndDate;
    }

    let currentDate = lockTourWindow
      ? new Date(fixedStartDate.getFullYear(), fixedStartDate.getMonth(), 1)
      : new Date();
    let activeDate = lockTourWindow
      ? formatDate(
          fixedStartDate.getFullYear(),
          fixedStartDate.getMonth(),
          fixedStartDate.getDate(),
        )
      : null;

    function getDayData(dateStr) {
      return tour_data_detail.calendarData[dateStr] || null;
    }

    function formatDate(year, month, day) {
      const m = String(month + 1).padStart(2, "0");
      const d = String(day).padStart(2, "0");
      return `${year}-${m}-${d}`;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayStr = formatDate(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
    );

    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    function renderCalendar() {
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();
      const firstDayOfMonth = new Date(year, month, 1).getDay();
      const daysInMonth = new Date(year, month + 1, 0).getDate();

      const monthNames = [
        "Jan",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
      ];
      const monthYearEl = document.getElementById("monthYear");
      if (monthYearEl) {
        monthYearEl.textContent = `${monthNames[month]} ${year
          .toString()
          .slice(-2)}`;
      }

      const daysGrid = document.getElementById("daysGrid");
      if (!daysGrid) return;
      daysGrid.innerHTML = "";

      // Leading placeholders
      for (let i = firstDayOfMonth - 1; i >= 0; i--) {
        const dayCell = document.createElement("div");
        dayCell.className = "day-cell empty disabled";
        dayCell.innerHTML = `
          <div class="day-number"></div>
          <div class="day-name"></div>
        `;
        daysGrid.appendChild(dayCell);
      }

      // Current month
      for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        date.setHours(0, 0, 0, 0);

        const dateStr = formatDate(year, month, day);
        const dayData = getDayData(dateStr);
        const isPast = date < today;
        const isForcedSelected = lockTourWindow
          ? isFixedSelectedDate(year, month, day)
          : false;

        const dayCell = document.createElement("div");
        dayCell.className = "day-cell";

        if (!lockTourWindow && isPast) dayCell.classList.add("disabled");
        if (!lockTourWindow && !isPast && dateStr === todayStr)
          dayCell.classList.add("today");
        if (!isPast && activeDate === dateStr) dayCell.classList.add("active");

        if (lockTourWindow) {
          if (isForcedSelected) {
            dayCell.classList.add("active");
            dayCell.style.backgroundColor = "var(--primary-color)";
            dayCell.style.borderColor = "var(--primary-color)";
            dayCell.style.color = "#ffffff";
          } else {
            dayCell.classList.add("disabled");
          }
        }

        if (!isPast && dayData) {
          const adultPrice = dayData.prices?.adult || 0;
          dayCell.innerHTML = `
            <div class="day-number">${day}</div>
            <div class="day-price">$${adultPrice.toFixed(2)}</div>
          `;
        } else {
          dayCell.innerHTML = `
            <div class="day-number">${day}</div>
            <div class="day-name">${dayNames[date.getDay()]}</div>
          `;
        }

        if ((!lockTourWindow && !isPast && dayData) || (lockTourWindow && isForcedSelected)) {
          dayCell.onclick = () => {
            document
              .querySelectorAll(".day-cell.active")
              .forEach((c) => c.classList.remove("active"));
            document
              .querySelectorAll(".day-cell.today")
              .forEach((c) => c.classList.remove("today"));

            activeDate = dateStr;
            dayCell.classList.add("active");

            if (lockTourWindow) {
              dayCell.style.backgroundColor = "var(--primary-color)";
              dayCell.style.borderColor = "var(--primary-color)";
              dayCell.style.color = "#ffffff";
            }

            if (dayData?.prices) {
              window.updatePriceFromCalendar(dateStr, dayData.prices);
            }
          };
        }

        daysGrid.appendChild(dayCell);
      }

      // Trailing placeholders
      const totalCells = firstDayOfMonth + daysInMonth;
      const remainingCells = (7 - (totalCells % 7)) % 7;
      for (let i = 1; i <= remainingCells; i++) {
        const dayCell = document.createElement("div");
        dayCell.className = "day-cell empty disabled";
        dayCell.innerHTML = `
          <div class="day-number"></div>
          <div class="day-name"></div>
        `;
        daysGrid.appendChild(dayCell);
      }
    }

    window.prevMonth = function () {
      const nextDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
      if (lockTourWindow && getMonthIndex(nextDate) < startMonthIndex) return;
      currentDate = nextDate;
      renderCalendar();
    };
    window.nextMonth = function () {
      const nextDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
      if (lockTourWindow && getMonthIndex(nextDate) > endMonthIndex) return;
      currentDate = nextDate;
      renderCalendar();
    };

    renderCalendar();
  });

  document.addEventListener("DOMContentLoaded", function () {
    function hasTourOnDate(year, month, day) {
      const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(
        day,
      ).padStart(2, "0")}`;
      return tour_data_detail.calendarData[dateStr] !== undefined;
    }

    function getTourPrices(year, month, day) {
      const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(
        day,
      ).padStart(2, "0")}`;
      return tour_data_detail.calendarData[dateStr]?.prices || null;
    }

    const dropdowns = document.querySelectorAll(".group-select .select-items");

    function closeAllDropdowns() {
      dropdowns.forEach((dropdown) => {
        dropdown.querySelector(".list")?.classList.remove("active");
        dropdown.querySelector(".dropdown-menu")?.classList.remove("active");
        dropdown.querySelector(".current")?.classList.remove("active");
      });
    }

    function closeAllAdvancedForms() {
      document.querySelectorAll(".advanced-form.show").forEach((form) => {
        form.classList.remove("show");
      });
    }

    function updateTimePicker(dropdown) {
      const selectDate = dropdown.querySelector(".select-date");
      const list = dropdown.querySelector(".list");
      const current = dropdown.querySelector(".current");

      if (!selectDate || !list) return;

      // Chose date
      const dateValue = document.querySelector('input[name="tour_date"]')?.value;

      list.innerHTML = "";

      if (!dateValue) {
        const li = document.createElement("li");
        li.textContent = "Please choose date first";
        li.className = "disabled text_primary text-center";
        list.appendChild(li);
      } else {
        // Get time from calendarData
        const times = tour_data_detail.calendarData?.[dateValue]?.times || [];

        if (!times.length) {
          const li = document.createElement("li");
          li.textContent = "No time available";
          li.className = "disabled";
          list.appendChild(li);
        } else {
          times.forEach((time) => {
            const li = document.createElement("li");
            li.className = "time-option";
            li.textContent = time;
            li.setAttribute("data-time", time);
            list.appendChild(li);
          });
        }
      }

      // Event click
      const timeOptions = list.querySelectorAll("li");
      timeOptions.forEach((option) => {
        option.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();

          if (option.classList.contains("disabled")) return;

          const timeValue =
            option.getAttribute("data-time") || option.textContent.trim();

          // Update value
          selectDate.value = timeValue;
          timeOptions.forEach((opt) => opt.classList.remove("selected"));
          option.classList.add("selected");
          list?.classList.remove("active");
          current?.classList.remove("active");
        });
      });
    }

    dropdowns.forEach((dropdown) => {
      const current = dropdown.querySelector(".current");
      const list = dropdown.querySelector(".list");
      const dropdownMenu = dropdown.querySelector(".dropdown-menu");

      current?.addEventListener("click", (e) => {
        e.stopPropagation();

        closeAllAdvancedForms();

        dropdowns.forEach((other) => {
          if (other !== dropdown) {
            other.querySelector(".list")?.classList.remove("active");
            other.querySelector(".dropdown-menu")?.classList.remove("active");
            other.querySelector(".current")?.classList.remove("active");
          }
        });

        list?.classList.toggle("active");
        dropdownMenu?.classList.toggle("active");
        current?.classList.toggle("active");

        // Update TIME PICKER
        const selectDate = dropdown.querySelector(".select-date");
        if (
          selectDate &&
          list &&
          !dropdown.querySelector(".guest-item") &&
          !dropdown.querySelector(".datepicker-days")
        ) {
          updateTimePicker(dropdown);
        }
      });

      // =========== Value Selection =============
      const options = dropdown.querySelectorAll(".option");
      options.forEach((option) => {
        option.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();

          const value = option.getAttribute("data-value");
          const text = option.querySelector(".content")?.innerText.trim();

          current.innerHTML = `
          ${text || "Select options"}
          <i class="icon fa-solid fa-chevron-down"></i>
        `;

          current.setAttribute("data-value", value || "");

          list?.classList.remove("active");
          current?.classList.remove("active");
        });
      });

      // ==================Counter Logic========================
      const guestItems = dropdown.querySelectorAll(".guest-item");

      if (guestItems.length > 0) {
        guestItems.forEach((item) => {
          const minus = item.querySelector(".minus");
          const plus = item.querySelector(".plus");
          const input = item.querySelector("input");

          minus?.addEventListener("click", (e) => {
            e.stopPropagation();
            let value = parseInt(input.value, 10) || 0;
            if (value > 0) {
              input.value = value - 1;
              updateCurrent();
            }
          });

          plus?.addEventListener("click", (e) => {
            e.stopPropagation();
            let value = parseInt(input.value, 10) || 0;
            input.value = value + 1;
            updateCurrent();
          });

          input?.addEventListener("change", () => {
            if (input.value < 0) input.value = 0;
            updateCurrent();
          });
        });

        function updateCurrent() {
          const adults =
            parseInt(guestItems[0]?.querySelector("input").value, 10) || 0;
          const children =
            parseInt(guestItems[1]?.querySelector("input").value, 10) || 0;

          let parts = [];
          if (adults > 0) parts.push(`${adults} Adult${adults > 1 ? "s" : ""}`);
          if (children > 0)
            parts.push(`${children} Child${children > 1 ? "ren" : ""}`);

          let text = parts.length > 0 ? parts.join(" - ") : "Select guests";

          const icon = current.querySelector("i");
          const img = current.querySelector("img");

          current.innerHTML = "";

          if (img) {
            current.appendChild(img.cloneNode(true));
          }
          current.appendChild(document.createTextNode(" " + text + " "));
          if (icon) {
            current.appendChild(icon.cloneNode(true));
          }
        }

        updateCurrent();
      }

      // ============ DATEPICKER LOGIC  ============
      const dateInput = dropdown.querySelector(".date-input");
      const datepickerDays = dropdown.querySelector(".datepicker-days");
      const datepickerTitle = dropdown.querySelector(".datepicker-title");
      const prevBtn = dropdown.querySelector(".prev-month");
      const nextBtn = dropdown.querySelector(".next-month");

      const isDatepickerForTour = dropdown.classList.contains("datepicker");
      const lockTourWindow =
        isDatepickerForTour && getCanonicalPageName() === "toursingle1.html";
      const { start: fixedStartDate, end: fixedEndDate } = getFixedTourDateRange();
      fixedStartDate.setHours(0, 0, 0, 0);
      fixedEndDate.setHours(0, 0, 0, 0);

      const startMonthIndex =
        fixedStartDate.getFullYear() * 12 + fixedStartDate.getMonth();
      const endMonthIndex =
        fixedEndDate.getFullYear() * 12 + fixedEndDate.getMonth();

      function getMonthIndex(date) {
        return date.getFullYear() * 12 + date.getMonth();
      }

      function isFixedSelectedDate(year, month, day) {
        const current = new Date(year, month, day);
        current.setHours(0, 0, 0, 0);
        return current >= fixedStartDate && current <= fixedEndDate;
      }

      if (dateInput && datepickerDays) {
        let currentDate = lockTourWindow
          ? new Date(fixedStartDate.getFullYear(), fixedStartDate.getMonth(), 1)
          : new Date();
        let selectedDate = null;

        // Render calendar
        function renderCalendar(year, month) {
          const firstDay = new Date(year, month, 1);
          const lastDay = new Date(year, month + 1, 0);

          const firstDayIndex = firstDay.getDay();
          const lastDate = lastDay.getDate();

          const monthNames = [
            "Jan",
            "February",
            "March",
            "April",
            "May",
            "June",
            "July",
            "August",
            "September",
            "October",
            "November",
            "December",
          ];
          datepickerTitle.textContent = `${monthNames[month]} ${year}`;

          datepickerDays.innerHTML = "";

          // Leading placeholders
          for (let i = firstDayIndex; i > 0; i--) {
            const day = document.createElement("button");
            day.type = "button";
            day.className = "datepicker-day other-month";
            day.textContent = "";
            day.classList.add("disabled");
            day.disabled = true;
            day.style.cursor = "not-allowed";
            day.style.opacity = "0.3";

            datepickerDays.appendChild(day);
          }

          // Current month days
          const today = new Date();
          today.setHours(0, 0, 0, 0);

          for (let i = 1; i <= lastDate; i++) {
            const day = document.createElement("button");
            day.type = "button";
            day.className = "datepicker-day";

            const dayDate = new Date(year, month, i);
            dayDate.setHours(0, 0, 0, 0);
            const isPast = dayDate < today;
            const isToday = dayDate.getTime() === today.getTime();
            const isForcedSelected = lockTourWindow
              ? isFixedSelectedDate(year, month, i)
              : false;

            day.textContent = i;

            if (lockTourWindow) {
              if (isForcedSelected) {
                day.classList.add("selected");
                day.style.backgroundColor = "var(--primary-color)";
                day.style.borderColor = "var(--primary-color)";
                day.style.color = "#ffffff";
                day.addEventListener("click", (e) => {
                  e.stopPropagation();
                  selectDate(new Date(year, month, i));
                });
              } else {
                day.classList.add("disabled");
                day.disabled = true;
                day.style.cursor = "not-allowed";
                day.style.opacity = "0.35";
              }
            } else if (isDatepickerForTour) {
              const hasTour = hasTourOnDate(year, month, i);

              if ((!hasTour && !isToday) || (isPast && !isToday)) {
                day.classList.add("disabled");
                day.disabled = true;
                day.style.cursor = "not-allowed";
                day.style.opacity = "0.4";
              } else {
                day.addEventListener("click", (e) => {
                  e.stopPropagation();
                  selectDate(new Date(year, month, i));
                });
              }
            } else {
              if (isPast) {
                day.classList.add("disabled");
                day.disabled = true;
                day.style.cursor = "not-allowed";
                day.style.opacity = "0.4";
              } else {
                day.addEventListener("click", (e) => {
                  e.stopPropagation();
                  selectDate(new Date(year, month, i));
                });
              }
            }

            if (
              !lockTourWindow &&
              i === today.getDate() &&
              month === today.getMonth() &&
              year === today.getFullYear()
            ) {
              day.classList.add("today");
            }

            if (
              selectedDate &&
              i === selectedDate.getDate() &&
              month === selectedDate.getMonth() &&
              year === selectedDate.getFullYear()
            ) {
              day.classList.add("selected");
            }

            const dayOfWeek = new Date(year, month, i).getDay();
            if (dayOfWeek === 0 || dayOfWeek === 6) {
              day.classList.add("weekend");
            }

            datepickerDays.appendChild(day);
          }

          // Trailing placeholders
          const remainingDays = 42 - datepickerDays.children.length;
          for (let i = 1; i <= remainingDays; i++) {
            const day = document.createElement("button");
            day.type = "button";

            day.className = "datepicker-day other-month";
            day.textContent = "";
            day.classList.add("disabled");
            day.disabled = true;
            day.style.cursor = "not-allowed";
            day.style.opacity = "0.3";

            datepickerDays.appendChild(day);
          }
        }

        // Select date
        function selectDate(date) {
          selectedDate = date;
          const day = String(date.getDate()).padStart(2, "0");
          const month = String(date.getMonth() + 1).padStart(2, "0");
          const year = date.getFullYear();
          dateInput.value = `${day}/${month}/${year}`;

          if (isDatepickerForTour) {
            const dateStr = `${year}-${month}-${day}`;
            const prices = getTourPrices(year, date.getMonth(), date.getDate());

            if (prices && window.updatePriceFromCalendar) {
              window.updatePriceFromCalendar(dateStr, prices);
            }

            const timePickerDropdown = document.querySelector(
              '.select-items:has(.select-date[name="tour_time"])',
            );
            if (timePickerDropdown) {
              updateTimePicker(timePickerDropdown);
            }
          }

          renderCalendar(date.getFullYear(), date.getMonth());

          list?.classList.remove("active");
          current?.classList.remove("active");
        }

        // Navigation
        prevBtn?.addEventListener("click", (e) => {
          e.stopPropagation();
          const nextDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
          if (lockTourWindow && getMonthIndex(nextDate) < startMonthIndex) return;
          currentDate = nextDate;
          renderCalendar(currentDate.getFullYear(), currentDate.getMonth());
        });

        nextBtn?.addEventListener("click", (e) => {
          e.stopPropagation();
          const nextDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
          if (lockTourWindow && getMonthIndex(nextDate) > endMonthIndex) return;
          currentDate = nextDate;
          renderCalendar(currentDate.getFullYear(), currentDate.getMonth());
        });

        if (lockTourWindow) {
          dateInput.value = `${String(fixedStartDate.getDate()).padStart(2, "0")}/${String(
            fixedStartDate.getMonth() + 1,
          ).padStart(2, "0")}/${fixedStartDate.getFullYear()}`;
        }

        renderCalendar(currentDate.getFullYear(), currentDate.getMonth());
      }
    });

    document.addEventListener("click", () => {
      closeAllDropdowns();
    });

    // ========== Advanced Form Toggle ==========
    const advancedBtns = document.querySelectorAll(
      ".box-btn-filter .box-filter ",
    );

    advancedBtns.forEach((advancedBtn, index) => {
      const formS1 = advancedBtn.closest(".form-s1");
      const advancedForm = formS1 ? formS1.querySelector(".advanced-form") : null;

      if (advancedBtn && advancedForm) {
        advancedBtn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();

          closeAllDropdowns();

          advancedForm.classList.toggle("show");

          document.querySelectorAll(".advanced-form").forEach((form) => {
            if (form !== advancedForm) form.classList.remove("show");
          });
        });
      }
    });

    // ======== CLOSE ADVANCED SEARCH WHEN CLICK OUTSIDE =========
    document.addEventListener("click", (e) => {
      document.querySelectorAll(".advanced-form.show").forEach((form) => {
        const formS1 = form.closest(".form-s1");
        const filterBtn = formS1?.querySelector(".box-btn-filter");

        if (!form.contains(e.target) && !filterBtn?.contains(e.target)) {
          form.classList.remove("show");
        }
      });
    });

    // =============== Box Select ===============
    const boxSelect = document.querySelector(".box-select");
    if (boxSelect) {
      boxSelect.addEventListener("click", (e) => {
        e.stopPropagation();
        boxSelect.classList.toggle("active");
      });
      document.addEventListener("click", () => {
        boxSelect.classList.remove("active");
      });
    }
  });

  document.addEventListener("DOMContentLoaded", function () {
    const bookingForm = document.querySelector(".tf-form-book.booking-form form");
    if (!bookingForm) return;

    // Use custom validation flow only; prevents native validation from targeting hidden rider fields.
    bookingForm.noValidate = true;

    const BOOKING_WEBHOOK_URL = (window.BOOKING_WEBHOOK_URL || "").trim();

    function getWebhookUrl() {
      return (bookingForm.dataset.webhookUrl || BOOKING_WEBHOOK_URL || "").trim();
    }

    function setSubmitState(isLoading) {
      const submitButton = bookingForm.querySelector('button[type="submit"]');
      if (!submitButton) return;
      submitButton.disabled = isLoading;
      bookingForm.classList.toggle("is-submitting", isLoading);
    }

    function showBookingMessage(message, isError) {
      let feedback = bookingForm.querySelector(".booking-submit-feedback");
      if (!feedback) {
        feedback = document.createElement("p");
        feedback.className = "booking-submit-feedback subtitle mt-3";
        const submitButton = bookingForm.querySelector('button[type="submit"]');
        if (submitButton && submitButton.parentNode) {
          submitButton.parentNode.insertBefore(feedback, submitButton.nextSibling);
        } else {
          bookingForm.appendChild(feedback);
        }
      }

      feedback.textContent = message;
      feedback.style.color = isError ? "#d93025" : "#1e8e3e";
    }

    function showBookingSuccessPopup() {
      function resetBookingFormAfterSuccess() {
        bookingForm.reset();

        bookingForm
          .querySelectorAll("input, select, textarea")
          .forEach((input) => {
            input.setCustomValidity("");
            input.classList.remove("is-invalid", "is-valid");
            if (input.dataset) {
              delete input.dataset.touched;
            }
          });

        const checkedRiderType = bookingForm.querySelector(
          'input[name="rider_type"]:checked',
        );
        if (checkedRiderType) {
          checkedRiderType.dispatchEvent(new Event("change", { bubbles: true }));
        }

        const sameAsPerson1 = bookingForm.querySelector("#same_as_person1");
        if (sameAsPerson1) {
          sameAsPerson1.dispatchEvent(new Event("change", { bubbles: true }));
        }

        const feedback = bookingForm.querySelector(".booking-submit-feedback");
        if (feedback) {
          feedback.textContent = "";
        }

        if (typeof window.initTermsAgreementGate === "function") {
          window.initTermsAgreementGate();
        }
      }

      const existingPopup = document.getElementById("bookingSuccessPopup");
      if (existingPopup) {
        existingPopup.style.display = "flex";
        return;
      }

      const popup = document.createElement("div");
      popup.id = "bookingSuccessPopup";
      popup.setAttribute("role", "dialog");
      popup.setAttribute("aria-modal", "true");
      popup.setAttribute("aria-label", "Booking successful");
      popup.style.position = "fixed";
      popup.style.inset = "0";
      popup.style.background = "rgba(0, 0, 0, 0.45)";
      popup.style.display = "flex";
      popup.style.alignItems = "center";
      popup.style.justifyContent = "center";
      popup.style.zIndex = "99999";
      popup.style.padding = "20px";

      const box = document.createElement("div");
      box.style.background = "var(--three-color)";
      box.style.borderRadius = "14px";
      box.style.maxWidth = "560px";
      box.style.width = "100%";
      box.style.padding = "28px 24px";
      box.style.boxShadow = "0 20px 50px rgba(0, 0, 0, 0.2)";
      box.style.textAlign = "center";

      const title = document.createElement("h3");
      title.textContent = "Thank You For Registering";
      title.style.margin = "0 0 12px";
      title.style.fontSize = "28px";
      title.style.lineHeight = "1.25";

      const message = document.createElement("p");
      message.textContent = "Excited to see you in the adventure. You will receive a payment link to your WhatsApp to confirm the booking.";
      message.style.margin = "0";
      message.style.fontSize = "16px";
      message.style.lineHeight = "1.65";
      message.style.color = "#2d2d2d";

      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.textContent = "Close";
      closeBtn.style.marginTop = "20px";
      closeBtn.style.border = "0";
      closeBtn.style.borderRadius = "10px";
      closeBtn.style.padding = "10px 18px";
      closeBtn.style.background = "var(--primary-color)";
      closeBtn.style.color = "#fff";
      closeBtn.style.fontWeight = "600";
      closeBtn.style.cursor = "pointer";

      function closePopup() {
        popup.style.display = "none";
        resetBookingFormAfterSuccess();
      }

      closeBtn.addEventListener("click", closePopup);
      popup.addEventListener("click", function (event) {
        if (event.target === popup) {
          closePopup();
        }
      });

      box.appendChild(title);
      box.appendChild(message);
      box.appendChild(closeBtn);
      popup.appendChild(box);
      document.body.appendChild(popup);
    }

    function buildLeadPayload(isTourSingle1, bookingInfo) {
      const formData = new FormData(bookingForm);
      const payload = {
        tour_page: getCanonicalPageName(),
        rider_type: formData.get("rider_type") || (bookingInfo?.riderType || "single"),
        own_bike: formData.get("own_bike") || "no",
        single_name: formData.get("single_name") || "",
        single_age: formData.get("single_age") || "",
        single_location: formData.get("single_location") || "",
        single_email: formData.get("single_email") || "",
        single_phone: formData.get("single_phone") || "",
        person1_name: formData.get("person1_name") || "",
        person1_age: formData.get("person1_age") || "",
        person1_location: formData.get("person1_location") || "",
        person1_email: formData.get("person1_email") || "",
        person1_phone: formData.get("person1_phone") || "",
        person2_name: formData.get("person2_name") || "",
        person2_age: formData.get("person2_age") || "",
        person2_location: formData.get("person2_location") || "",
        person2_email: formData.get("person2_email") || "",
        person2_phone: formData.get("person2_phone") || "",
        same_as_person1: formData.has("same_as_person1"),
        total_amount: formData.get("total_amount") || (bookingInfo?.totalAmount ?? ""),
        tour_title: bookingInfo?.tourTitle || "",
        tour_date: formData.get("tour_date") || bookingInfo?.tourDate || "",
        tour_time: formData.get("tour_time") || bookingInfo?.tourTime || "",
        adults: bookingInfo?.adults ?? "",
        children: bookingInfo?.children ?? "",
      };

      if (!isTourSingle1) {
        // Non-toursingle1 pages use a simpler booking form.
        payload.rider_type = payload.rider_type || "single";
      }

      return payload;
    }

    async function submitLeadToWebhook(payload) {
      const webhookUrl = getWebhookUrl();
      if (!webhookUrl) return { skipped: true };

      const requestBody = JSON.stringify(payload);

      // Use fire-and-forget transport to avoid CORS blocking on Apps Script endpoints.
      if (navigator.sendBeacon) {
        const blob = new Blob([requestBody], {
          type: "text/plain;charset=UTF-8",
        });
        const queued = navigator.sendBeacon(webhookUrl, blob);
        if (queued) {
          return { skipped: false, transport: "sendBeacon" };
        }
      }

      await fetch(webhookUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
        body: requestBody,
        keepalive: true,
      });

      return { skipped: false, transport: "no-cors" };
    }

    function formatINRCurrency(value) {
      const amount = Number(value) || 0;
      return `${Math.round(amount).toLocaleString("en-IN")}/-`;
    }

    const hasRiderTypePricingForm = !!bookingForm.querySelector('input[name="rider_type"]');
    const isTourSingle1 = getCanonicalPageName() === "toursingle1.html" || hasRiderTypePricingForm;
    if (isTourSingle1) {
      const totalValueElement = bookingForm.querySelector(".tf-total-value");
      const totalHiddenInput = bookingForm.querySelector(
        'input[name="total_amount"]',
      );

      const singleFields = bookingForm.querySelector("#singleRiderFields");
      const coupleFields = bookingForm.querySelector("#coupleRiderFields");
      const person2ContactFields = bookingForm.querySelector("#person2ContactFields");
      const sameAsPerson1 = bookingForm.querySelector("#same_as_person1");

      const singleInputs = bookingForm.querySelectorAll(
        "#singleRiderFields input",
      );
      const coupleInputs = bookingForm.querySelectorAll(
        "#coupleRiderFields input",
      );
      const person2ContactInputs = bookingForm.querySelectorAll(
        "#person2ContactFields input",
      );

      function getRiderType() {
        return (
          bookingForm.querySelector('input[name="rider_type"]:checked')?.value ||
          "single"
        );
      }

      function setRequired(inputs, isRequired) {
        inputs.forEach((input) => {
          input.required = isRequired;
        });
      }

      function updateTotalByRiderType() {
  const riderType =
    bookingForm.querySelector('input[name="rider_type"]:checked')?.value || "single";

  const ownBike =
    bookingForm.querySelector('input[name="own_bike"]:checked')?.value || "no";

  let total = 0;

  if (riderType === "single") {
    total = ownBike === "yes" ? 34900 : 47900;
  } else {
    total = ownBike === "yes" ? 62900 : 78900;
  }

  if (totalValueElement) {
    totalValueElement.textContent = formatINRCurrency(total);
  }

  if (totalHiddenInput) {
    totalHiddenInput.value = total.toFixed(2);
  }
}

      function syncContactRequirement() {
        const showPerson2Contact = !sameAsPerson1?.checked;
        if (person2ContactFields) {
          person2ContactFields.style.display = showPerson2Contact
            ? "block"
            : "none";
        }
        setRequired(person2ContactInputs, showPerson2Contact);
      }

      function toggleRiderTypeSections() {
        const riderType = getRiderType();
        const isSingle = riderType === "single";

        if (singleFields) {
          singleFields.style.display = isSingle ? "block" : "none";
        }
        if (coupleFields) {
          coupleFields.style.display = isSingle ? "none" : "block";
        }

        setRequired(singleInputs, isSingle);
        setRequired(coupleInputs, !isSingle);

        if (isSingle) {
          setRequired(person2ContactInputs, false);
        } else {
          syncContactRequirement();
        }

        updateTotalByRiderType();
      }

      bookingForm
  .querySelectorAll('input[name="rider_type"], input[name="own_bike"]')
  .forEach((radio) => {
    radio.addEventListener("change", function () {

      // Only needed for rider type changes
      if (this.name === "rider_type") {
        toggleRiderTypeSections();
        refreshReactiveValidationState();
      }

      updateTotalByRiderType();
    });
  });

      sameAsPerson1?.addEventListener("change", function () {
        syncContactRequirement();
        refreshReactiveValidationState();
      });

      toggleRiderTypeSections();
      updateTotalByRiderType();
      refreshReactiveValidationState();

      window.getBookingInfo = function () {
        const formData = new FormData(bookingForm);
        const riderType = getRiderType();

        return {
          tourTitle: tour_data_detail.title || "",
          ownBike: formData.get("own_bike") || "no",
          tourPlace: tour_data_detail.place || "",
          tourContact: tour_data_detail.contact || "",
          tourLanguages: (tour_data_detail.languages || []).join(", "),
          riderType,
          single: {
            name: formData.get("single_name") || "",
            age: formData.get("single_age") || "",
            location: formData.get("single_location") || "",
            email: formData.get("single_email") || "",
            phone: formData.get("single_phone") || "",
          },
          couple: {
            person1Name: formData.get("person1_name") || "",
            person1Age: formData.get("person1_age") || "",
            person2Name: formData.get("person2_name") || "",
            person2Age: formData.get("person2_age") || "",
            person1Location: formData.get("person1_location") || "",
            person1Email: formData.get("person1_email") || "",
            person1Phone: formData.get("person1_phone") || "",
            sameAsPerson1: !!formData.get("same_as_person1"),
            person2Location: formData.get("person2_location") || "",
            person2Email: formData.get("person2_email") || "",
            person2Phone: formData.get("person2_phone") || "",
          },
          totalAmount: parseFloat(totalHiddenInput?.value) || 0,
          bookingDate: new Date().toISOString(),
        };
      };

      function getLabelText(input) {
        if (!input || !input.id) return "This field";
        const label = bookingForm.querySelector(`label[for="${input.id}"]`);
        return (label?.textContent || "This field").trim();
      }

      function clearValidationState() {
        bookingForm
          .querySelectorAll("input, select, textarea")
          .forEach((input) => {
            input.setCustomValidity("");
            input.classList.remove("is-invalid");
          });
      }

      function isValidEmail(value) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
      }

      function isValidPhone(value) {
        const trimmed = (value || "").trim();
        if (!/^[0-9+()\-\s]+$/.test(trimmed)) {
          return false;
        }

        const digitsOnly = trimmed.replace(/\D/g, "");
        return digitsOnly.length >= 10 && digitsOnly.length <= 15;
      }

      function getRequiredSelectorsForCurrentState() {
        const riderType = getRiderType();
        const sameContact = !!sameAsPerson1?.checked;
        const requiredSelectors =
          riderType === "single"
            ? [
                "#single_name",
                "#single_age",
                "#single_location",
                "#single_email",
                "#single_phone",
              ]
            : [
                "#person1_name",
                "#person1_age",
                "#person2_name",
                "#person2_age",
                "#person1_location",
                "#person1_email",
                "#person1_phone",
              ];

        if (riderType === "couple" && !sameContact) {
          requiredSelectors.push(
            "#person2_location",
            "#person2_email",
            "#person2_phone",
          );
        }

        return requiredSelectors;
      }

      function clearFieldValidation(input) {
        input.setCustomValidity("");
        input.classList.remove("is-invalid");
      }

      function setFieldInvalid(input, message, showMessage, showVisual) {
        input.setCustomValidity(message);
        if (showVisual) {
          input.classList.add("is-invalid");
        } else {
          input.classList.remove("is-invalid");
        }
        if (showMessage) {
          input.reportValidity();
        }
        return false;
      }

      function validateSingleField(input, options) {
        const config = options || {};
        const showMessage = !!config.showMessage;
        const trimValue = !!config.trimValue;
        const touched = input?.dataset?.touched === "true";
        const showVisual = showMessage || touched;

        if (!input || !input.id) {
          return true;
        }

        const requiredSelectors = getRequiredSelectorsForCurrentState();
        const selector = `#${input.id}`;
        const isRequiredNow = requiredSelectors.includes(selector);

        if (!isRequiredNow) {
          clearFieldValidation(input);
          return true;
        }

        const rawValue = input.value || "";
        const value = rawValue.trim();
        if (trimValue && value !== rawValue) {
          input.value = value;
        }

        if (!value) {
          return setFieldInvalid(
            input,
            `${getLabelText(input)} is required.`,
            showMessage,
            showVisual,
          );
        }

        if (input.type === "email" && !isValidEmail(value)) {
          return setFieldInvalid(
            input,
            "Please enter a valid email address.",
            showMessage,
            showVisual,
          );
        }

        if (input.type === "tel" && !isValidPhone(value)) {
          return setFieldInvalid(
            input,
            "Please enter a valid phone number.",
            showMessage,
            showVisual,
          );
        }

        if (input.type === "number") {
          const ageValue = Number(value);
          if (!Number.isFinite(ageValue) || ageValue < 18) {
            return setFieldInvalid(
              input,
              "Age must be 18 or above.",
              showMessage,
              showVisual,
            );
          }
        }

        clearFieldValidation(input);
        return true;
      }

      function validateTermsCheckbox(showMessage) {
        const termsCheckbox = document.getElementById("agreeTermsBooking");
        if (!termsCheckbox) {
          return true;
        }

        const touched = termsCheckbox.dataset.touched === "true";
        const showVisual = showMessage || touched;

        termsCheckbox.setCustomValidity("");
        termsCheckbox.classList.remove("is-invalid");

        if (termsCheckbox.checked) {
          return true;
        }

        termsCheckbox.setCustomValidity("Please agree to the Terms and Conditions.");
        if (showVisual) {
          termsCheckbox.classList.add("is-invalid");
        }
        if (showMessage) {
          termsCheckbox.reportValidity();
        }
        return false;
      }

      function validateVisibleFields(showMessage) {
        const requiredSelectors = getRequiredSelectorsForCurrentState();
        let isValid = true;

        requiredSelectors.forEach((selector) => {
          const input = bookingForm.querySelector(selector);
          if (!input) return;

          const fieldOk = validateSingleField(input, {
            showMessage: showMessage && isValid,
            trimValue: false,
          });

          if (!fieldOk) {
            isValid = false;
          }
        });

        return isValid;
      }

      function refreshReactiveValidationState() {
        validateVisibleFields(false);
        validateTermsCheckbox(false);
      }

      function setupReactiveValidation() {
        const textLikeInputs = bookingForm.querySelectorAll(
          "#singleRiderFields input, #coupleRiderFields input, #person2ContactFields input",
        );

        textLikeInputs.forEach((input) => {
          input.addEventListener("input", function () {
            if (input.dataset.touched !== "true") {
              clearFieldValidation(input);
              return;
            }
            validateSingleField(input, { showMessage: false, trimValue: false });
          });

          input.addEventListener("blur", function () {
            input.dataset.touched = "true";
            validateSingleField(input, { showMessage: true, trimValue: true });
          });
        });

        const termsCheckbox = document.getElementById("agreeTermsBooking");
        termsCheckbox?.addEventListener("change", function () {
          termsCheckbox.dataset.touched = "true";
          validateTermsCheckbox(false);
        });
      }

      function validateActiveBookingForm() {
        clearValidationState();
        const fieldsValid = validateVisibleFields(true);
        const termsValid = validateTermsCheckbox(true);
        return fieldsValid && termsValid;
      }

      setupReactiveValidation();

      bookingForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        if (!validateActiveBookingForm()) {
          return;
        }

        const bookingInfo = window.getBookingInfo();
        localStorage.setItem("bookingData", JSON.stringify(bookingInfo));

        const webhookUrl = getWebhookUrl();
        if (!webhookUrl) {
          showBookingMessage("Webhook URL not configured. Booking not submitted.", true);
          return;
        }

        setSubmitState(true);

        try {
          await submitLeadToWebhook(buildLeadPayload(true, bookingInfo));
          showBookingMessage("Booking received successfully.", false);
          showBookingSuccessPopup();
        } catch (error) {
          showBookingMessage("Unable to submit booking right now. Please try again.", true);
          console.error("Booking webhook error:", error);
        } finally {
          setSubmitState(false);
        }
      });

      return;
    }

    const data = tour_data_detail;

    window.PRICES = {
      adult: 0,
      children: 0,
      servicePerBooking: 20,
      servicePerPerson: 20,
    };

    // Data
    window.TOUR_INFO = {
      title: data?.title || "",
      place: data?.place || "",
      maxGuest: data?.maxGuest || 0,
      minAge: data?.minAge || 0,
      contact: data?.contact || "",
      languages: data?.languages || [],
    };

    const adultInput = bookingForm.querySelector(
      '.guest-item:nth-child(1) input[type="number"]',
    );
    const childrenInput = bookingForm.querySelector(
      '.guest-item:nth-child(2) input[type="number"]',
    );
    const serviceBookingCheckbox = bookingForm.querySelector("#add_sv_booking");
    const servicePersonCheckbox = bookingForm.querySelector("#add_sv_person");
    const totalValueElement = bookingForm.querySelector(".tf-total-value");
    const totalHiddenInput = bookingForm.querySelector(
      'input[name="total_amount"]',
    );

    const valueAdultSpan = bookingForm.querySelector(".value-adult");
    const valueChildrenSpan = bookingForm.querySelector(".value-child");

    function calculateTotal() {
      const adultCount = parseInt(adultInput?.value, 10) || 0;
      const childrenCount = parseInt(childrenInput?.value, 10) || 0;

      let total = 0;
      total += adultCount * PRICES.adult;
      total += childrenCount * PRICES.children;

      // Service Per Booking
      if (serviceBookingCheckbox?.checked) {
        total += adultCount * PRICES.servicePerBooking;
      }

      // Service Per Person
      if (servicePersonCheckbox?.checked) {
        total += childrenCount * PRICES.servicePerPerson;
      }

      return total;
    }

    function updateTotal() {
      const total = calculateTotal();
      totalValueElement.textContent = formatINRCurrency(total);
      totalHiddenInput.value = total.toFixed(2);
    }

    // Validate max guest limit
    function validateGuestCount() {
      const adultCount = parseInt(adultInput?.value, 10) || 0;
      const childrenCount = parseInt(childrenInput?.value, 10) || 0;
      const totalGuests = adultCount + childrenCount;

      if (totalGuests > TOUR_INFO.maxGuest) {
        return false;
      }
      return true;
    }

    // Change Input
    adultInput?.addEventListener("input", () => {
      validateGuestCount();
      updateTotal();
    });
    childrenInput?.addEventListener("input", () => {
      validateGuestCount();
      updateTotal();
    });

    // Change Input +/-
    adultInput?.addEventListener("change", () => {
      validateGuestCount();
      updateTotal();
    });
    childrenInput?.addEventListener("change", () => {
      validateGuestCount();
      updateTotal();
    });

    const adultPlusBtn = bookingForm.querySelector(
      ".guest-item:nth-child(1) .plus",
    );
    const adultMinusBtn = bookingForm.querySelector(
      ".guest-item:nth-child(1) .minus",
    );
    const childPlusBtn = bookingForm.querySelector(
      ".guest-item:nth-child(2) .plus",
    );
    const childMinusBtn = bookingForm.querySelector(
      ".guest-item:nth-child(2) .minus",
    );

    adultPlusBtn?.addEventListener("click", () => {
      setTimeout(() => {
        validateGuestCount();
        updateTotal();
      }, 50);
    });
    adultMinusBtn?.addEventListener("click", updateTotal);
    childPlusBtn?.addEventListener("click", () => {
      setTimeout(() => {
        validateGuestCount();
        updateTotal();
      }, 50);
    });
    childMinusBtn?.addEventListener("click", updateTotal);

    // Checkbox services
    serviceBookingCheckbox?.addEventListener("change", updateTotal);
    servicePersonCheckbox?.addEventListener("change", updateTotal);

    // Initialize total
    updateTotal();

    // UPDATE TOTAL FROM CALENDAR
    window.updatePriceFromCalendar = function (dateStr, prices) {
      const dateInput = bookingForm.querySelector('input[name="tour_date"]');
      if (dateInput) dateInput.value = dateStr;

      // Check types
      if (prices && typeof prices === "object") {
        PRICES.adult = prices.adult || 0;
        PRICES.children = prices.children || 0;
      } else {
        PRICES.adult = prices || 0;
        PRICES.children = (prices || 0) / 2;
      }

      if (valueAdultSpan) {
        valueAdultSpan.textContent = formatINRCurrency(PRICES.adult);
      }
      if (valueChildrenSpan) {
        valueChildrenSpan.textContent = formatINRCurrency(PRICES.children);
      }

      updateTotal();
    };

    // Get data booking
    window.getBookingInfo = function () {
      const formData = new FormData(bookingForm);

      return {
        // Tour Information
        tourTitle: TOUR_INFO.title,
        tourPlace: TOUR_INFO.place,
        tourContact: TOUR_INFO.contact,
        tourLanguages: TOUR_INFO.languages.join(", "),

        // Booking Details
        tourDate: formData.get("tour_date") || "",
        tourTime: formData.get("tour_time") || "",

        // Guest Information
        adults: parseInt(adultInput?.value, 10) || 0,
        children: parseInt(childrenInput?.value, 10) || 0,
        totalGuests:
          (parseInt(adultInput?.value, 10) || 0) +
          (parseInt(childrenInput?.value, 10) || 0),

        // Pricing Details
        adultPrice: PRICES.adult,
        childrenPrice: PRICES.children,
        adultTotal: (parseInt(adultInput?.value, 10) || 0) * PRICES.adult,
        childrenTotal: (parseInt(childrenInput?.value, 10) || 0) * PRICES.children,

        // Services
        servicePerBooking: serviceBookingCheckbox?.checked || false,
        servicePerBookingPrice: serviceBookingCheckbox?.checked
          ? PRICES.servicePerBooking
          : 0,
        servicePerPerson: servicePersonCheckbox?.checked || false,
        servicePerPersonPrice: servicePersonCheckbox?.checked
          ? PRICES.servicePerPerson
          : 0,
        servicePerBookingTotal: serviceBookingCheckbox?.checked
          ? PRICES.servicePerBooking
          : 0,

        servicePerPersonTotal: servicePersonCheckbox?.checked
          ? ((parseInt(adultInput?.value, 10) || 0) +
              (parseInt(childrenInput?.value, 10) || 0)) *
            PRICES.servicePerPerson
          : 0,
        // Total
        totalAmount: parseFloat(totalHiddenInput?.value) || 0,

        // Timestamp
        bookingDate: new Date().toISOString(),
      };
    };

    // Form Submit Handler
    bookingForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      // Validate guest count
      if (!validateGuestCount()) {
        return;
      }

      // Get all booking info
      const bookingInfo = window.getBookingInfo();
      localStorage.setItem("bookingData", JSON.stringify(bookingInfo));

      const webhookUrl = getWebhookUrl();
      if (!webhookUrl) {
        showBookingMessage("Webhook URL not configured. Booking not submitted.", true);
        return;
      }

      setSubmitState(true);

      try {
        await submitLeadToWebhook(buildLeadPayload(false, bookingInfo));
        showBookingMessage("Booking received successfully.", false);
        showBookingSuccessPopup();
      } catch (error) {
        showBookingMessage("Unable to submit booking right now. Please try again.", true);
        console.error("Booking webhook error:", error);
      } finally {
        setSubmitState(false);
      }
    });
  });

  document.addEventListener("DOMContentLoaded", function () {
    // Get localStorage
    const bookingDataStr = localStorage.getItem("bookingData");

    const data = JSON.parse(bookingDataStr);

    // Render ra form
    renderBookingInfo(data);
  });

  function renderBookingInfo(data) {
    const infoForms = document.querySelectorAll(
      ".tf-form-book.checkout.info-form",
    );

    if (!infoForms.length) return;

    const formatBookingAmount = (value) =>
      `${Math.round(Number(value) || 0).toLocaleString("en-IN")}/-`;

    infoForms.forEach((infoForm) => {
      // Tour Date
      const tourDateEl = infoForm.querySelector(".tour-date-value");
      if (tourDateEl) tourDateEl.textContent = data.tourDate || "N/A";

      // Tour Time
      const tourTimeEl = infoForm.querySelector(".tour-time-value");
      if (tourTimeEl) tourTimeEl.textContent = data.tourTime || "N/A";

      // Adults
      const adultsEl = infoForm.querySelector(".adults-value");
      if (adultsEl) adultsEl.textContent = data.adults || 0;

      // Children
      const childrenEl = infoForm.querySelector(".children-value");
      if (childrenEl) childrenEl.textContent = data.children || 0;

      // Total Guests
      const totalGuestsEl = infoForm.querySelector(".total-guests-value");
      if (totalGuestsEl) totalGuestsEl.textContent = data.totalGuests || 0;

      // Adult Price
      const adultPriceEl = infoForm.querySelector(".adult-price-value");
      if (adultPriceEl) {
        adultPriceEl.textContent = formatBookingAmount(data.adultTotal);
      }

      // Children Price
      const childrenPriceEl = infoForm.querySelector(".children-price-value");
      if (childrenPriceEl) {
        childrenPriceEl.textContent = formatBookingAmount(data.childrenTotal);
      }

      // Service Per Booking
      const serviceBookingEl = infoForm.querySelector(".service-booking-value");
      if (serviceBookingEl) {
        serviceBookingEl.textContent = formatBookingAmount(
          data.servicePerBookingTotal,
        );
      }

      // Service Per Person
      const servicePersonEl = infoForm.querySelector(".service-person-value");
      if (servicePersonEl) {
        servicePersonEl.textContent = formatBookingAmount(
          data.servicePerPersonTotal,
        );
      }

      const totalAmountEls = infoForm.querySelectorAll(".total-amount-value");
      totalAmountEls.forEach((el) => {
        el.textContent = formatBookingAmount(data.totalAmount);
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const data = tour_data_detail;
    if (!data) return;

    const bindText = (selector, value) => {
      document.querySelectorAll(selector).forEach((el) => {
        el.textContent = value;
      });
    };

    bindText(".tour-title-value", data.title);
    bindText(".max-guest-value", data.maxGuest);
    bindText(".min-age-value", data.minAge);
    bindText(".location-value", data.place);
    bindText(".contact-value", data.contact);
    bindText(".languages-value", data.languages.join(", "));
  });

  var formSearchSubmit = function () {
    $(document).on("DOMContentLoaded", function () {
      var $form = $(".form-s1 form");
      if (!$form.length) return;
  
      $form.on("submit", function (e) {
        e.preventDefault();
  
        var locationValue =
          $form
            .find(".form-group:nth-child(1) .current")
            .attr("data-value") || "";
  
        var dateValue = $form.find(".date-input").val() || "";
  
        var tourType =
          $form
            .find(".form-group:nth-child(3) .current")
            .attr("data-value") || "";
  
        var $guestInputs = $form.find(".guest-item input");
        var guests = {
          adults: $guestInputs.eq(0).val() || "0",
          children: $guestInputs.eq(1).val() || "0",
        };
  
        var minPrice = $form.find('input[name="min-value"]').val() || "";
        var maxPrice = $form.find('input[name="max-value"]').val() || "";
  
        var amenities = $form
          .find(".tf-checkbox:checked")
          .map(function () {
            return $(this).attr("id");
          })
          .get()
          .join(",");
  
        var queryString = new URLSearchParams({
          location: locationValue,
          date: dateValue,
          type: tourType,
          adults: guests.adults,
          children: guests.children,
          minPrice: minPrice,
          maxPrice: maxPrice,
          amenities: amenities,
        }).toString();
  
        window.location.href = new URL("search.html?" + queryString, document.baseURI).href;
      });
    });
  };

  var initRangeSlider = function () {
    // Skip setup when pages do not include range slider markup or libraries.
    if (!$('.slider-range').length || typeof wNumb === 'undefined' || typeof noUiSlider === 'undefined') {
      return;
    }

    var moneyFormat = wNumb({
        decimals: 0,
        thousand: ",",
        prefix: "$",
    });

    $(".slider-range").each(function () {
      var $slider = $(this);

      noUiSlider.create(this, {
          start: [0, 10000],
          step: 1,
          range: {
              min: [0],
              max: [10000],
          },
          format: moneyFormat,
          connect: true,
      });

      $slider.find(".noUi-handle").each(function () {
          $(this).on("click", function () {
              $(this).css("width", "50px");
          });
      });

      this.noUiSlider.on("update", function (values, handle) {
          var $parent = $slider.parent();
          var value1 = $parent.find(".slider-range-value1");
          var value2 = $parent.find(".slider-range-value2");
          var minInput = $parent.find("[name='min-value']");
          var maxInput = $parent.find("[name='max-value']");

          if (value1.length) value1.text(values[0]);
          if (value2.length) value2.text(values[1]);
          if (minInput.length) minInput.val(moneyFormat.from(values[0]));
          if (maxInput.length) maxInput.val(moneyFormat.from(values[1]));
      });
    });
  };

  document.addEventListener("DOMContentLoaded", () => {
    function initAccordion(itemSelector) {
      const items = document.querySelectorAll(itemSelector);
  
      items.forEach((item) => {
        const collapse = item.querySelector(".collapse");
        if (!collapse) return;
  
        if (collapse.classList.contains("show")) {
          item.classList.add("active");
        }
        collapse.addEventListener("show.bs.collapse", () => {
          items.forEach((other) => {
            if (other !== item) {
              const otherCollapse = other.querySelector(".collapse");
              const instance = bootstrap.Collapse.getInstance(otherCollapse);
  
              if (instance) {
                instance.hide();
              }
              other.classList.remove("active");
            }
          });
  
          item.classList.add("active");
        });
  
        collapse.addEventListener("hide.bs.collapse", () => {
          item.classList.remove("active");
        });
      });
    }
  
    // INIT FAQ
    initAccordion(".faq-item");
  
    // INIT TOUR PLAN
    initAccordion(".property-schedule .tour-plan-item");
  });

  var peopleTourWidget = function () {
    var $peopleWidget = $('.widget-people-tour');

    if (!$peopleWidget.length) return;

    var $current = $peopleWidget.find('.current');
    var $guestItems = $peopleWidget.find('.guest-item');

    if (!$guestItems.length) return;

    $guestItems.each(function () {
        var $item = $(this);
        var $minus = $item.find('.minus');
        var $plus = $item.find('.plus');
        var $input = $item.find('input');

        $minus.on('click', function (e) {
            e.preventDefault();
            e.stopPropagation();

            var value = parseInt($input.val(), 10) || 0;

            if (value > 0) {
                $input.val(value - 1);
                updatePeopleCurrent();
            }
        });

        $plus.on('click', function (e) {
            e.preventDefault();
            e.stopPropagation();

            var value = parseInt($input.val(), 10) || 0;
            $input.val(value + 1);
            updatePeopleCurrent();
        });

        $input.on('change', function () {
            if (parseInt($input.val(), 10) < 0 || $input.val() === '') {
                $input.val(0);
            }

            updatePeopleCurrent();
        });
    });

    var updatePeopleCurrent = function () {
        var adults = parseInt($guestItems.eq(0).find('input').val(), 10) || 0;
        var children = parseInt($guestItems.eq(1).find('input').val(), 10) || 0;

        var parts = [];

        if (adults > 0) {
            parts.push(adults + ' Adult' + (adults > 1 ? 's' : ''));
        }

        if (children > 0) {
            parts.push(children + ' Child' + (children > 1 ? 'ren' : ''));
        }

        var text = parts.length > 0 ? parts.join(' - ') : 'Select guests';

        if ($current.length) {
            $current.text(text);
        }
    };

    updatePeopleCurrent();
  };

  var normalizeButtonArrowIcons = function () {
    var arrowSelector = '.tf-btn img.icon[src*="icon-arrow-right.svg"]';
    var arrowImages = document.querySelectorAll(arrowSelector);

    if (!arrowImages.length) return;

    arrowImages.forEach(function (img) {
      var fontArrow = document.createElement('span');
      fontArrow.className = 'icon icon-arrow-right btn-arrow-icon';
      fontArrow.setAttribute('aria-hidden', 'true');
      img.replaceWith(fontArrow);
    });
  };

  var leadModalStylesInit = function () {
    if (!document.getElementById("registerInterestModalStyles")) {
      var style = document.createElement("style");
      style.id = "registerInterestModalStyles";
      style.textContent =
        ".register-interest-modal .modal-content{border-radius:16px;border:0;overflow:hidden}" +
        ".register-interest-modal .modal-header{padding:18px 22px;border-bottom:1px solid #efefef}" +
        ".register-interest-modal .modal-body{padding:20px 22px 24px}" +
        ".register-interest-modal .form-control{height:46px;border-radius:10px}" +
        ".register-interest-modal .field-label{display:block;margin-bottom:7px;font-weight:600;color:#1f1f1f}" +
        ".register-interest-modal .submit-wrap{margin-top:10px}" +
        ".register-interest-modal .register-interest-feedback{margin-top:12px;font-size:14px;color:#1e8e3e}";
      document.head.appendChild(style);
    }
  };

  var brochureRequestFormInit = function () {
    var form = document.getElementById("brochureRequestForm");
    if (!form) return;
    var motorcycleLabels = {
      "honda-crf-150cc": "Honda CRF 150CC",
      "yamaha-wr-155cc": "Yamaha WR 155CC",
      "honda-cb-150cc": "Honda CB 150CC",
      "kawasaki-klx-150cc": "Kawasaki KLX 150CC",
    };
    var mobileInput = form.querySelector('[name="mobile"]');
    var consentInput = form.querySelector('[name="consent"]');
    var submitBtn = form.querySelector('button[type="submit"]');
    var feedback = form.querySelector('[role="status"]');
    var whatsappLink = form.querySelector("[data-brochure-whatsapp]");
    var pillionDetails = form.querySelector("#pillionDetails");
    var pillionInputs = Array.from(form.querySelectorAll('[name="pillion_name"], [name="pillion_age"]'));
    var preferredRouteInputs = Array.from(form.querySelectorAll('[name="preferred_routes"]'));
    var pending = false;

    function updatePillionFields() {
      var isPillion = form.querySelector('[name="rider_type"]:checked').value === "pillion";
      pillionDetails.hidden = !isPillion;
      pillionInputs.forEach(function (input) {
        input.disabled = !isPillion;
        input.required = isPillion;
        if (!isPillion) input.value = "";
      });
    }

    form.querySelectorAll('[name="rider_type"]').forEach(function (input) {
      input.addEventListener("change", updatePillionFields);
    });
    updatePillionFields();

    function updatePreferredRouteValidity() {
      var hasPreferredRoute = preferredRouteInputs.some(function (input) { return input.checked; });
      preferredRouteInputs[0].setCustomValidity(
        hasPreferredRoute ? "" : "Select at least one preferred travel direction.",
      );
    }

    preferredRouteInputs.forEach(function (input) {
      input.addEventListener("change", updatePreferredRouteValidity);
    });

    form.querySelectorAll("input").forEach(function (input) {
      input.addEventListener("input", function () { input.setCustomValidity(""); });
    });
    form.addEventListener("input", function () {
      whatsappLink.hidden = true;
      if (!pending) feedback.textContent = "";
    });

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      if (pending) return;

      var mobile = mobileInput.value.trim().replace(/[\s()-]/g, "");
      mobileInput.setCustomValidity(/^\+[1-9]\d{7,14}$/.test(mobile)
        ? "" : "Enter your number with its country code, for example +919876543210.");
      form.querySelectorAll('[name="name"], [name="location"], [name="pillion_name"]').forEach(function (input) {
        input.value = input.value.trim();
      });
      var emailInput = form.querySelector('[name="email"]');
      emailInput.setCustomValidity(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim())
        ? "" : "Enter a valid email address.");
      updatePreferredRouteValidity();
      if (!form.reportValidity()) return;

      var payload = {
        lead_type: "brochure_request",
        brochure_form_version: 4,
        rider_type: form.querySelector('[name="rider_type"]:checked').value,
        motorcycle: form.querySelector('[name="motorcycle"]:checked').value,
        name: form.querySelector('[name="name"]').value.trim(),
        age: Number(form.querySelector('[name="age"]').value),
        pillion_name: pillionDetails.hidden ? "" : form.querySelector('[name="pillion_name"]').value.trim(),
        pillion_age: pillionDetails.hidden ? "" : Number(form.querySelector('[name="pillion_age"]').value),
        preferred_routes: Array.from(form.querySelectorAll('[name="preferred_routes"]:checked'))
          .map(function (input) { return input.value; }),
        location: form.querySelector('[name="location"]').value.trim(),
        email: form.querySelector('[name="email"]').value.trim(),
        mobile: mobile,
        consent: consentInput.checked,
        source_page: window.location.pathname,
      };

      pending = true;
      submitBtn.disabled = true;
      form.querySelectorAll("input").forEach(function (input) { input.disabled = true; });
      form.setAttribute("aria-busy", "true");
      feedback.textContent = "Saving your request before opening WhatsApp...";
      whatsappLink.hidden = true;
      var controller = new AbortController();
      var timeout = window.setTimeout(function () { controller.abort(); }, 30000);

      try {
        var webhookUrl = window.BOOKING_WEBHOOK_URL;
        if (!webhookUrl) throw new Error("The brochure request service is not configured.");

        var capabilitiesResponse = await fetch(webhookUrl, { signal: controller.signal });
        if (!capabilitiesResponse.ok) throw new Error("The brochure request service is unavailable.");
        var capabilities = await capabilitiesResponse.json();
        if (capabilities.supports_brochure_requests !== true ||
            !Array.isArray(capabilities.supported_brochure_form_versions) ||
            !capabilities.supported_brochure_form_versions.includes(4)) {
          throw new Error("The brochure details service needs an update. Please contact IBEXMOTO directly.");
        }

        var response = await fetch(webhookUrl, {
          method: "POST",
          signal: controller.signal,
          headers: { "Content-Type": "text/plain;charset=UTF-8" },
          body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error("Unable to save your request. Please try again.");
        var result = await response.json();
        if (!result.ok || result.type !== "brochure_request" || !result.request_id) {
          throw new Error("Unable to confirm that your request was saved. Please try again.");
        }

        var message = "*Java Expedition - Brochure Request*\n\n" +
          "Request reference: " + result.request_id + "\n" +
          "Travelling as: " + (payload.rider_type === "rider" ? "Solo rider" : "With pillion") + "\n" +
          "Selected ride: " + motorcycleLabels[payload.motorcycle] + "\n" +
          "Name: " + payload.name + "\n" +
          "Age: " + payload.age + "\n" +
          (payload.rider_type === "pillion"
            ? "Pillion name: " + payload.pillion_name + "\nPillion age: " + payload.pillion_age + "\n"
            : "") +
          "Preferred direction(s): " + payload.preferred_routes.map(function (route) {
            return route === "batch-1"
              ? "Bali to Yogyakarta (Apr 1-11, 2027)"
              : "Yogyakarta to Bali (Apr 12-22, 2027)";
          }).join(", ") + "\n" +
          "Location: " + payload.location + "\n" +
          "Email: " + payload.email + "\n" +
          "WhatsApp number: " + mobile + "\n\n" +
          "Please send me the Java expedition brochure.\n" +
          "I consent to IBEXMOTO contacting me on WhatsApp about this brochure request.";
        whatsappLink.href = "https://wa.me/917904005588?text=" + encodeURIComponent(message);
        whatsappLink.hidden = false;
        feedback.textContent = "Request saved as pending manual confirmation. Press Send in WhatsApp. " +
          "Our team will check the sender's number and send your brochure. " +
          "If WhatsApp does not open, use the link below.";
        window.location.assign(whatsappLink.href);
      } catch (error) {
        console.error("Brochure request error:", error);
        feedback.textContent = error.name === "AbortError"
          ? "The request timed out. Please try again."
          : error.message || "Unable to save your request. Please try again.";
      } finally {
        window.clearTimeout(timeout);
        pending = false;
        submitBtn.disabled = false;
        form.querySelectorAll("input").forEach(function (input) { input.disabled = false; });
        form.removeAttribute("aria-busy");
      }
    });
  };

  var registerInterestModalInit = function () {
    var triggerButtons = Array.from(document.querySelectorAll(".register-account"));
    if (!triggerButtons.length) return;

    var registerInterestTriggers = triggerButtons.filter(function (btn) {
      return /register\s*interest/i.test((btn.textContent || "").trim());
    });

    if (!registerInterestTriggers.length) return;
    leadModalStylesInit();

    var modalEl = document.getElementById("registerInterestModal");
    if (!modalEl) {
      modalEl = document.createElement("div");
      modalEl.className = "modal fade register-interest-modal";
      modalEl.id = "registerInterestModal";
      modalEl.tabIndex = -1;
      modalEl.setAttribute("aria-hidden", "true");
      modalEl.innerHTML =
        '<div class="modal-dialog modal-dialog-centered">' +
          '<div class="modal-content">' +
            '<div class="modal-header">' +
              '<h4 class="modal-title">Register Interest</h4>' +
              '<button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>' +
            '</div>' +
            '<div class="modal-body">' +
              '<form id="registerInterestForm" data-webhook-url="" novalidate>' +
                '<div class="mb-3">' +
                  '<label class="field-label" for="ri_name">Name</label>' +
                  '<input type="text" class="form-control" id="ri_name" name="name" required>' +
                '</div>' +
                '<div class="mb-3">' +
                  '<label class="field-label" for="ri_email">Email</label>' +
                  '<input type="email" class="form-control" id="ri_email" name="email" required>' +
                '</div>' +
                '<div class="mb-3">' +
                  '<label class="field-label" for="ri_mobile">Mobile</label>' +
                  '<input type="tel" class="form-control" id="ri_mobile" name="mobile" required>' +
                '</div>' +
                '<div class="mb-3">' +
                  '<label class="field-label" for="ri_location">Location</label>' +
                  '<input type="text" class="form-control" id="ri_location" name="location" placeholder="Your Location" required>' +
                '</div>' +
                '<input type="hidden" id="ri_expedition" name="expedition" value="Register Interest">' +
                '<div class="submit-wrap">' +
                  '<button type="submit" class="tf-btn primary hover-1 w-100">Join the Adventure</button>' +
                '</div>' +
                '<p class="register-interest-feedback" id="registerInterestFeedback" style="display:none;">Thanks for registering your interest.</p>' +
              '</form>' +
            '</div>' +
          '</div>' +
        '</div>';
      document.body.appendChild(modalEl);
    }

    var modalInstance = typeof bootstrap !== "undefined" && bootstrap.Modal
      ? bootstrap.Modal.getOrCreateInstance(modalEl)
      : null;

    var registerForm = modalEl.querySelector("#registerInterestForm");
    var feedback = modalEl.querySelector("#registerInterestFeedback");
    var mobileInput = modalEl.querySelector("#ri_mobile");
    var modalTitle = modalEl.querySelector(".modal-title");
    var expeditionInput = modalEl.querySelector("#ri_expedition");

    var REGISTER_INTEREST_WEBHOOK_URL = (window.REGISTER_INTEREST_WEBHOOK_URL || "").trim();
    var BOOKING_WEBHOOK_URL = (window.BOOKING_WEBHOOK_URL || "").trim();

    function resetRegisterInterestFormState() {
      if (!registerForm) return;

      registerForm.reset();
      registerForm
        .querySelectorAll("input, select, textarea")
        .forEach(function (input) {
          input.setCustomValidity("");
          input.classList.remove("is-invalid", "is-valid");
        });

      if (feedback) {
        feedback.style.display = "none";
        feedback.textContent = "";
      }
    }

    function getRegisterWebhookUrl() {
      var fromForm = (registerForm?.dataset?.webhookUrl || "").trim();
      return fromForm || REGISTER_INTEREST_WEBHOOK_URL || BOOKING_WEBHOOK_URL || "";
    }

    async function submitRegisterInterestLead(payload) {
      var webhookUrl = getRegisterWebhookUrl();
      if (!webhookUrl) {
        return { skipped: true };
      }

      var requestBody = JSON.stringify(payload);

      if (navigator.sendBeacon) {
        var blob = new Blob([requestBody], {
          type: "text/plain;charset=UTF-8",
        });
        var queued = navigator.sendBeacon(webhookUrl, blob);
        if (queued) {
          return { skipped: false, transport: "sendBeacon" };
        }
      }

      await fetch(webhookUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
        body: requestBody,
        keepalive: true,
      });

      return { skipped: false, transport: "no-cors" };
    }

    function getExpeditionNameFromTrigger(triggerButton) {
      if (!triggerButton) return "";

      var expeditionTitle = "";
      var cardRoot = triggerButton.closest(".item, .archive-bottom, .swiper-slide, .tour-item");
      if (cardRoot) {
        var titleEl = cardRoot.querySelector(".tour-title, .title, h5");
        if (titleEl) {
          expeditionTitle = (titleEl.textContent || "").trim();
        }
      }

      if (!expeditionTitle) {
        var dataTitle = (triggerButton.getAttribute("data-expedition") || "").trim();
        if (dataTitle) {
          expeditionTitle = dataTitle;
        }
      }

      if (!expeditionTitle) {
        expeditionTitle = "Register Interest";
      }

      return expeditionTitle;
    }

    function isValidMobileNumber(value) {
      var cleaned = (value || "").replace(/\D/g, "");
      return cleaned.length >= 10 && cleaned.length <= 15;
    }

    if (registerForm) {
      registerForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        var isValid = registerForm.checkValidity();
        if (mobileInput) {
          var mobileValue = (mobileInput.value || "").trim();
          if (!isValidMobileNumber(mobileValue)) {
            mobileInput.setCustomValidity("Enter a valid mobile number (10-15 digits).");
            isValid = false;
          } else {
            mobileInput.setCustomValidity("");
          }
        }

        if (!isValid) {
          registerForm.reportValidity();
          return;
        }

        var submitBtn = registerForm.querySelector('button[type="submit"]');
        if (submitBtn) {
          submitBtn.disabled = true;
        }

        var payload = {
          lead_type: "register_interest",
          source_page: getCanonicalPageName(),
          expedition: (expeditionInput?.value || modalTitle?.textContent || "Register Interest").trim(),
          name: (registerForm.querySelector("#ri_name")?.value || "").trim(),
          email: (registerForm.querySelector("#ri_email")?.value || "").trim(),
          mobile: (registerForm.querySelector("#ri_mobile")?.value || "").trim(),
          location: (registerForm.querySelector("#ri_location")?.value || "").trim(),
          submitted_at: new Date().toISOString(),
          send_email: true,
        };

        try {
          await submitRegisterInterestLead(payload);

          if (feedback) {
            feedback.textContent = "Thanks for registering your interest. We'll share expedition updates with you shortly.";
            feedback.style.color = "#1e8e3e";
            feedback.style.display = "block";
          }

          setTimeout(function () {
            if (modalInstance) {
              modalInstance.hide();
            }
            resetRegisterInterestFormState();
          }, 900);
        } catch (error) {
          if (feedback) {
            feedback.textContent = "Unable to submit right now. Please try again.";
            feedback.style.color = "#d93025";
            feedback.style.display = "block";
          }
          console.error("Register interest webhook error:", error);
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
          }
        }
      });
    }

    registerInterestTriggers.forEach(function (btn) {
      btn.addEventListener("click", function (event) {
        event.preventDefault();

        resetRegisterInterestFormState();

        if (modalTitle) {
          modalTitle.textContent = getExpeditionNameFromTrigger(btn);
        }

        if (expeditionInput && modalTitle) {
          expeditionInput.value = modalTitle.textContent;
        }

        if (modalInstance) {
          modalInstance.show();
          setTimeout(function () {
            var firstInput = modalEl.querySelector("#ri_name");
            if (firstInput) firstInput.focus();
          }, 150);
        }
      });
    });

    modalEl.addEventListener("hidden.bs.modal", function () {
      resetRegisterInterestFormState();
    });
  };

  var contactFormInit = function () {
    var form = document.getElementById("contactform");
    if (!form) return;
    var messageField = form.querySelector('#message');
    var feedbackEl = document.createElement("p");
    feedbackEl.style.display = "none";
    feedbackEl.style.marginTop = "12px";
    feedbackEl.style.fontSize = "14px";
    form.appendChild(feedbackEl);

    if (!document.getElementById("contactThanksModalStyles")) {
      var style = document.createElement("style");
      style.id = "contactThanksModalStyles";
      style.textContent =
        ".contact-thanks-modal .modal-content{border-radius:16px;border:0;overflow:hidden}" +
        ".contact-thanks-modal .modal-body{padding:22px 24px;text-align:center}" +
        ".contact-thanks-modal .thanks-title{margin:0 0 8px;font-size:24px;font-weight:700}" +
        ".contact-thanks-modal .thanks-text{margin:0;color:#5c5e61}";
      document.head.appendChild(style);
    }

    var modalEl = document.getElementById("contactThanksModal");
    if (!modalEl) {
      modalEl = document.createElement("div");
      modalEl.className = "modal fade contact-thanks-modal";
      modalEl.id = "contactThanksModal";
      modalEl.tabIndex = -1;
      modalEl.setAttribute("aria-hidden", "true");
      modalEl.innerHTML =
        '<div class="modal-dialog modal-dialog-centered">' +
          '<div class="modal-content">' +
            '<div class="modal-body">' +
              '<h4 class="thanks-title">Thank You</h4>' +
              '<p class="thanks-text">Thanks for reaching us. We will get in touch soon.</p>' +
            '</div>' +
          '</div>' +
        '</div>';
      document.body.appendChild(modalEl);
    }

    var thanksModal = typeof bootstrap !== "undefined" && bootstrap.Modal
      ? bootstrap.Modal.getOrCreateInstance(modalEl)
      : null;

    var BOOKING_WEBHOOK_URL = (window.BOOKING_WEBHOOK_URL || "").trim();
    var REGISTER_INTEREST_WEBHOOK_URL = (window.REGISTER_INTEREST_WEBHOOK_URL || "").trim();

    function getContactWebhookUrl() {
      var fromForm = (form?.dataset?.webhookUrl || "").trim();
      return fromForm || REGISTER_INTEREST_WEBHOOK_URL || BOOKING_WEBHOOK_URL || "";
    }

    function showContactFeedback(message, isError) {
      if (!feedbackEl) return;
      feedbackEl.textContent = message;
      feedbackEl.style.display = "block";
      feedbackEl.style.color = isError ? "#d93025" : "#1e8e3e";
    }

    async function submitContactLead(payload) {
      var webhookUrl = getContactWebhookUrl();
      if (!webhookUrl) {
        throw new Error("Webhook URL not configured.");
      }

      var requestBody = JSON.stringify(payload);

      if (navigator.sendBeacon) {
        var blob = new Blob([requestBody], {
          type: "text/plain;charset=UTF-8",
        });
        var queued = navigator.sendBeacon(webhookUrl, blob);
        if (queued) {
          return { ok: true, transport: "sendBeacon" };
        }
      }

      await fetch(webhookUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
        body: requestBody,
        keepalive: true,
      });

      return { ok: true, transport: "no-cors" };
    }

    var requiredFields = ["name", "email", "phone", "interest", "message"];
    var phoneField = form.querySelector("#phone");

    function validateContactPhone(showMessage) {
      if (!phoneField) return true;

      var digits = phoneField.value.replace(/\D/g, "");
      var isPlaceholder = /^(.)\1+$/.test(digits) ||
        ["1000000000", "1234567890", "0123456789"].indexOf(digits) !== -1;
      var isValid = digits.length >= 7 && digits.length <= 15 && !isPlaceholder;
      phoneField.setCustomValidity(isValid ? "" : "Enter a valid phone number.");
      if (!isValid && showMessage) phoneField.reportValidity();
      return isValid;
    }

    if (phoneField) {
      phoneField.addEventListener("input", function () {
        validateContactPhone(false);
      });
    }

    function countWords(value) {
      return (value || "")
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;
    }

    function validateContactMessage(showMessage) {
      if (!messageField) return true;

      var wordCount = countWords(messageField.value);
      if (wordCount > 60) {
        messageField.setCustomValidity("Message cannot be greater than 60 words.");
        if (showMessage) {
          messageField.reportValidity();
        }
        return false;
      }

      messageField.setCustomValidity("");
      return true;
    }

    if (messageField) {
      messageField.addEventListener("input", function () {
        validateContactMessage(false);
      });
      messageField.addEventListener("blur", function () {
        validateContactMessage(true);
      });
    }

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      showContactFeedback("", false);
      feedbackEl.style.display = "none";

      var formData = new FormData(form);
      var hasAllRequired = requiredFields.every(function (field) {
        return (formData.get(field) || "").toString().trim() !== "";
      });

      var isMessageValid = validateContactMessage(true);
      var isPhoneValid = validateContactPhone(true);

      if (!hasAllRequired || !form.checkValidity() || !isMessageValid || !isPhoneValid) {
        form.reportValidity();
        return;
      }

      var submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;

      var payload = {
        lead_type: "contact_enquiry",
        source_page: getCanonicalPageName(),
        name: (formData.get("name") || "").toString().trim(),
        email: (formData.get("email") || "").toString().trim(),
        phone: (formData.get("phone") || "").toString().trim(),
        interest: (formData.get("interest") || "").toString().trim(),
        message: (formData.get("message") || "").toString().trim(),
        website: (formData.get("website") || "").toString().trim(),
        submitted_at: new Date().toISOString(),
        send_email: true,
      };

      try {
        await submitContactLead(payload);
        form.reset();
        showContactFeedback("Thanks for reaching us. We will get in touch soon.", false);
        if (thanksModal) {
          thanksModal.show();
        } else {
          alert("Thanks for reaching us. We will get in touch soon.");
        }
      } catch (error) {
        console.error("Contact form webhook error:", error);
        showContactFeedback(error && error.message ? error.message : "Unable to submit right now. Please try again.", true);
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  };

  document.addEventListener("DOMContentLoaded", () => {
    // ===== HANDLE STAR RATING =====
    document.querySelectorAll(".list-star").forEach((list) => {
      const stars = list.querySelectorAll(".icon-star");
      const input = list.parentElement.querySelector('input[type="hidden"]');
  
      if (!input || stars.length === 0) return;
  
      stars.forEach((star) => {
        const value = star.dataset.value;
        if (!value) return;
  
        // Hover effect
        star.addEventListener("mouseenter", () => {
          stars.forEach((s) => {
            s.classList.toggle(
              "active",
              Number(s.dataset.value) <= Number(value),
            );
          });
        });
  
        // Remove hover
        list.addEventListener("mouseleave", () => {
          stars.forEach((s) => {
            s.classList.remove("active");
            s.classList.toggle(
              "selected",
              Number(s.dataset.value) <= Number(input.value),
            );
          });
        });
  
        // Click select
        star.addEventListener("click", () => {
          input.value = value;
  
          stars.forEach((s) => {
            s.classList.toggle(
              "selected",
              Number(s.dataset.value) <= Number(value),
            );
          });
        });
      });
    });
  
    // ===== HANDLE FORM SUBMIT =====
    const form = document.getElementById("commentForm");
  
    if (!form) return;
  
    form.addEventListener("submit", (e) => {
      e.preventDefault();
  
      const data = new FormData(form);
  
      // Check rating
      const ratings = [
        "rating_location",
        "rating_rooms",
        "rating_amenities",
        "rating_price",
        "rating_services",
        "rating_food",
      ];
  
      for (let rate of ratings) {
        const value = data.get(rate);
  
        if (!value || value === "0") {
          alert("Please rate all categories");
          return;
        }
      }
  
      // Reset form
      form.reset();
  
      document.querySelectorAll(".icon-star").forEach((star) => {
        star.classList.remove("active", "selected");
      });
    });
  });

  document.addEventListener("DOMContentLoaded", () => {
    const wrap = document.querySelector(".wg-review-summary");
    if (!wrap) return;
  
    const maxScore = Number(wrap.dataset.max || 5);
    const count = tour_data_detail.reviewData.length;
  
    // RANGE
    const fields = Object.keys(tour_data_detail.reviewData[0]);
  
    const avgByField = {};
    fields.forEach((field) => {
      const total = tour_data_detail.reviewData.reduce(
        (sum, r) => sum + r[field],
        0,
      );
      avgByField[field] = total / count;
    });
  
    const totalAvg =
      Object.values(avgByField).reduce((s, v) => s + v, 0) / fields.length;
  
    // FIX
    wrap.querySelector(".score-value").textContent = totalAvg.toFixed(1);
  
    wrap.querySelector(".rating-count").textContent = count;
  
    renderStars(
      wrap.querySelector(".rating-summary .list-star"),
      Math.floor(totalAvg),
      maxScore,
    );
  
    // Avg Categories
    document.querySelectorAll(".box-breakdown-item").forEach((item) => {
      const label = item.querySelector("label").textContent.toLowerCase();
  
      const key = mapLabelToKey(label);
      if (!key || !avgByField[key]) return;
  
      const rate = avgByField[key];
  
      item.querySelector(".total-rate").textContent = rate.toFixed(1);
  
      renderStars(item.querySelector(".list-star"), Math.floor(rate), maxScore);
  
      item.querySelector(".progress-bar").style.width =
        (rate / maxScore) * 100 + "%";
    });
  
    // === RENDER RATE ===
    const rateWrap = document.querySelector(".rate");
    if (rateWrap) {
      const ratingText = rateWrap.querySelector(".rating-text");
      const ratingCount = rateWrap.querySelector(".rating-count");
      const listStar = rateWrap.querySelector(".list-star");
  
      if (ratingText) ratingText.textContent = totalAvg.toFixed(1);
      if (ratingCount) ratingCount.textContent = count;
      if (listStar) renderStars(listStar, Math.floor(totalAvg), maxScore);
    }
  });
  
  function renderStars(ul, active, max) {
    ul.innerHTML = "";
    for (let i = 1; i <= max; i++) {
      const li = document.createElement("li");
      li.className = i <= active ? "icon icon-star" : "icon icon-star ic-empty";
      ul.appendChild(li);
    }
  }
  
  function mapLabelToKey(label) {
    const map = {
      location: "location",
      rooms: "rooms",
      amenities: "amenities",
      price: "price",
      services: "services",
      food: "food",
    };
    return map[label] || null;
  }

  document.addEventListener("DOMContentLoaded", () => {
    const inputs = document.querySelectorAll(".otp-input");
    if (!inputs.length) return;
  
    // Focus first input modal shown
    const modalOTP = document.getElementById("modalOTP");
    if (modalOTP) {
      modalOTP.addEventListener("shown.bs.modal", () => {
        inputs[0].focus();
      });
    }

    const otpForm = document.getElementById("otpForm");
    const btnOtpContinue = document.getElementById("btnOtpContinue");

    if (!otpForm || !btnOtpContinue) return;

    otpForm.addEventListener("paste", (e) => {
      const paste = e.clipboardData.getData("text").replace(/\D/g, "");
      if (paste.length === inputs.length) {
        inputs.forEach((input, i) => {
          input.value = paste[i];
        });
        inputs[inputs.length - 1].focus();
      }
    });

    // Get OTP value on submit
    btnOtpContinue.addEventListener("click", (e) => {
      e.preventDefault();
      const otp = Array.from(inputs)
        .map((i) => i.value)
        .join("");
      console.log("OTP:", otp);
    });

    inputs.forEach((input, index) => {
      // NumberOnly
      input.addEventListener("input", (e) => {
        const value = e.target.value.replace(/\D/g, "");
        e.target.value = value;

        if (value && index < inputs.length - 1) {
          inputs[index + 1].focus();
        }
      });

      // Backspace
      input.addEventListener("keydown", (e) => {
        if (e.key === "Backspace" && !input.value && index > 0) {
          inputs[index - 1].focus();
        }
      });
    });
  });

  // document.addEventListener("DOMContentLoaded", function () {
  //   const form = document.getElementById("loginForm");
  
  //   form.addEventListener("submit", function (e) {
  //     e.preventDefault();
  
  //     alert("Login thành công ");
  
  //     const modal = bootstrap.Modal.getInstance(
  //       document.getElementById("modalLogin"),
  //     );
  //     modal.hide();
  //   });
  // }
//);

  // Dom Ready
  $(function () {

    applyLocalRouteFallback();
    normalizeActionHashLinks();
    enableSamePageHashNavigation();
    optimizeMediaLoading();
    ensureHeroVideoPlayback();
    forcePageTopOnLoad();
    refreshPageOnFormSubmit();

    preloadRemove();
    backToTopProgress();
    breadcrumbDynamic();
    handleHeaderScroll();
    autoPopupInit();
    mobileMenuToggle();
    mobileSubmenuLevel1();
    mobileSubmenuLevel2();
    activeMenu();
    wishlistToggle();
    filterWishlist();
    setActiveMenu();
    formSearchSubmit();
    initRangeSlider();
    peopleTourWidget();
    normalizeNavigationLinks();
    window.setTimeout(normalizeNavigationLinks, 0);
    window.setTimeout(normalizeNavigationLinks, 500);
    normalizeButtonArrowIcons();
    registerInterestModalInit();
    brochureRequestFormInit();
    contactFormInit();

  });
})(jQuery);
