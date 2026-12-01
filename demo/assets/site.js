/* Comportements du site de test : carrousel, formulaire, onglets, application dynamique. */

(function () {
    "use strict";

    /* ---------- Carrousel automatique avec bouton pause (WCAG 2.2.2) ---------- */
    document.querySelectorAll("[data-carousel]").forEach(function (carousel) {
        var slides = carousel.querySelector(".slides");
        var count = slides.children.length;
        var index = 0;
        var timer = null;
        var toggle = carousel.querySelector("[data-carousel-toggle]");
        var status = carousel.querySelector("[data-carousel-status]");

        function show(next) {
            index = (next + count) % count;
            slides.style.transform = "translateX(" + (-index * 100) + "%)";
            Array.prototype.forEach.call(slides.children, function (slide, i) {
                slide.setAttribute("aria-hidden", String(i !== index));
            });
            status.textContent = "Diapositive " + (index + 1) + " sur " + count;
        }

        function play() {
            timer = window.setInterval(function () { show(index + 1); }, 4000);
            toggle.textContent = "Mettre en pause";
            toggle.setAttribute("aria-pressed", "false");
        }

        function pause() {
            window.clearInterval(timer);
            timer = null;
            toggle.textContent = "Lancer le défilement";
            toggle.setAttribute("aria-pressed", "true");
        }

        carousel.querySelector("[data-carousel-prev]").addEventListener("click", function () { show(index - 1); });
        carousel.querySelector("[data-carousel-next]").addEventListener("click", function () { show(index + 1); });
        toggle.addEventListener("click", function () { timer ? pause() : play(); });
        show(0);
        play();
    });

    /* ---------- Formulaire avec validation accessible ---------- */
    var form = document.querySelector("[data-validate]");
    if (form) {
        form.addEventListener("submit", function (event) {
            event.preventDefault();
            var summary = document.getElementById("error-summary");
            var list = summary.querySelector("ul");
            list.innerHTML = "";
            var errors = [];
            form.querySelectorAll("[required]").forEach(function (field) {
                var error = document.getElementById(field.id + "-error");
                var empty = field.type === "checkbox" ? !field.checked : !field.value.trim();
                var invalid = !empty && field.type === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(field.value);
                var message = empty ? field.dataset.required : invalid ? field.dataset.invalid : "";
                field.setAttribute("aria-invalid", String(Boolean(message)));
                if (error) {
                    error.textContent = message;
                    error.hidden = !message;
                }
                if (message) {
                    errors.push({ id: field.id, message: message });
                }
            });
            var success = document.getElementById("form-success");
            if (errors.length) {
                errors.forEach(function (error) {
                    var item = document.createElement("li");
                    var link = document.createElement("a");
                    link.href = "#" + error.id;
                    link.textContent = error.message;
                    item.appendChild(link);
                    list.appendChild(item);
                });
                summary.hidden = false;
                success.hidden = true;
                document.title = "Erreur : " + errors.length + " champ(s) à corriger – Demande d'acte d'état civil – Valbrune";
                summary.focus();
                return;
            }
            summary.hidden = true;
            success.hidden = false;
            document.getElementById("ref").textContent = "VAL-" + Math.floor(100000 + Math.random() * 899999);
            success.focus();
        });
    }

    /* ---------- Onglets (APG Tabs) et fenêtre modale, rebranchés après chaque vue ---------- */
    function bindWidgets() {
    document.querySelectorAll(".tabs:not([data-bound])").forEach(function (tabs) {
        tabs.setAttribute("data-bound", "");
        var buttons = Array.prototype.slice.call(tabs.querySelectorAll("[role=tab]"));
        function select(tab) {
            buttons.forEach(function (button) {
                var selected = button === tab;
                button.setAttribute("aria-selected", String(selected));
                button.tabIndex = selected ? 0 : -1;
                document.getElementById(button.getAttribute("aria-controls")).hidden = !selected;
            });
        }
        buttons.forEach(function (button, i) {
            button.addEventListener("click", function () { select(button); });
            button.addEventListener("keydown", function (event) {
                var move = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
                if (move) {
                    event.preventDefault();
                    var next = buttons[(i + move + buttons.length) % buttons.length];
                    next.focus();
                    select(next);
                }
            });
        });
    });

    document.querySelectorAll("[data-open-dialog]:not([data-bound])").forEach(function (button) {
        button.setAttribute("data-bound", "");
        var dialog = document.getElementById(button.dataset.openDialog);
        button.addEventListener("click", function () { dialog.showModal(); });
    });
    }

    document.querySelectorAll("dialog [data-close]").forEach(function (close) {
        close.addEventListener("click", function () { close.closest("dialog").close(); });
    });
    bindWidgets();
    document.addEventListener("demo:rebind", bindWidgets);
})();
