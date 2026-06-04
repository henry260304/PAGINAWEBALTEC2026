/**
 * Cliente para la API de AL-TECH
 * Documentación: https://altech-backend.azurewebsites.net/swagger/
 */
(function (global) {
    var BASE_URL = "https://altech-backend.azurewebsites.net/api";

    /**
     * IDs de tipo_empresa en Django. Actualiza estos valores según tu admin de backend.
     * Si el POST de leads falla con "Invalid pk", corrige los id aquí.
     */
    var TIPOS_EMPRESA = [
        { id: "", label: "Selecciona el tipo de negocio" },
        { id: 2, label: "Restaurante / bar" },
        { id: 3, label: "Tienda / comercio" },
        { id: 4, label: "Centro de belleza / servicios" },
        { id: 5, label: "Otro" }
    ];

    function request(path, options) {
        var url = BASE_URL + path;
        var init = options || {};
        init.headers = Object.assign(
            { Accept: "application/json", "Content-Type": "application/json" },
            init.headers || {}
        );

        return fetch(url, init).then(function (response) {
            return response.text().then(function (text) {
                var data = null;
                if (text) {
                    try {
                        data = JSON.parse(text);
                    } catch (err) {
                        data = { detail: text };
                    }
                }

                if (!response.ok) {
                    var error = new Error("Error en la API");
                    error.status = response.status;
                    error.data = data;
                    throw error;
                }

                return data;
            });
        }).catch(function (err) {
            if (err && err.status) {
                throw err;
            }
            var networkError = new Error("Error de red o CORS");
            networkError.isNetwork = true;
            networkError.original = err;
            throw networkError;
        });
    }

    function formatApiErrors(data) {
        if (!data) {
            return "No se pudo completar la solicitud.";
        }
        if (typeof data.detail === "string") {
            return data.detail;
        }
        if (Array.isArray(data)) {
            return data.join(", ");
        }
        return Object.keys(data).map(function (key) {
            var val = data[key];
            var text = Array.isArray(val) ? val.join(", ") : String(val);
            if (key === "tipo_empresa" && text.indexOf("Invalid pk") !== -1) {
                return "El tipo de negocio seleccionado no existe en el sistema. Deben crearse primero en el admin de Django.";
            }
            return key + ": " + text;
        }).join(" · ");
    }

    function describeRequestError(err) {
        if (err && err.isNetwork) {
            return "No se pudo conectar con el servidor (CORS o red). Abre la página con un servidor web (no como archivo local) y pide al administrador habilitar CORS en Azure para tu dominio.";
        }
        if (err && err.status) {
            return formatApiErrors(err.data);
        }
        return "No se pudo completar la solicitud.";
    }

    var AlTechAPI = {
        BASE_URL: BASE_URL,
        TIPOS_EMPRESA: TIPOS_EMPRESA,
        formatApiErrors: formatApiErrors,
        describeRequestError: describeRequestError,

        /** GET /catalogos/servicios/ — catálogo público */
        getServicios: function () {
            return request("/catalogos/servicios/", { method: "GET" });
        },

        /** POST /leads/nuevolead/ — prospectos desde la web */
        createLead: function (payload) {
            return request("/leads/nuevolead/", {
                method: "POST",
                body: JSON.stringify(payload)
            });
        },

        /** POST /cotizaciones/nueva/ — requiere token Bearer (uso interno) */
        createCotizacion: function (payload, accessToken) {
            return request("/cotizaciones/nueva/", {
                method: "POST",
                headers: { Authorization: "Bearer " + accessToken },
                body: JSON.stringify(payload)
            });
        },

        /** POST /token/ — autenticación JWT (panel admin) */
        obtainToken: function (username, password) {
            return request("/token/", {
                method: "POST",
                body: JSON.stringify({ username: username, password: password })
            });
        },

        /** POST /token/refresh/ */
        refreshToken: function (refresh) {
            return request("/token/refresh/", {
                method: "POST",
                body: JSON.stringify({ refresh: refresh })
            });
        }
    };

    global.AlTechAPI = AlTechAPI;
})(window);
