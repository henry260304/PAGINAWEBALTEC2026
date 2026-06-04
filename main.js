(function () {

    var toggle = document.querySelector(".nav-toggle");

    var menu = document.getElementById("main-menu");

    function analytics() {
        return window.AlTechAnalytics || null;
    }

    function escapeHtml(text) {

        return String(text || "")

            .replace(/&/g, "&amp;")

            .replace(/</g, "&lt;")

            .replace(/>/g, "&gt;")

            .replace(/"/g, "&quot;");

    }



    function formatPrice(value) {

        var num = parseFloat(value);

        if (isNaN(num)) {

            return String(value || "");

        }

        return num.toLocaleString("es-NI", { minimumFractionDigits: 0, maximumFractionDigits: 2 });

    }



    function showFormFeedback(message, type) {

        var box = document.getElementById("formFeedback");

        if (!box) {

            return;

        }

        box.hidden = false;

        box.textContent = message;

        box.className = "form-feedback form-feedback--" + (type || "info");

    }



    function hideFormFeedback() {

        var box = document.getElementById("formFeedback");

        if (box) {

            box.hidden = true;

            box.textContent = "";

            box.className = "form-feedback";

        }

    }



    function parseServicioId(value) {

        if (!value) {

            return null;

        }

        if (String(value).indexOf("api-") === 0) {

            var id = parseInt(String(value).slice(4), 10);

            return isNaN(id) ? null : id;

        }

        return null;

    }



    function populateTiposEmpresa() {

        var select = document.getElementById("tipo_empresa");

        if (!select || !window.AlTechAPI) {

            return;

        }



        select.innerHTML = "";

        AlTechAPI.TIPOS_EMPRESA.forEach(function (tipo) {

            var opt = document.createElement("option");

            opt.value = tipo.id === "" ? "" : String(tipo.id);

            opt.textContent = tipo.label;

            if (tipo.id === "") {

                opt.disabled = true;

                opt.selected = true;

            }

            select.appendChild(opt);

        });

    }



    function renderApiServicios(servicios) {

        var grid = document.getElementById("api-catalog-grid");

        var status = document.getElementById("api-catalog-status");

        var selectGroup = document.getElementById("sistema-api-group");



        if (!grid || !Array.isArray(servicios) || servicios.length === 0) {

            if (status) {

                status.hidden = true;

            }

            if (selectGroup) {

                selectGroup.hidden = true;

            }

            return;

        }



        if (status) {

            status.hidden = false;

            status.textContent = "Productos cargados desde el catálogo en línea (" + servicios.length + ").";

        }



        grid.innerHTML = servicios.map(function (item) {

            var nombre = escapeHtml(item.NombreProducto);

            var categoria = escapeHtml(item.categoria_nombre || "Servicio");

            var precio = formatPrice(item.precio_base);

            var descripcion = escapeHtml(item.descripcionProducto || "Consulta disponibilidad y cotización con un asesor.");

            var quoteValue = "api-" + item.id;



            return (

                '<article class="product-card product-card--shop product-card--api" data-api-id="' + item.id + '">' +

                    '<div class="product-card__body">' +

                        '<span class="card-tag">' + categoria + '</span>' +

                        '<h3>' + nombre + '</h3>' +

                        '<p class="api-product-price">Desde $' + precio + ' USD</p>' +

                        '<p>' + descripcion + '</p>' +

                        '<a href="#contacto" class="btn-quote btn-quote--inline" data-quote-value="' + quoteValue + '">Cotizar</a>' +

                    '</div>' +

                '</article>'

            );

        }).join("");



        if (selectGroup) {

            selectGroup.innerHTML = "";

            servicios.forEach(function (item) {

                var opt = document.createElement("option");

                opt.value = "api-" + item.id;

                opt.textContent = item.NombreProducto + " ($" + formatPrice(item.precio_base) + ")";

                selectGroup.appendChild(opt);

            });

            selectGroup.hidden = false;

        }

    }



    function loadCatalogFromApi() {

        if (!window.AlTechAPI) {

            return;

        }



        var status = document.getElementById("api-catalog-status");

        if (status) {

            status.hidden = false;

            status.textContent = "Cargando catálogo en línea…";

        }



        AlTechAPI.getServicios()

            .then(function (servicios) {

                renderApiServicios(servicios);

            })

            .catch(function (err) {

                if (status) {

                    status.hidden = false;

                    status.className = "catalog-api-status catalog-api-status--warn";

                    status.textContent = "No se pudo cargar el catálogo en línea. Se muestran los productos de referencia.";

                }

                console.warn("Catálogo API:", err);

            });

    }



    if (toggle && menu) {

        toggle.addEventListener("click", function () {

            var open = menu.classList.toggle("is-open");

            toggle.setAttribute("aria-expanded", open ? "true" : "false");

            toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");

        });



        menu.querySelectorAll("a").forEach(function (link) {

            link.addEventListener("click", function () {

                menu.classList.remove("is-open");

                toggle.setAttribute("aria-expanded", "false");

                toggle.setAttribute("aria-label", "Abrir menú");

                var a = analytics();
                var href = link.getAttribute("href") || "";
                if (a && href.indexOf("#") === 0) {
                    a.trackSectionView(href.replace("#", ""));
                    a.trackCtaClick(link.textContent.trim(), "nav");
                }

            });

        });

    }



    document.querySelectorAll(".catalog-mode-btn").forEach(function (btn) {

        btn.addEventListener("click", function () {

            var mode = btn.getAttribute("data-catalog-mode");

            document.querySelectorAll(".catalog-mode-btn").forEach(function (b) {

                var on = b === btn;

                b.classList.toggle("active", on);

                b.setAttribute("aria-selected", on ? "true" : "false");

            });

            var panelPkg = document.getElementById("catalog-packages");

            var panelItems = document.getElementById("catalog-items");

            if (mode === "packages") {

                if (panelPkg) {

                    panelPkg.hidden = false;

                    panelPkg.classList.add("is-active");

                }

                if (panelItems) {

                    panelItems.hidden = true;

                    panelItems.classList.remove("is-active");

                }

            } else {

                if (panelPkg) {

                    panelPkg.hidden = true;

                    panelPkg.classList.remove("is-active");

                }

                if (panelItems) {

                    panelItems.hidden = false;

                    panelItems.classList.add("is-active");

                }

            }

            var ga = analytics();
            if (ga) {
                ga.trackCatalogMode(mode);
            }

        });

    });



    document.addEventListener("click", function (e) {

        var link = e.target.closest(".btn-quote[data-quote-value]");

        if (!link) {

            return;

        }

        var val = link.getAttribute("data-quote-value");

        var sel = document.getElementById("sistema");

        if (!sel || !val) {

            return;

        }

        var opt = sel.querySelector('option[value="' + val + '"]');

        if (opt) {

            sel.value = val;

            var ga = analytics();
            if (ga) {
                ga.trackQuoteClick(val, opt.textContent.trim());
            }

        }

    });

    document.querySelectorAll(".hero-btns a, .nav-cta").forEach(function (cta) {
        cta.addEventListener("click", function () {
            var ga = analytics();
            if (ga) {
                ga.trackCtaClick(cta.textContent.trim(), cta.classList.contains("nav-cta") ? "header" : "hero");
            }
        });
    });

    document.querySelectorAll(".footer-social-link, .footer-contact a[href^='http'], .footer-contact a[href^='tel'], .footer-contact a[href^='mailto']").forEach(function (link) {
        link.addEventListener("click", function () {
            var ga = analytics();
            if (ga) {
                ga.trackOutbound(link.href, link.textContent.trim());
            }
        });
    });



    var form = document.getElementById("leadForm");

    if (form) {

        form.addEventListener("submit", function (e) {

            e.preventDefault();

            hideFormFeedback();



            var empresaEl = document.getElementById("empresa");

            var nombreEl = document.getElementById("nombre");

            var emailEl = document.getElementById("email");

            var tipoEl = document.getElementById("tipo_empresa");

            var whatsappEl = document.getElementById("whatsapp");

            var sistemaEl = document.getElementById("sistema");

            var submitBtn = document.getElementById("leadSubmitBtn");



            var empresa = empresaEl && "value" in empresaEl ? String(empresaEl.value || "").trim() : "";

            var nombre = nombreEl && "value" in nombreEl ? String(nombreEl.value || "").trim() : "";

            var email = emailEl && "value" in emailEl ? String(emailEl.value || "").trim() : "";

            var tipoEmpresa = tipoEl && "value" in tipoEl ? parseInt(String(tipoEl.value), 10) : NaN;

            var tel = whatsappEl && "value" in whatsappEl ? String(whatsappEl.value || "").trim() : "";



            var sistemaValue = "";

            if (sistemaEl && sistemaEl instanceof HTMLSelectElement) {

                sistemaValue = String(sistemaEl.value || "");

            }



            if (typeof form.reportValidity === "function" && !form.reportValidity()) {

                return;

            }



            if (!window.AlTechAPI) {

                showFormFeedback("Error de configuración: no se cargó api.js", "error");

                return;

            }



            var servicioId = parseServicioId(sistemaValue);

            var payload = {

                Nombre_Empresa: empresa,

                contacto_principal: nombre,

                email: email,

                telefono: tel || null,

                tipo_empresa: tipoEmpresa,

                servicios_interes: servicioId ? [servicioId] : []

            };



            if (submitBtn) {

                submitBtn.disabled = true;

                submitBtn.textContent = "Enviando…";

            }



            AlTechAPI.createLead(payload)

                .then(function (response) {

                    var successMsg = (response && response.mensaje)

                        ? response.mensaje

                        : "¡Solicitud registrada! Te contactaremos pronto.";

                    showFormFeedback(successMsg, "success");

                    form.reset();

                    populateTiposEmpresa();

                    var gaOk = analytics();
                    if (gaOk) {
                        gaOk.trackLeadSuccess({
                            empresa: empresa,
                            tipo_empresa: tipoEmpresa
                        });
                    }

                })

                .catch(function (err) {

                    var msg = AlTechAPI.describeRequestError(err);

                    showFormFeedback("No se pudo guardar en el sistema: " + msg, "error");

                    var gaErr = analytics();
                    if (gaErr) {
                        gaErr.trackLeadError(msg);
                    }

                    console.warn("Lead API:", err);

                })

                .finally(function () {

                    if (submitBtn) {

                        submitBtn.disabled = false;

                        submitBtn.textContent = "Enviar solicitud";

                    }

                });

        });

    }



    document.querySelectorAll(".city-list li[data-city]").forEach(function (li) {

        var city = li.getAttribute("data-city");

        var marker = document.querySelector('.map-marker[data-city="' + city + '"]');

        if (!marker) {

            return;

        }

        li.addEventListener("mouseenter", function () {

            marker.classList.add("is-highlighted");

            li.classList.add("is-active");

        });

        li.addEventListener("mouseleave", function () {

            marker.classList.remove("is-highlighted");

            li.classList.remove("is-active");

        });

    });



    populateTiposEmpresa();

    loadCatalogFromApi();

})();


