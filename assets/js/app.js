(function () {
  "use strict";
  var S = window.SITE || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var page = document.body.getAttribute("data-page") || "";

  /* ---------- helpers ---------- */
  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function waLink(text) {
    return "https://wa.me/" + S.PHONE_INTL + (text ? "?text=" + encodeURIComponent(text) : "");
  }
  function toast(msg) {
    var t = document.createElement("div");
    t.className = "toast"; t.textContent = msg; document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3500);
  }
  function loadScript(src, cb) {
    var s = document.createElement("script"); s.async = true; s.src = src;
    if (cb) s.onload = cb; document.head.appendChild(s);
  }
  function normPhone(p) {
    var d = String(p || "").replace(/[^\d+]/g, "");
    if (/^05\d{8}$/.test(d)) d = "+966" + d.slice(1);
    else if (/^5\d{8}$/.test(d)) d = "+966" + d;
    else if (/^00/.test(d)) d = "+" + d.slice(2);
    else if (/^966/.test(d)) d = "+" + d;
    return d;
  }

  /* ---------- tracking (Google Ads / GA4 / Snap) ---------- */
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  var gtagId = S.GA4_ID || S.GOOGLE_ADS_ID;
  if (gtagId) {
    loadScript("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(gtagId));
    gtag("js", new Date());
    if (S.GA4_ID) gtag("config", S.GA4_ID);
    if (S.GOOGLE_ADS_ID) gtag("config", S.GOOGLE_ADS_ID);
  }
  if (S.SNAP_PIXEL_ID) {
    (function (e, t, n) {
      if (e.snaptr) return;
      var a = e.snaptr = function () { a.handleRequest ? a.handleRequest.apply(a, arguments) : a.queue.push(arguments); };
      a.queue = [];
      var s = "script", r = t.createElement(s); r.async = !0; r.src = n;
      var u = t.getElementsByTagName(s)[0]; u.parentNode.insertBefore(r, u);
    })(window, document, "https://sc-static.net/scevent.min.js");
    snaptr("init", S.SNAP_PIXEL_ID, {});
    snaptr("track", "PAGE_VIEW");
  }
  function track(eventName, extra) {
    try {
      if (window.gtag && gtagId) gtag("event", eventName, extra || {});
      if (eventName === "generate_lead" && S.GOOGLE_ADS_ID && S.GOOGLE_ADS_CONVERSION_LABEL) {
        gtag("event", "conversion", { send_to: S.GOOGLE_ADS_ID + "/" + S.GOOGLE_ADS_CONVERSION_LABEL });
      }
      if (window.snaptr && S.SNAP_PIXEL_ID) {
        var map = { generate_lead: "SIGN_UP", whatsapp_click: "CUSTOM_EVENT_1", phone_click: "CUSTOM_EVENT_2" };
        snaptr("track", map[eventName] || "CUSTOM_EVENT_3");
      }
    } catch (e) {}
  }
  window.SiteTrack = track;

  /* ---------- header / footer ---------- */
  var links = [
    ["index.html", "الرئيسية", "home"],
    ["services.html", "خدماتنا", "services"],
    ["works.html", "أعمالنا السابقة", "works"],
    ["booking.html", "احجز الآن", "booking"],
    ["contact.html", "تواصل معنا", "contact"]
  ];
  var logo = '<svg width="40" height="40" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="12" fill="#0a6fc2"/><path d="M24 9c5 7 9 11.5 9 16.5a9 9 0 0 1-18 0C15 20.500 19 16 24 9z" fill="#fff"/><path d="M19.500 26.500a4.500 4.500 0 0 0 4.500 4.500" stroke="#1fb6e6" stroke-width="2.500" fill="none" stroke-linecap="round"/></svg>';

  var hdr = $("#site-header");
  if (hdr) {
    hdr.outerHTML =
      '<div class="topbar"><div class="container"><span class="hide-sm">📍 ' + esc(S.AREA) + '</span>' +
      '<span>عرض سعر مجاني – <a href="' + waLink("السلام عليكم، أرغب بعرض سعر لتنظيف خزان") + '" data-track="whatsapp_click">واتساب</a> | <a href="tel:+' + S.PHONE_INTL + '" data-track="phone_click" dir="ltr">' + esc(S.PHONE_DISPLAY) + '</a></span></div></div>' +
      '<header class="site"><div class="container">' +
      '<a class="brand" href="index.html">' + logo + '<span>' + esc(S.NAME) + '<small>' + esc(S.TAGLINE) + '</small></span></a>' +
      '<button class="menu-btn" aria-label="القائمة" id="menuBtn">☰</button>' +
      '<nav class="main" id="mainNav">' +
      links.map(function (l) { return '<a href="' + l[0] + '"' + (l[2] === page ? ' class="active"' : "") + ">" + l[1] + "</a>"; }).join("") +
      '<a href="login.html" class="btn btn-primary" style="padding:8px 18px;color:#fff;margin-inline-start:6px" id="navAccount">دخول / حسابي</a>' +
      "</nav></div></header>";
    var mb = $("#menuBtn"); if (mb) mb.onclick = function () { $("#mainNav").classList.toggle("open"); };
  }
  var ftr = $("#site-footer");
  if (ftr) {
    ftr.outerHTML =
      '<footer class="site"><div class="container"><div class="cols">' +
      "<div><h4>" + esc(S.NAME) + "</h4><p>" + esc(S.TAGLINE) + "<br>نخدم " + esc(S.AREA) + ".</p></div>" +
      "<div><h4>روابط</h4>" + links.map(function (l) { return '<a href="' + l[0] + '">' + l[1] + "</a>"; }).join("") + '<a href="login.html">تسجيل الدخول</a></div>' +
      '<div><h4>تواصل</h4><a href="tel:+' + S.PHONE_INTL + '" dir="ltr" data-track="phone_click">' + esc(S.PHONE_DISPLAY) + '</a><a href="' + waLink() + '" data-track="whatsapp_click">واتساب</a>' +
      (S.MAPS_URL ? '<a href="' + esc(S.MAPS_URL) + '" target="_blank" rel="noopener">موقعنا على خرائط جوجل</a>' : "") + "</div>" +
      '</div><div class="copy">© ' + new Date().getFullYear() + " " + esc(S.NAME) + " – جميع الحقوق محفوظة.</div></div></footer>" +
      '<div class="fab"><a class="wa" href="' + waLink("السلام عليكم، أرغب بعرض سعر لتنظيف خزان") + '" target="_blank" rel="noopener" aria-label="واتساب" data-track="whatsapp_click">💬</a>' +
      '<a class="tel" href="tel:+' + S.PHONE_INTL + '" aria-label="اتصال" data-track="phone_click">📞</a></div>';
  }
  $$("[data-name]").forEach(function (e) { e.textContent = S.NAME; });
  $$("[data-price]").forEach(function (e) { e.textContent = S.PRICE_FROM; });
  $$("[data-area]").forEach(function (e) { e.textContent = S.AREA; });
  $$("[data-phone]").forEach(function (e) { e.textContent = S.PHONE_DISPLAY; e.setAttribute("dir", "ltr"); });
  $$("[data-wa]").forEach(function (e) { e.href = waLink(e.getAttribute("data-wa") || ""); });
  $$("[data-tel]").forEach(function (e) { e.href = "tel:+" + S.PHONE_INTL; });
  document.addEventListener("click", function (ev) {
    var a = ev.target.closest && ev.target.closest("[data-track]");
    if (a) track(a.getAttribute("data-track"), { page: page });
  });

  /* ---------- lightbox ---------- */
  var lb = document.createElement("div"); lb.className = "lightbox"; lb.innerHTML = "<img alt=''>";
  document.body.appendChild(lb);
  lb.onclick = function () { lb.classList.remove("open"); };
  $$(".shot img, [data-zoom]").forEach(function (img) {
    img.addEventListener("click", function () { $("img", lb).src = img.src; lb.classList.add("open"); });
  });

  /* ---------- counter ---------- */
  $$("[data-count]").forEach(function (el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || S.TANKS_CLEANED || 0;
    var done = false;
    function run() {
      if (done) return; done = true;
      var t0 = performance.now(), dur = 1400;
      (function tick(t) {
        var p = Math.min(1, (t - t0) / dur);
        el.textContent = "+" + Math.round(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en, ob) { if (en[0].isIntersecting) { run(); ob.disconnect(); } }).observe(el);
    } else { run(); }
  });

  /* ---------- map ---------- */
  var mapBox = $("#mapBox");
  if (mapBox) {
    var src = S.MAPS_EMBED || "https://www.google.com/maps?q=" + encodeURIComponent("Jeddah, Saudi Arabia") + "&output=embed";
    mapBox.innerHTML = '<iframe loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="' + esc(src) + '" title="الموقع على خرائط جوجل"></iframe>';
    var mb2 = $("#mapLink");
    if (mb2) {
      mb2.href = S.MAPS_URL || "https://www.google.com/maps/search/" + encodeURIComponent(S.NAME + " جدة");
    }
  }

  /* ---------- Supabase ---------- */
  var sb = null;
  var sbReady = !!(S.SUPABASE_URL && S.SUPABASE_ANON_KEY);
  function withSupabase(cb) {
    if (!sbReady) return cb(null);
    if (sb) return cb(sb);
    function init() {
      sb = window.supabase.createClient(S.SUPABASE_URL, S.SUPABASE_ANON_KEY);
      cb(sb);
    }
    if (window.supabase && window.supabase.createClient) return init();
    loadScript("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2", init);
  }
  function showMsg(el, type, text) {
    if (!el) return;
    el.className = "notice " + type; el.textContent = text; el.style.display = "block";
    el.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  function arabicError(e) {
    var m = (e && e.message || "").toLowerCase();
    if (m.indexOf("invalid login") > -1) return "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
    if (m.indexOf("already registered") > -1 || m.indexOf("already been registered") > -1) return "هذا البريد مسجّل من قبل، جرّب تسجيل الدخول.";
    if (m.indexOf("password") > -1 && m.indexOf("6") > -1) return "كلمة المرور يجب ألا تقل عن 6 أحرف.";
    if (m.indexOf("email not confirmed") > -1) return "فعّل حسابك من الرابط المرسل إلى بريدك أولاً.";
    if (m.indexOf("rate limit") > -1) return "محاولات كثيرة، انتظر قليلاً ثم أعد المحاولة.";
    if (m.indexOf("fetch") > -1 || m.indexOf("network") > -1) return "تعذّر الاتصال بالخادم، تحقق من الإنترنت.";
    return "حدث خطأ: " + (e && e.message || "غير معروف");
  }

  /* nav: show account state */
  withSupabase(function (c) {
    if (!c) return;
    c.auth.getSession().then(function (r) {
      var a = $("#navAccount");
      if (a && r.data && r.data.session) { a.textContent = "حسابي"; a.href = "account.html"; }
    });
  });

  /* ---------- booking ---------- */
  var bform = $("#bookingForm");
  if (bform) {
    var params = new URLSearchParams(location.search);
    ["service"].forEach(function (k) { if (params.get(k) && bform.elements[k]) bform.elements[k].value = params.get(k); });
    var bmsg = $("#bookingMsg");
    var minDate = new Date().toISOString().slice(0, 10);
    if (bform.elements.preferred_date) bform.elements.preferred_date.min = minDate;
    if (!sbReady) {
      $("#sbNotice").style.display = "block";
    }

    withSupabase(function (c) {
      if (!c) return;
      c.auth.getSession().then(function (r) {
        var u = r.data && r.data.session && r.data.session.user;
        if (u) {
          var md = u.user_metadata || {};
          if (!bform.elements.name.value && md.full_name) bform.elements.name.value = md.full_name;
          if (!bform.elements.phone.value && md.phone) bform.elements.phone.value = md.phone;
          $("#loggedNote").style.display = "block";
        }
      });
    });

    bform.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (bform.elements.website.value) return; // honeypot
      var f = bform.elements;
      var phone = normPhone(f.phone.value);
      if (!/^\+\d{9,15}$/.test(phone)) { showMsg(bmsg, "err", "رقم الجوال غير صحيح. مثال: 0540079451"); return; }
      var data = {
        name: f.name.value.trim(),
        phone: phone,
        district: f.district.value.trim() || null,
        service: f.service.value,
        tank_type: f.tank_type.value,
        capacity: f.capacity.value.trim() || null,
        preferred_date: f.preferred_date.value || null,
        notes: f.notes.value.trim() || null
      };
      if (data.name.length < 2) { showMsg(bmsg, "err", "اكتب اسمك من فضلك."); return; }
      var btn = $("button[type=submit]", bform); btn.disabled = true; btn.textContent = "جاري الإرسال...";

      var waText =
        "السلام عليكم، أرغب بحجز / عرض سعر:\n" +
        "الاسم: " + data.name + "\nالجوال: " + data.phone + "\nالخدمة: " + data.service +
        "\nنوع الخزان: " + data.tank_type + (data.capacity ? "\nالسعة: " + data.capacity : "") +
        (data.district ? "\nالحي: " + data.district : "") +
        (data.preferred_date ? "\nالموعد المفضل: " + data.preferred_date : "") +
        (data.notes ? "\nملاحظات: " + data.notes : "");

      function finish(saved) {
        track("generate_lead", { service: data.service });
        $("#waAfter").href = waLink(waText);
        bform.style.display = "none";
        $("#bookingDone").style.display = "block";
        $("#doneText").textContent = saved
          ? "تم استلام طلبك بنجاح. سنتواصل معك بعرض سعر قريباً."
          : "تم تجهيز طلبك. اضغط زر واتساب أدناه لإرسال التفاصيل وسنرد عليك بعرض سعر.";
        window.scrollTo({ top: 0, behavior: "smooth" });
      }

      withSupabase(function (c) {
        if (!c) {
          try {
            var arr = JSON.parse(localStorage.getItem("saada_bookings") || "[]");
            arr.push(Object.assign({ created_at: new Date().toISOString() }, data));
            localStorage.setItem("saada_bookings", JSON.stringify(arr));
          } catch (e) {}
          return finish(false);
        }
        c.auth.getSession().then(function (r) {
          var u = r.data && r.data.session && r.data.session.user;
          if (u) data.user_id = u.id;
          return c.from("bookings").insert(data);
        }).then(function (res) {
          if (res.error) {
            btn.disabled = false; btn.textContent = "إرسال الطلب";
            showMsg(bmsg, "err", "تعذّر حفظ الطلب (" + res.error.message + "). يمكنك إرساله مباشرة عبر واتساب.");
            $("#bookingFallback").style.display = "block";
            $("#bookingFallback").href = waLink(waText);
            return;
          }
          finish(true);
        }).catch(function (e) {
          btn.disabled = false; btn.textContent = "إرسال الطلب";
          showMsg(bmsg, "err", arabicError(e));
        });
      });
    });
  }

  /* ---------- login / signup ---------- */
  var lform = $("#loginForm"), sform = $("#signupForm");
  if (lform && sform) {
    var amsg = $("#authMsg");
    if (!sbReady) showMsg(amsg, "warn", "تسجيل الدخول سيعمل بعد ربط قاعدة البيانات (Supabase) في ملف assets/js/config.js. راجع ملف README.");
    $$(".tabs button").forEach(function (b) {
      b.onclick = function () {
        $$(".tabs button").forEach(function (x) { x.classList.remove("on"); }); b.classList.add("on");
        var login = b.getAttribute("data-tab") === "login";
        lform.style.display = login ? "block" : "none"; sform.style.display = login ? "none" : "block";
        amsg.style.display = "none";
      };
    });
    if (location.hash === "#signup") { $$(".tabs button")[1].click(); }
    withSupabase(function (c) {
      if (!c) return;
      c.auth.getSession().then(function (r) { if (r.data && r.data.session) location.replace("account.html"); });
    });
    lform.addEventListener("submit", function (ev) {
      ev.preventDefault();
      withSupabase(function (c) {
        if (!c) return showMsg(amsg, "warn", "لم يتم ربط قاعدة البيانات بعد.");
        c.auth.signInWithPassword({ email: lform.elements.email.value.trim(), password: lform.elements.password.value })
          .then(function (r) { if (r.error) throw r.error; location.href = "account.html"; })
          .catch(function (e) { showMsg(amsg, "err", arabicError(e)); });
      });
    });
    sform.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var f = sform.elements;
      var phone = normPhone(f.phone.value);
      if (!/^\+\d{9,15}$/.test(phone)) return showMsg(amsg, "err", "رقم الجوال غير صحيح.");
      withSupabase(function (c) {
        if (!c) return showMsg(amsg, "warn", "لم يتم ربط قاعدة البيانات بعد.");
        c.auth.signUp({
          email: f.email.value.trim(), password: f.password.value,
          options: { data: { full_name: f.name.value.trim(), phone: phone } }
        }).then(function (r) {
          if (r.error) throw r.error;
          if (r.data.session) { location.href = "account.html"; }
          else showMsg(amsg, "ok", "تم إنشاء الحساب. أرسلنا رابط تفعيل إلى بريدك، افتحه ثم سجّل الدخول.");
        }).catch(function (e) { showMsg(amsg, "err", arabicError(e)); });
      });
    });
    var fp = $("#forgot");
    if (fp) fp.onclick = function (ev) {
      ev.preventDefault();
      var email = lform.elements.email.value.trim();
      if (!email) return showMsg(amsg, "err", "اكتب بريدك في الخانة أولاً.");
      withSupabase(function (c) {
        if (!c) return;
        c.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname.replace("login.html", "account.html") })
          .then(function (r) { if (r.error) throw r.error; showMsg(amsg, "ok", "أرسلنا رابط إعادة تعيين كلمة المرور إلى بريدك."); })
          .catch(function (e) { showMsg(amsg, "err", arabicError(e)); });
      });
    };
  }

  /* ---------- account ---------- */
  var acc = $("#accountRoot");
  if (acc) {
    var accMsg = $("#accMsg");
    withSupabase(function (c) {
      if (!c) {
        $("#accLoading").style.display = "none";
        showMsg(accMsg, "warn", "لم يتم ربط قاعدة البيانات بعد (Supabase). راجع ملف README.");
        return;
      }
      c.auth.getSession().then(function (r) {
        var u = r.data && r.data.session && r.data.session.user;
        if (!u) { location.replace("login.html"); return; }
        var md = u.user_metadata || {};
        $("#accLoading").style.display = "none"; $("#accContent").style.display = "block";
        $("#pName").value = md.full_name || ""; $("#pPhone").value = md.phone || ""; $("#pEmail").value = u.email || "";
        $("#hello").textContent = md.full_name ? "أهلاً، " + md.full_name : "أهلاً بك";

        $("#profileForm").onsubmit = function (ev) {
          ev.preventDefault();
          var phone = normPhone($("#pPhone").value);
          if (!/^\+\d{9,15}$/.test(phone)) return showMsg(accMsg, "err", "رقم الجوال غير صحيح.");
          c.auth.updateUser({ data: { full_name: $("#pName").value.trim(), phone: phone } })
            .then(function (x) { if (x.error) throw x.error; $("#hello").textContent = "أهلاً، " + $("#pName").value.trim(); showMsg(accMsg, "ok", "تم حفظ بياناتك."); })
            .catch(function (e) { showMsg(accMsg, "err", arabicError(e)); });
        };
        $("#pwForm").onsubmit = function (ev) {
          ev.preventDefault();
          var p = $("#pPass").value;
          if (p.length < 6) return showMsg(accMsg, "err", "كلمة المرور يجب ألا تقل عن 6 أحرف.");
          c.auth.updateUser({ password: p })
            .then(function (x) { if (x.error) throw x.error; $("#pPass").value = ""; showMsg(accMsg, "ok", "تم تغيير كلمة المرور."); })
            .catch(function (e) { showMsg(accMsg, "err", arabicError(e)); });
        };
        $("#logout").onclick = function () { c.auth.signOut().then(function () { location.href = "index.html"; }); };

        c.from("bookings").select("*").order("created_at", { ascending: false }).then(function (res) {
          var box = $("#myBookings");
          if (res.error) { box.innerHTML = '<div class="notice err">تعذّر تحميل الحجوزات.</div>'; return; }
          if (!res.data.length) { box.innerHTML = '<p class="lead">لا توجد حجوزات بعد. <a href="booking.html">احجز الآن</a></p>'; return; }
          var st = { "new": "جديد", confirmed: "مؤكد", done: "تم التنفيذ", cancelled: "ملغي" };
          box.innerHTML = res.data.map(function (b) {
            return '<div class="booking-item"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><strong>' + esc(b.service) +
              '</strong><span class="tag">' + esc(st[b.status] || b.status) + '</span></div><div class="meta"><span>الخزان: ' + esc(b.tank_type) + "</span>" +
              (b.capacity ? "<span>السعة: " + esc(b.capacity) + "</span>" : "") + (b.district ? "<span>الحي: " + esc(b.district) + "</span>" : "") +
              (b.preferred_date ? "<span>الموعد: " + esc(b.preferred_date) + "</span>" : "") +
              "<span>تاريخ الطلب: " + esc(new Date(b.created_at).toLocaleDateString("ar-SA")) + "</span></div>" +
              (b.notes ? '<p class="hint">' + esc(b.notes) + "</p>" : "") + "</div>";
          }).join("");
        });
      });
    });
  }
})();
