(function () {
    function loadCart() {
        try {
            return JSON.parse(localStorage.getItem("poponew_cart")) || {};
        } catch (e) {
            return {};
        }
    }

    var CART_VER = "2";
    var RETIRED_CART_IDS = ["100", "101", "102", "103"];

    // 舊版購物車可能還留著已刪除的編號（100–103），第一次載入新版頁面時清掉，避免日後編號被重新使用而對錯商品
    function migrateCart() {
        try {
            if (localStorage.getItem("poponew_cart_ver") === CART_VER) return false;
            var stored = loadCart();
            var changed = false;
            RETIRED_CART_IDS.forEach(function (id) {
                if (stored[id] != null) { delete stored[id]; changed = true; }
                if (window.cart && typeof window.cart === "object" && window.cart[id] != null) { delete window.cart[id]; changed = true; }
            });
            if (changed) localStorage.setItem("poponew_cart", JSON.stringify(stored));
            localStorage.setItem("poponew_cart_ver", CART_VER);
            return changed;
        } catch (e) { return false; }
    }

    function persistCart() {
        if (window.cart && typeof window.cart === "object") {
            try {
                localStorage.setItem("poponew_cart", JSON.stringify(window.cart));
                if (window.allProductsNames && typeof window.allProductsNames === "object") {
                    var names = {};
                    for (var id in window.cart) {
                        if (Object.prototype.hasOwnProperty.call(window.cart, id) && window.allProductsNames[id] != null) names[id] = window.allProductsNames[id];
                    }
                    localStorage.setItem("poponew_cart_names", JSON.stringify(names));
                }
            } catch (e) {}
        }
    }

    function syncFromStorage() {
        var stored = loadCart();
        if (typeof window.cart === "object" && window.cart) {
            window.cart = stored;
        }
        if (window.products && window.products.forEach) {
            window.products.forEach(function (p) {
                var input = document.getElementById("qty-" + p.id);
                if (input) input.value = stored[p.id] || stored[String(p.id)] || 0;
            });
        }
        if (typeof calculatePageTotal === "function") calculatePageTotal();
        if (typeof updateCartCount === "function") {
            updateCartCount();
        } else {
            var el = document.getElementById("cart-count");
            if (el) {
                var count = 0;
                for (var id in stored) count += Number(stored[id]) || 0;
                el.innerText = count;
            }
        }
        if (typeof window.poponewRefreshCart === "function") window.poponewRefreshCart(stored);
    }

    if (migrateCart()) syncFromStorage();
    window.addEventListener("pagehide", persistCart);
    window.addEventListener("pageshow", syncFromStorage);
    document.addEventListener("visibilitychange", function () {
        if (document.visibilityState === "hidden") persistCart();
        if (document.visibilityState === "visible") syncFromStorage();
    });
})();
