/**
 * Google Analytics 4 — AL-Tecnology
 *
 * 1. Crea una propiedad en https://analytics.google.com/
 * 2. Admin → Flujos de datos → Web → copia el ID (formato G-XXXXXXXXXX)
 * 3. Pégalo abajo en GA4_MEASUREMENT_ID
 */
(function (global) {
    var GA4_MEASUREMENT_ID = "G-NVMD0LGR3Y";

    var loaded = false;

    function isConfigured() {
        return GA4_MEASUREMENT_ID
            && GA4_MEASUREMENT_ID.indexOf("G-") === 0
            && GA4_MEASUREMENT_ID.length > 3;
    }

    function loadGtag() {
        if (!isConfigured() || loaded) {
            return;
        }
        loaded = true;

        global.dataLayer = global.dataLayer || [];
        global.gtag = function () {
            global.dataLayer.push(arguments);
        };
        global.gtag("js", new Date());
        global.gtag("config", GA4_MEASUREMENT_ID, {
            send_page_view: true,
            page_location: global.location.href,
            page_title: document.title
        });

        var script = document.createElement("script");
        script.async = true;
        script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA4_MEASUREMENT_ID);
        document.head.appendChild(script);
    }

    function track(eventName, params) {
        if (!isConfigured()) {
            return;
        }
        if (!loaded) {
            loadGtag();
        }
        if (typeof global.gtag === "function") {
            global.gtag("event", eventName, params || {});
        }
    }

    function trackPageView(extra) {
        if (!isConfigured()) {
            return;
        }
        if (!loaded) {
            loadGtag();
        }
        var payload = Object.assign({
            page_location: global.location.href,
            page_title: document.title
        }, extra || {});
        if (typeof global.gtag === "function") {
            global.gtag("event", "page_view", payload);
        }
    }

    global.AlTechAnalytics = {
        MEASUREMENT_ID: GA4_MEASUREMENT_ID,
        isConfigured: isConfigured,
        track: track,
        trackPageView: trackPageView,
        trackSectionView: function (sectionId) {
            track("section_view", { section_id: sectionId || "" });
        },
        trackLeadSuccess: function (data) {
            track("generate_lead", {
                currency: "USD",
                value: 0,
                lead_source: "web_form",
                empresa: data && data.empresa ? data.empresa : undefined,
                tipo_empresa: data && data.tipo_empresa ? data.tipo_empresa : undefined
            });
        },
        trackLeadError: function (reason) {
            track("form_error", {
                form_name: "leadForm",
                error_message: reason ? String(reason).slice(0, 120) : "unknown"
            });
        },
        trackCatalogMode: function (mode) {
            track("catalog_tab", { catalog_mode: mode || "" });
        },
        trackQuoteClick: function (productId, productName) {
            track("select_item", {
                item_id: productId || "",
                item_name: productName || "",
                content_type: "quote_cta"
            });
        },
        trackCtaClick: function (ctaName, location) {
            track("cta_click", {
                cta_name: ctaName || "",
                cta_location: location || ""
            });
        },
        trackOutbound: function (url, linkText) {
            track("click", {
                link_url: url || "",
                link_text: linkText || "",
                outbound: true
            });
        }
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", loadGtag);
    } else {
        loadGtag();
    }

    global.addEventListener("hashchange", function () {
        var section = (global.location.hash || "#inicio").replace("#", "");
        trackPageView({ section_id: section });
        track("section_view", { section_id: section });
    });
})(window);
