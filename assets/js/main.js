/* ==========================================================================
   Mahaveer Tution Classes — site script (vanilla, no dependencies)
   menu · tabs · popular filter · master-class countdown · catalogue filters ·
   course tabs · coupon · wishlist · billing toggle · accordion · forms · reveal
   ========================================================================== */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  document.documentElement.classList.add("js");
  $$("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });

  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: keep in memory */ } },
  };

  /* ---------- toast ---------- */
  const toastEl = $(".toast");
  let toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 3600);
  }

  /* ---------- mobile menu ---------- */
  const burger = $(".burger");
  const nav = $("#site-nav");
  if (burger && nav) {
    const setMenu = (open, returnFocus) => {
      nav.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      if (open) $("a", nav)?.focus();
      else if (returnFocus) burger.focus();
    };
    burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("is-open")) setMenu(false, true);
    });
    document.addEventListener("click", (e) => {
      if (nav.classList.contains("is-open") && !nav.contains(e.target) && !burger.contains(e.target)) setMenu(false);
    });
  }

  /* ---------- ARIA tabs helper ---------- */
  function tabs(list, onSelect) {
    const items = $$('[role="tab"]', list);
    const select = (tab, focus) => {
      items.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
      });
      if (focus) tab.focus();
      onSelect(tab);
    };
    items.forEach((t, i) => {
      t.addEventListener("click", () => select(t));
      t.addEventListener("keydown", (e) => {
        const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (d) { e.preventDefault(); select(items[(i + d + items.length) % items.length], true); }
        if (e.key === "Home") { e.preventDefault(); select(items[0], true); }
        if (e.key === "End") { e.preventDefault(); select(items[items.length - 1], true); }
      });
    });
    return select;
  }

  function setErr(field, msg) {
    const wrap = field.closest(".field");
    if (!wrap) return;
    wrap.classList.toggle("is-invalid", !!msg);
    const err = $("[data-err]", wrap);
    if (err) err.textContent = msg || "";
    field.setAttribute("aria-invalid", msg ? "true" : "false");
  }

  /* ---------- newsletter ---------- */
  $$("[data-demo-form]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = $("input[type=email]", form);
      const note = $(".form-note", form);
      const ok = EMAIL.test(input.value.trim());
      note.className = "form-note " + (ok ? "is-ok" : "is-err");
      note.textContent = ok ? "You’re in! Your first free lesson arrives on Friday." : "Please enter a valid email address.";
      if (ok) form.reset(); else input.focus();
    });
  });

  /* ---------- home: popular course tabs ---------- */
  const popGrid = $("[data-pop-grid]");
  const popTabs = $('[role="tablist"][aria-label="Course category"]');
  if (popGrid && popTabs) {
    tabs(popTabs, (tab) => {
      popGrid.setAttribute("aria-labelledby", tab.id);
      const cat = tab.dataset.cat;
      $$(".ccard", popGrid).forEach((c) => { c.hidden = cat !== "all" && c.dataset.cat !== cat; });
    });
  }

  /* ---------- home: live master class ---------- */
  const cd = $("[data-countdown]");
  if (cd) {
    // next Thursday, 18:00 local time (or next week's, if this one has passed)
    const next = new Date();
    next.setHours(18, 0, 0, 0);
    next.setDate(next.getDate() + ((4 - next.getDay() + 7) % 7));
    if (next <= new Date()) next.setDate(next.getDate() + 7);
    $("[data-mc-date]").textContent = next.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) + ", 6:00 pm";
    const tick = () => {
      const ms = Math.max(0, next - Date.now());
      $('[data-cd="d"]', cd).textContent = Math.floor(ms / 864e5);
      $('[data-cd="h"]', cd).textContent = Math.floor(ms / 36e5) % 24;
      $('[data-cd="m"]', cd).textContent = Math.floor(ms / 6e4) % 60;
    };
    tick();
    setInterval(tick, 30000);

    const save = $("[data-save-seat]");
    const seats = $("[data-mc-seats]");
    save.addEventListener("click", () => {
      seats.textContent = Math.max(0, Number(seats.textContent) - 1);
      save.disabled = true;
      save.textContent = "Seat saved ✓";
      toast("Seat saved! In a real site this would email a calendar invite.");
    });
  }

  /* ---------- courses: catalogue filters ---------- */
  const grid = $("[data-c-grid]");
  if (grid) {
    const cards = $$(".ccard", grid);
    const chips = $$("[data-c-cat]");
    const empty = $("[data-c-empty]");
    const count = $("[data-c-count]");
    let cat = "all";

    function apply() {
      let shown = 0;
      cards.forEach((c) => {
        const hit = cat === "all" || c.dataset.cat === cat;
        c.hidden = !hit;
        if (hit) shown++;
      });
      if (count) count.textContent = shown;
      if (empty) empty.hidden = shown > 0;
    }

    chips.forEach((c) => c.addEventListener("click", () => {
      cat = c.dataset.cCat;
      chips.forEach((x) => x.setAttribute("aria-pressed", String(x === c)));
      apply();
    }));
    $("[data-c-reset]").addEventListener("click", () => {
      cat = "all";
      chips.forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.cCat === "all")));
      apply();
    });
    apply();
  }

  /* ---------- course: tabs, preview, coupon, wishlist, enrol ---------- */
  const courseTabs = $('[role="tablist"][aria-label="Course sections"]');
  if (courseTabs) {
    const select = tabs(courseTabs, (tab) => {
      $$('[role="tabpanel"]').forEach((p) => { p.hidden = p.id !== tab.getAttribute("aria-controls"); });
    });
    $$("[data-open-tab]").forEach((a) => a.addEventListener("click", (e) => {
      e.preventDefault();
      const tab = document.getElementById(a.dataset.openTab);
      select(tab, true);
      tab.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
    }));
  }
  $("[data-preview]")?.addEventListener("click", () => toast("The free 2-minute preview would play here. Swap in your video embed."));

  const coupon = $("[data-coupon]");
  if (coupon) {
    const BASE = 49;
    const CODES = { LERN20: 0.2, FRIEND10: 0.1 };
    const now = $("[data-price-now]");
    coupon.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = $("#coupon", coupon);
      const code = input.value.trim().toUpperCase();
      if (!code) { setErr(input, "Enter a code first."); input.focus(); return; }
      if (!(code in CODES)) { setErr(input, "That code isn’t valid. Try LERN20."); input.focus(); return; }
      setErr(input, "");
      const p = BASE * (1 - CODES[code]);
      now.textContent = "$" + (Number.isInteger(p) ? p : p.toFixed(2));
      toast(`Code ${code} applied: ${CODES[code] * 100}% off.`);
    });
  }

  const wish = $("[data-wishlist]");
  if (wish) {
    const paint = (on) => {
      wish.setAttribute("aria-pressed", String(on));
      wish.textContent = on ? "♥ Saved for later" : "♡ Save for later";
    };
    paint(store.get("mtc-wish", false));
    wish.addEventListener("click", () => {
      const on = wish.getAttribute("aria-pressed") !== "true";
      store.set("mtc-wish", on);
      paint(on);
    });
  }
  $("[data-enrol]")?.addEventListener("click", () => {
    toast(`Demo: enrolled for ${$("[data-price-now]").textContent}. Connect your checkout or LMS here.`);
  });

  /* ---------- pricing: billing toggle ---------- */
  const billBtns = $$("[data-billing]");
  if (billBtns.length) {
    const setBilling = (mode) => {
      billBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.billing === mode)));
      $$(".plan").forEach((plan) => {
        const num = $("[data-price]", plan);
        if (!num) return;
        num.textContent = "$" + num.dataset[mode];
        $("[data-note]", plan).textContent = mode === "yearly"
          ? `Billed yearly: $${num.dataset.yearly * 12}`
          : "Billed monthly";
      });
    };
    billBtns.forEach((b) => b.addEventListener("click", () => setBilling(b.dataset.billing)));
    $$("[data-plan]").forEach((b) => b.addEventListener("click", () => toast(`Demo: ${b.dataset.plan} plan selected. Connect your billing provider here.`)));
  }
  
    /* ---------- special classes: weekly / monthly schedule ---------- */
  const schedule = $("[data-class-schedule]");

  if (schedule) {
    const buttons = $$("[data-schedule]", schedule);
    const links = $$(".plans .plan a.btn--block");

    const baseMessages = links.map((link) => {
      const url = new URL(link.href);
      return url.searchParams.get("text") || "";
    });

    function updateSchedule(mode) {
      buttons.forEach((button) => {
        button.setAttribute(
          "aria-pressed",
          String(button.dataset.schedule === mode)
        );
      });

      links.forEach((link, index) => {
        const url = new URL(link.href);
        url.searchParams.set(
          "text",
          baseMessages[index] + " I prefer " + mode + " classes."
        );
        link.href = url.toString();
      });
    }

    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        updateSchedule(button.dataset.schedule);
      });
    });

    const defaultButton = buttons.find(
      (button) => button.getAttribute("aria-pressed") === "true"
    );

    if (defaultButton) {
      updateSchedule(defaultButton.dataset.schedule);
    }
  }

  /* ---------- accordion ---------- */
  $$("[data-acc] .acc__btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      document.getElementById(btn.getAttribute("aria-controls")).hidden = !open;
    });
  });

  /* ---------- contact form ---------- */
  const contact = $("[data-contact]");
  if (contact) {
    const topicChips = $$("[data-topic-v]", contact);
    topicChips.forEach((c) => c.addEventListener("click", () => {
      topicChips.forEach((x) => x.setAttribute("aria-pressed", String(x === c)));
      contact.elements["fi-text-topic"].value = c.dataset.topicV;
    }));
    const FORM_ID = "8bwxx3uo3iw";
    const forminit = new Forminit();
    const phoneRe = /^\d{10}$/;
    const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    contact.addEventListener("submit", (e) => {
      // Prevent duplicate submissions and cache button references
      const submitBtn = $("button[type=submit]", contact);
      const origBtnText = submitBtn.textContent;
      if (submitBtn.disabled) {
        e.preventDefault();
        return;
      }
      e.preventDefault();
      let first = null;
      // Validate name (fi-sender-fullName)
      const nameEl = contact.elements["fi-sender-fullName"];
      const nameVal = nameEl.value.trim();
      const nameMsg = nameVal.length >= 2 ? "" : "Please tell us your name.";
      setErr(nameEl, nameMsg);
      if (nameMsg && !first) first = nameEl;
      // Validate email (fi-sender-email)
      const emailEl = contact.elements["fi-sender-email"];
      const emailVal = emailEl.value.trim();
      const emailMsg = EMAIL.test(emailVal) ? "" : "Please enter a valid email.";
      setErr(emailEl, emailMsg);
      if (emailMsg && !first) first = emailEl;
      // Validate Indian phone (fi-sender-phone)
      const phoneEl = contact.elements["fi-sender-phone"];
      const phoneVal = phoneEl.value.trim();
      // Accept exactly 10 digits, optional 91 or +91 prefix
      const phoneValid = /^(?:\+91|91)?\d{10}$/.test(phoneVal);
      const phoneNorm = phoneValid ? `+91${phoneVal.replace(/^(?:\+91|91)?/, "")}` : "";
      const phoneMsg = phoneValid ? "" : "Please enter a valid Indian mobile number (10 digits, optionally with +91 or 91 prefix).";
      setErr(phoneEl, phoneMsg);
      if (!phoneValid && !first) first = phoneEl;
	  
	  // Validate selected course
		const courseEl = contact.elements["fi-select-course"];
		const courseVal = courseEl.value.trim();
		const courseMsg = courseVal ? "" : "Please select your course.";

		setErr(courseEl, courseMsg);
		if (courseMsg && !first) first = courseEl;
		// Validate selected class
		const classEl = contact.elements["fi-select-class"];
		const classVal = classEl.value.trim();
		const classMsg = classVal ? "" : "Please select your class.";

		setErr(classEl, classMsg);
		if (classMsg && !first) first = classEl;
		
      // Validate message (fi-text-message)
      const msgEl = contact.elements["fi-text-message"];
      const actualMsgVal = msgEl.value.trim();
      const msgMsg = actualMsgVal.length >= 10 ? "" : "A little more detail, please (10+ characters).";
      setErr(msgEl, msgMsg);
      if (msgMsg && !first) first = msgEl;
      if (first) {
        $(".form-note", contact).className = "form-note is-err";
        $(".form-note", contact).textContent = "Please check the highlighted fields.";
        submitBtn.disabled = false;
        submitBtn.textContent = origBtnText;
        return;
      }
      // All valid — submit via Forminit
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
      const note = $(".form-note", contact);
	  
      const formData = new FormData(contact);
	  formData.set("fi-select-class", classVal);
	  formData.set("fi-select-course", courseVal);
	  formData.set("fi-sender-phone", phoneNorm);
	  
	  
      forminit.submit(FORM_ID, formData).then((response) => {
        // Show success only when SDK confirms no error
        if (response && response.error) {
          throw new Error(response.error);
        }
        submitBtn.disabled = false;
        submitBtn.textContent = origBtnText;
        note.className = "form-note is-ok";
        note.textContent = "Your message has been sent! We'll reply within one working day.";
        contact.reset();
        contact.elements["fi-text-topic"].value = "Admission Inquiry";
        topicChips.forEach((x, i) => x.setAttribute("aria-pressed", String(i === 0)));
      }).catch((error) => {
        // Handle errors and restore button state in all cases
        submitBtn.disabled = false;
        submitBtn.textContent = origBtnText;
        note.className = "form-note is-err";
        note.textContent = error && error.message ? error.message : "Failed to send. Please try again later.";
      });
    });
  }

  /* ---------- reveal on scroll ---------- */
  const revealEls = $$("[data-reveal]");
  if (revealEls.length && "IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-in"));
  }
})();

/* ---------- Justdial Reviews: Read More / Read Less ---------- */
(() => {
  document.querySelectorAll(".review-more").forEach((button) => {
    const review = button.closest(".quote");
    const extraText = review?.querySelector(".review-extra");

    if (!extraText) return;

    button.setAttribute("aria-expanded", "false");

    button.addEventListener("click", () => {
      const expanded = button.getAttribute("aria-expanded") === "true";

      extraText.hidden = expanded;
      button.setAttribute("aria-expanded", String(!expanded));
      button.textContent = expanded ? "Read More" : "Read Less";
    });
  });
})();
