function initSharedFooter() {
    const normalizePathname = function (pathname) {
        let path = new URL(pathname || "/", document.baseURI).pathname;
        const basePath = new URL(document.baseURI).pathname;
        if (basePath !== "/" && path.indexOf(basePath) === 0) {
            path = "/" + path.slice(basePath.length);
        }
        return path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;
    };

    const getActiveRouteKey = function (pathname) {
        const normalizedPath = normalizePathname(pathname || "/");
        const pathKey = normalizedPath.replace(/^\/+/, "");
        const baseName = pathKey.split("/").filter(Boolean).pop() || "";

        if (normalizedPath === "/" || pathKey === "index.html") return "/";
        if (normalizedPath === "/about" || pathKey === "aboutus.html" || pathKey === "about/index.html" || baseName === "aboutus.html") return "/about";
        if (normalizedPath === "/contact" || pathKey === "contactus.html" || pathKey === "contact/index.html" || baseName === "contactus.html") return "/contact";
        if (normalizedPath === "/gallery" || pathKey === "gallery.html") return "/gallery";
        if (normalizedPath === "/tours" || pathKey === "liststylefullwidth.html" || pathKey === "toursingle1.html" || pathKey === "tours/index.html" || pathKey === "tours/ladhak-expedition/index.html" || pathKey.indexOf("tours/") === 0 || baseName === "liststylefullwidth.html" || baseName === "toursingle1.html" || baseName === "index.html" && pathKey.indexOf("tours/") === 0) return "/tours";
        if (normalizedPath === "/journal" || pathKey === "bloggrid.html" || baseName === "bloggrid.html" || baseName.indexOf("blogdetail") === 0 || pathKey.indexOf("journal/") === 0) return "/journal";

        return normalizedPath;
    };

    const applyDesktopActiveMenu = function () {
        const currentRoute = getActiveRouteKey(window.location.pathname);
        const links = document.querySelectorAll('.menu-nav .nav-link, .mobile-menu .mobile-dropdown');

        links.forEach(function (link) {
            const href = link.getAttribute('href') || '';
            const linkRoute = getActiveRouteKey(href);
            const isActive = linkRoute === currentRoute;

            link.classList.toggle('active', isActive);

            const parentMenu = link.closest('.menu-item, .nav-item');
            if (parentMenu) {
                parentMenu.classList.toggle('active', isActive);
            }
        });
    };

    document.querySelectorAll('.floating-social-icons, .whatsapp-float').forEach(function (node) {
        node.remove();
    });

    if (!document.querySelector('.shared-floating-socials')) {
        const floatingSocials = document.createElement('div');
        floatingSocials.className = 'floating-social-icons shared-floating-socials';
        floatingSocials.innerHTML = `
            <a href="https://wa.me/917904005588?text=Hello%20IBEXMOTO" target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp" class="floating-social-icon whatsapp-shared-icon">
                <svg width="20" height="20" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
                    <path d="M16 3C8.82 3 3 8.82 3 16c0 2.5.73 4.93 2.1 7L3 29l6.22-2.04A12.9 12.9 0 0 0 16 29c7.18 0 13-5.82 13-13S23.18 3 16 3zm0 23.6c-2.03 0-4.01-.55-5.73-1.6l-.41-.24-3.69 1.21 1.2-3.59-.27-.43A10.5 10.5 0 1 1 16 26.6zm5.76-7.88c-.31-.15-1.82-.9-2.11-1-.28-.1-.48-.15-.68.16s-.78 1-.96 1.21c-.17.2-.35.23-.66.08-.31-.15-1.29-.47-2.46-1.5-.91-.81-1.53-1.8-1.71-2.11-.18-.31-.02-.48.13-.63.13-.13.31-.35.46-.53.15-.18.2-.31.31-.51.1-.2.05-.38-.03-.53-.08-.15-.68-1.63-.93-2.23-.25-.6-.5-.51-.68-.52h-.58c-.2 0-.53.08-.8.38-.28.31-1.06 1.03-1.06 2.5s1.08 2.89 1.23 3.09c.15.2 2.12 3.24 5.13 4.54.72.31 1.29.49 1.73.63.73.23 1.39.2 1.92.12.58-.09 1.82-.74 2.08-1.46.26-.72.26-1.33.18-1.46-.08-.13-.28-.21-.59-.36z"/>
                </svg>
            </a>
            <a href="https://www.instagram.com/ibexmoto?igsh=MTRmY3N2NzZ4MnVhdA==" target="_blank" rel="noopener noreferrer" aria-label="Visit our Instagram page" class="floating-social-icon instagram-icon">
                <span class="icon-instgram" aria-hidden="true"></span>
            </a>
            <a href="https://www.facebook.com/share/1G8mAwzE63/" target="_blank" rel="noopener noreferrer" aria-label="Visit our Facebook page" class="floating-social-icon facebook-icon">
                <span class="icon-facebook" aria-hidden="true"></span>
            </a>
        `;
        document.body.appendChild(floatingSocials);
    }

    const injectSharedFooter = async function () {
        const existingFooter = document.querySelector('footer.footer');

        let footerHtml = '';

        try {
            const response = await fetch(new URL('footer.html?v=20261105-5', document.baseURI), { credentials: 'same-origin' });
            if (response.ok) {
                footerHtml = await response.text();
            }
        } catch (error) {
            // Ignore and try fallback below.
        }

        if (!footerHtml) {
            try {
                const fallbackResponse = await fetch('footer.html?v=20261105-5', { credentials: 'same-origin' });
                if (fallbackResponse.ok) {
                    footerHtml = await fallbackResponse.text();
                }
            } catch (error) {
                return;
            }
        }

        if (!footerHtml) return;

        const parser = new DOMParser();
        const doc = parser.parseFromString(footerHtml, 'text/html');
        const newFooter = doc.querySelector('footer.footer');

        if (!newFooter) return;

        if (existingFooter) {
            existingFooter.replaceWith(newFooter);
        } else {
            const backToTopButton = document.getElementById('backtotop');
            if (backToTopButton) {
                backToTopButton.insertAdjacentElement('beforebegin', newFooter);
            } else {
                document.body.appendChild(newFooter);
            }
        }
    };

    injectSharedFooter();
    applyDesktopActiveMenu();
    window.setTimeout(applyDesktopActiveMenu, 0);
    window.setTimeout(applyDesktopActiveMenu, 500);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSharedFooter);
} else {
    initSharedFooter();
}
