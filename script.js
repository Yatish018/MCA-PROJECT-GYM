/* ============================================================
   SS FITNESS CENTER AND GYM — JAVASCRIPT LOGIC
   File: script.js (All Data, Calculations, Storage & DOM Code)
   Written in plain, easy-to-explain ES6 JavaScript for RTU viva.
   ============================================================ */

/* ------------------------------------------------------------
   1. CONFIGURATION & CONSTANTS
   Central place to change gym phone, demo PINs, hours & plans.
   ------------------------------------------------------------ */
const CONFIG = {
  gymName: "SS Fitness Center and Gym",
  phoneDigits: "917790831458",       // Country code 91 + 10-digit number
  phoneDisplay: "+91 77908 31458",
  mapUrl: "https://maps.app.goo.gl/HiqYwiun3bNHndJP6",
  ownerPin: "528391",                // Front-desk demo PIN only
  staffPin: "406718",                // Limited view PIN (no revenue/settings)
  sessions: [[5, 11], [17, 22]],     // Open hours in 24-hour format (Mon-Sat)
  storageKey: "ss_fitness_data_v1",
  themeKey: "ss_fitness_theme",
  langKey: "ss_fitness_lang"
};

// Default data loaded the very first time a browser opens this site.
function createDefaultData() {
  return {
    banner: "12-month plan just ₹6,000 – save ₹2,400! Free trial day for first-time visitors.",
    plans: [
      { id: "m1", name: "Monthly", months: 1, price: 700, features: ["Full gym floor access", "Cardio zone & free lockers", "Weekly exercise plan (Mon–Sat)"] },
      { id: "m3", name: "3 Months", months: 3, price: 2000, features: ["Full gym floor access", "Cardio zone & free lockers", "Weekly exercise plan (Mon–Sat)"] },
      { id: "m6", name: "6 Months", months: 6, price: 4000, features: ["Full gym floor access", "Cardio zone & free lockers", "Weekly exercise plan (Mon–Sat)", "Free diet chart"] },
      { id: "m12", name: "12 Months", months: 12, price: 6000, best: true, features: ["Full gym floor access", "Cardio zone & free lockers", "Weekly exercise plan (Mon–Sat)", "Free diet chart", "Free body check-up"] }
    ],
    members: [],     // { id, name, phone, plan, joined, end, totalFee, paid, due, active }
    payments: [],    // { id, memberId, memberName, type, plan, months, amount, mode, date }
    attendance: {},  // { "YYYY-MM-DD": [memberId, ...] }
    absent: {},      // { "YYYY-MM-DD": [memberId, ...] }
    expenses: [],    // { id, date, category, desc, amount }
    enquiries: [],   // { id, date, name, phone, plan, msg, status }
    reminders: {}    // { "memberId_endDate": true }
  };
}

// Weekly Mon-Sat workout routine (1 = Monday ... 6 = Saturday)
const WORKOUT_PLAN = {
  1: { focus: "Chest & Triceps", list: [["Warm-up walk", "5 min"], ["Bench press", "3 × 12"], ["Push-ups", "3 × 15"], ["Incline dumbbell press", "3 × 12"], ["Triceps pushdown", "3 × 12"], ["Cool-down stretch", "5 min"]] },
  2: { focus: "Back & Biceps", list: [["Warm-up walk", "5 min"], ["Lat pulldown", "3 × 12"], ["Seated cable row", "3 × 12"], ["Back extension", "3 × 12"], ["Dumbbell curl", "3 × 12"], ["Cool-down stretch", "5 min"]] },
  3: { focus: "Legs", list: [["Warm-up walk", "5 min"], ["Squats", "3 × 12"], ["Leg press", "3 × 12"], ["Walking lunges", "3 × 10 each leg"], ["Calf raises", "3 × 15"], ["Cool-down stretch", "5 min"]] },
  4: { focus: "Shoulders & Abs", list: [["Warm-up walk", "5 min"], ["Shoulder press", "3 × 12"], ["Lateral raise", "3 × 12"], ["Plank", "3 × 30 sec"], ["Crunches", "3 × 15"], ["Cool-down stretch", "5 min"]] },
  5: { focus: "Cardio & Full Body", list: [["Warm-up walk", "5 min"], ["Treadmill", "15 min"], ["Cycling", "10 min"], ["Burpees", "3 × 10"], ["Skipping", "3 min"], ["Cool-down stretch", "5 min"]] },
  6: { focus: "Core & Stretch", list: [["Warm-up walk", "5 min"], ["Mountain climbers", "3 × 20"], ["Leg raises", "3 × 12"], ["Plank", "3 × 30 sec"], ["Full body stretching", "10 min"]] }
};

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const GALLERY_PHOTOS = [
  { src: "images/gym-1.jpg", caption: "Free Weights Area" },
  { src: "images/gym-2.jpg", caption: "Cardio Machines" },
  { src: "images/gym-3.jpg", caption: "Strength Zone" },
  { src: "images/gym-4.jpg", caption: "Training Floor" },
  { src: "images/gym-5.jpg", caption: "Personal Coaching" }
];

// Simple Hindi translations for core UI headings/buttons (kept small & clean)
const HINDI_TEXT = {
  hero_title: "मज़बूत बनें। सही ट्रेनिंग करें।",
  hero_desc: "फ्री वेट्स, पूरा कार्डियो फ्लोर और ऐसे कोच जो आपका नाम जानते हैं। दिग्गी मालपुरा रोड, सरस डेयरी के पास, बालावाला, सांगानेर, जयपुर।",
  btn_trial: "फ्री ट्रायल बुक करें",
  btn_plans: "प्लान देखें",
  btn_call: "कॉल करें",
  hours_heading: "जिम समय और भीड़ स्तर",
  hours_text: "सोम–शनि: सुबह 5:00–11:00 और शाम 5:00–10:00<br>रविवार: बंद (आराम का दिन)",
  crowd_label: "अनुमानित भीड़",
  why_title: "हमारे साथ ट्रेनिंग क्यों",
  coach_title: "आपके कोच",
  coach_role: "फिटनेस और डाइट कोच",
  coach_bio: "हर सदस्य को सही एक्सरसाइज़ फॉर्म, सुरक्षित प्रगति और व्यावहारिक डाइट में गाइड करते हैं।",
  gallery_title: "जिम के अंदर",
  plans_title: "मेंबरशिप प्लान",
  plans_desc: "कोई छिपी जॉइनिंग फीस नहीं। काउंटर पर नकद, UPI या कार्ड से भुगतान करें।",
  workout_title: "साप्ताहिक एक्सरसाइज़ प्लान",
  workout_desc: "शुरुआती लोगों के लिए सोमवार से शनिवार का प्लान। रविवार आराम का दिन है।",
  faq_title: "अक्सर पूछे जाने वाले सवाल",
  bmi_title: "BMI और कैलोरी कैलकुलेटर",
  join_title: "जॉइन करें या फ्री ट्रायल बुक करें"
};

/* ------------------------------------------------------------
   2. APPLICATION STATE (Current runtime variables in memory)
   ------------------------------------------------------------ */
let appData = loadData();
let currentRole = null;        // "owner" | "staff" | null
let activeAdminTab = "members";
let selectedDay = new Date().getDay() || 1; // Defaults to Monday on Sundays
let attendanceDate = getTodayISO();
let pendingRenewMemberId = null;
let currentLang = localStorage.getItem(CONFIG.langKey) || "en";
let idCounter = 0;

/* ------------------------------------------------------------
   3. SMALL HELPER FUNCTIONS (Dates, Security, Currency, IDs)
   ------------------------------------------------------------ */
// Shortcut to grab an HTML element by its ID
function byId(id) {
  return document.getElementById(id);
}

// Generate a collision-free unique numeric ID
function makeId() {
  idCounter += 1;
  return Date.now() * 100 + (idCounter % 100);
}

// Return local date in YYYY-MM-DD format (avoids UTC timezone shifts)
function getTodayISO(dateObj = new Date()) {
  const offsetMs = dateObj.getTimezoneOffset() * 60000;
  return new Date(dateObj.getTime() - offsetMs).toISOString().slice(0, 10);
}

// Convert YYYY-MM-DD string safely into a local Date object
function parseLocalDate(isoStr) {
  return new Date(isoStr + "T00:00:00");
}

// Format YYYY-MM-DD to readable Indian date (e.g., 29 Dec 2026)
function formatDate(isoStr) {
  if (!isoStr) return "-";
  return parseLocalDate(isoStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

// Format numbers as Indian Rupees (e.g., ₹6,000)
function formatINR(num) {
  const value = Number(num);
  return "₹" + (Number.isFinite(value) ? Math.round(value) : 0).toLocaleString("en-IN");
}

// Escape special HTML characters to prevent XSS attacks when using innerHTML
function escapeHTML(text) {
  return String(text ?? "").replace(/[&<>"']/g, function (ch) {
    const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return map[ch];
  });
}

// Keep only digits and take the last 10 digits for Indian mobile validation
function cleanPhone(raw) {
  return String(raw || "").replace(/\D/g, "").slice(-10);
}

// Build a WhatsApp chat URL with pre-filled message
function makeWhatsAppUrl(phone10, message) {
  const fullPhone = phone10.length === 10 ? "91" + phone10 : phone10;
  return "https://wa.me/" + fullPhone + "?text=" + encodeURIComponent(message);
}

// Show a small temporary notification message at the bottom of the screen
let toastTimer = null;
function showToast(msg) {
  const el = byId("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    el.classList.remove("show");
  }, 3000);
}

/* ------------------------------------------------------------
   4. LOCALSTORAGE PERSISTENCE (With Safe Schema Validation)
   ------------------------------------------------------------ */
// Validate loaded JSON so a corrupted backup never crashes the app
function sanitizeData(obj) {
  const fallback = createDefaultData();
  if (!obj || typeof obj !== "object") return fallback;

  return {
    banner: typeof obj.banner === "string" ? obj.banner : fallback.banner,
    plans: Array.isArray(obj.plans) && obj.plans.length > 0 ? obj.plans : fallback.plans,
    members: Array.isArray(obj.members) ? obj.members : [],
    payments: Array.isArray(obj.payments) ? obj.payments : [],
    attendance: obj.attendance && typeof obj.attendance === "object" ? obj.attendance : {},
    absent: obj.absent && typeof obj.absent === "object" ? obj.absent : {},
    expenses: Array.isArray(obj.expenses) ? obj.expenses : [],
    enquiries: Array.isArray(obj.enquiries) ? obj.enquiries : [],
    reminders: obj.reminders && typeof obj.reminders === "object" ? obj.reminders : {}
  };
}

// Read saved gym records from browser localStorage
function loadData() {
  try {
    const raw = localStorage.getItem(CONFIG.storageKey);
    if (!raw) return createDefaultData();
    return sanitizeData(JSON.parse(raw));
  } catch (err) {
    console.warn("Could not read localStorage; using default data.", err);
    return createDefaultData();
  }
}

// Write current appData object back to browser localStorage
function saveData() {
  try {
    localStorage.setItem(CONFIG.storageKey, JSON.stringify(appData));
  } catch (err) {
    showToast("Storage full or blocked. Please export a JSON backup.");
  }
}

/* ------------------------------------------------------------
   5. CORE BUSINESS CALCULATIONS
   ------------------------------------------------------------ */
// Safe month-addition that FIXES the Jan 31 -> Mar 3 JavaScript overflow bug!
function calculateExpiry(startDateStr, monthsToAdd) {
  const base = parseLocalDate(startDateStr);
  const originalDay = base.getDate();

  // Set day to 1 before moving month so JavaScript never skips a short month
  base.setDate(1);
  base.setMonth(base.getMonth() + Number(monthsToAdd));

  // Find last valid day in target month (e.g., 28 or 29 for Feb, 30 for Apr)
  const lastDayOfMonth = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
  base.setDate(Math.min(originalDay, lastDayOfMonth));

  return getTodayISO(base);
}

// Calculate days remaining until a member's plan expires (negative = expired)
function daysLeft(member) {
  const today = parseLocalDate(getTodayISO());
  const expiry = parseLocalDate(member.end);
  return Math.round((expiry - today) / 86400000);
}

// Determine member display badge text and CSS class
function getMemberStatus(member) {
  if (!member.active) return { label: "Inactive", cls: "bad" };
  const left = daysLeft(member);
  if (left < 0) return { label: "Expired", cls: "bad" };
  if (left <= 7) return { label: left === 0 ? "Ends today" : left + "d left", cls: "warn" };
  return { label: "Active", cls: "ok" };
}

// Calculate live gym Open/Closed status & estimated crowd percentage
function updateGymStatus() {
  const now = new Date();
  const hourNow = now.getHours() + now.getMinutes() / 60;
  const day = now.getDay(); // 0 = Sunday

  const openSession = day !== 0
    ? CONFIG.sessions.find(function (s) { return hourNow >= s[0] && hourNow < s[1]; })
    : null;

  let statusMsg = "";
  if (openSession) {
    statusMsg = "Open now · closes " + formatHour(openSession[1]);
  } else {
    const nextToday = day !== 0
      ? CONFIG.sessions.find(function (s) { return hourNow < s[0]; })
      : null;
    if (nextToday) {
      statusMsg = "Closed · opens " + formatHour(nextToday[0]);
    } else {
      const nextDay = day === 0 || day === 6 ? "Monday" : "tomorrow";
      statusMsg = "Closed · opens " + nextDay + " 5 AM";
    }
  }

  byId("status-dot").className = "status-dot" + (openSession ? " open" : "");
  byId("status-text").textContent = statusMsg;

  // Estimate crowd from usual busy-hour pattern
  let percent = 0;
  let crowdMsg = day === 0 ? "Closed on Sundays (Rest Day)." : "Closed right now.";

  if (openSession) {
    const bands = [[5, 7, 60], [7, 9, 80], [9, 11, 35], [17, 18.5, 55], [18.5, 21, 95], [21, 22, 35]];
    percent = 30;
    bands.forEach(function (b) {
      if (hourNow >= b[0] && hourNow < b[1]) percent = b[2];
    });
    crowdMsg = percent >= 80
      ? "Busy hours. Expect a short wait on benches."
      : percent >= 50
        ? "Moderate crowd. Good time to train."
        : "Quiet hours. Plenty of open equipment.";
  }

  byId("crowd-percent").textContent = percent + "%";
  byId("crowd-bar").style.width = percent + "%";
  byId("crowd-text").textContent = crowdMsg;
}

function formatHour(h) {
  const period = h >= 12 ? "PM" : "AM";
  const hr12 = h % 12 || 12;
  return hr12 + " " + period;
}

// Compute BMI, BMR (Mifflin-St Jeor), Daily Calories & Protein Target
function calculateBMI() {
  const age = Number(byId("bmi-age").value);
  const gender = byId("bmi-gender").value;
  const heightCm = Number(byId("bmi-height").value);
  const weightKg = Number(byId("bmi-weight").value);
  const activity = Number(byId("bmi-activity").value);
  const goalOffset = Number(byId("bmi-goal").value);
  const errEl = byId("bmi-error");

  if (age < 12 || age > 100 || heightCm < 100 || heightCm > 250 || weightKg < 25 || weightKg > 300) {
    errEl.textContent = "Enter valid values: Age 12–100, Height 100–250 cm, Weight 25–300 kg.";
    return;
  }
  errEl.textContent = "";

  const heightM = heightCm / 100;
  const bmi = weightKg / (heightM * heightM);

  let category = "Obese range";
  if (bmi < 18.5) category = "Underweight";
  else if (bmi < 25) category = "Healthy range";
  else if (bmi < 30) category = "Overweight";

  const bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + (gender === "Male" ? 5 : -161);
  const dailyCalories = Math.round(bmr * activity + goalOffset);
  const proteinGrams = Math.round(weightKg * 1.6);

  byId("bmi-result").innerHTML =
    "<strong>BMI: " + bmi.toFixed(1) + "</strong> (" + category + ")<br>" +
    "<strong>Daily Calories: " + dailyCalories + " kcal</strong><br>" +
    "Estimated Protein Target: ~" + proteinGrams + " g/day";
}

/* ------------------------------------------------------------
   6. 4-PAGE NAVIGATION, BANNER, LANGUAGE & THEME
   ------------------------------------------------------------ */
function showPage(pageName) {
  const validPages = ["home", "plans", "join", "admin"];
  if (!validPages.includes(pageName)) pageName = "home";

  document.querySelectorAll(".page").forEach(function (sec) {
    sec.classList.toggle("active", sec.id === "page-" + pageName);
  });

  document.querySelectorAll(".nav-link").forEach(function (btn) {
    btn.classList.toggle("active", btn.dataset.page === pageName);
  });

  byId("main-nav").classList.remove("open");
  byId("menu-btn").setAttribute("aria-expanded", "false");
  window.scrollTo({ top: 0, behavior: "smooth" });

  // Refresh dynamic views when entering Management page
  if (pageName === "admin") {
    renderCheckinList();
    if (currentRole) renderDashboard();
  }
}

function renderBanner() {
  const bar = byId("offer-bar");
  const text = appData.banner.trim();
  bar.hidden = !text;
  byId("offer-text").textContent = text;
}

function applyLanguage() {
  const elements = document.querySelectorAll("[data-i18n]");
  elements.forEach(function (el) {
    if (!el.dataset.enOriginal) {
      el.dataset.enOriginal = el.innerHTML;
    }
    const key = el.dataset.i18n;
    if (currentLang === "hi" && HINDI_TEXT[key]) {
      el.innerHTML = HINDI_TEXT[key];
    } else {
      el.innerHTML = el.dataset.enOriginal;
    }
  });
  document.documentElement.lang = currentLang;
  byId("lang-btn").textContent = currentLang === "hi" ? "EN" : "हिं";
}

function toggleLanguage() {
  currentLang = currentLang === "en" ? "hi" : "en";
  localStorage.setItem(CONFIG.langKey, currentLang);
  applyLanguage();
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  byId("theme-btn").textContent = theme === "dark" ? "Light" : "Dark";
}

function toggleTheme() {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem(CONFIG.themeKey, next);
  applyTheme(next);
}

/* ------------------------------------------------------------
   7. PUBLIC PAGE RENDERERS (Gallery, Plans, Workout, Links)
   ------------------------------------------------------------ */
function renderGallery() {
  const grid = byId("gallery-grid");
  grid.innerHTML = GALLERY_PHOTOS.map(function (item) {
    return (
      '<figure class="gallery-item">' +
        '<img src="' + escapeHTML(item.src) + '" alt="' + escapeHTML(item.caption) + '" loading="lazy">' +
        '<figcaption>' + escapeHTML(item.caption) + '</figcaption>' +
      '</figure>'
    );
  }).join("");

  // Show clean placeholder box if local image file is missing (no inline onerror!)
  grid.querySelectorAll("img").forEach(function (img) {
    img.addEventListener("error", function () {
      img.parentElement.classList.add("no-img");
      img.remove();
    });
  });
}

function renderPlans() {
  const monthlyPlan = appData.plans.find(function (p) { return p.months === 1; }) || appData.plans[0];
  const monthlyRate = monthlyPlan && monthlyPlan.months > 0 ? monthlyPlan.price / monthlyPlan.months : 0;

  byId("plans-grid").innerHTML = appData.plans.map(function (plan) {
    const perMonth = plan.months > 0 ? Math.round(plan.price / plan.months) : plan.price;
    const saved = Math.round(monthlyRate * plan.months - plan.price);
    const featHtml = plan.features.map(function (f) { return "<li>" + escapeHTML(f) + "</li>"; }).join("");

    return (
      '<article class="card plan-card' + (plan.best ? " best" : "") + '">' +
        '<div>' +
          (plan.best ? '<span class="plan-badge">Best Value</span>' : "") +
          '<h3>' + escapeHTML(plan.name) + '</h3>' +
          '<div class="plan-price">' + formatINR(plan.price) + '</div>' +
          '<div class="small muted">' + (plan.months > 1 ? formatINR(perMonth) + " / month" : "Billed monthly") + '</div>' +
          (saved > 0 ? '<span class="plan-save">Save ' + formatINR(saved) + '</span>' : "") +
          '<ul class="plan-features">' + featHtml + '</ul>' +
        '</div>' +
        '<button type="button" class="btn btn-primary choose-plan-btn" data-plan-name="' + escapeHTML(plan.name) + '">' +
          'Choose ' + escapeHTML(plan.name) +
        '</button>' +
      '</article>'
    );
  }).join("");

  // Populate dropdowns on Join Form, Add Member Form, and Payment Form
  const planOptions = appData.plans.map(function (p, idx) {
    return '<option value="' + idx + '">' + escapeHTML(p.name) + " (" + formatINR(p.price) + ')</option>';
  }).join("");

  byId("enq-plan").innerHTML = appData.plans.map(function (p) {
    return '<option value="' + escapeHTML(p.name) + '">' + escapeHTML(p.name) + '</option>';
  }).join("") + '<option value="Free trial day">Free trial day</option><option value="Personal training">Personal training</option>';

  byId("mem-plan").innerHTML = planOptions;
  byId("pay-plan").innerHTML = planOptions;
  syncNewMemberFee();
}

function renderWorkout(dayNum) {
  selectedDay = dayNum;
  byId("day-buttons").innerHTML = [1, 2, 3, 4, 5, 6].map(function (d) {
    return '<button type="button" class="tab-btn' + (d === selectedDay ? " active" : "") + '" data-day="' + d + '">' +
      DAY_NAMES[d] + '</button>';
  }).join("");

  const plan = WORKOUT_PLAN[selectedDay] || WORKOUT_PLAN[1];
  const rows = plan.list.map(function (item) {
    return '<div class="workout-row"><strong>' + escapeHTML(item[0]) + '</strong><span>' + escapeHTML(item[1]) + '</span></div>';
  }).join("");

  byId("workout-list").innerHTML = "<h3>" + escapeHTML(DAY_NAMES[selectedDay]) + " — " + escapeHTML(plan.focus) + "</h3>" + rows;
}

/* ------------------------------------------------------------
   8. JOIN / ENQUIRY FORM SUBMISSION
   ------------------------------------------------------------ */
function submitEnquiry(event) {
  event.preventDefault();
  const name = byId("enq-name").value.trim();
  const phone = cleanPhone(byId("enq-phone").value);
  const plan = byId("enq-plan").value;
  const msg = byId("enq-msg").value.trim();
  const errEl = byId("enq-error");

  if (name.length < 2) {
    errEl.textContent = "Please enter your full name (at least 2 letters).";
    return;
  }
  if (phone.length !== 10) {
    errEl.textContent = "Please enter a valid 10-digit mobile number.";
    return;
  }
  errEl.textContent = "";

  appData.enquiries.unshift({
    id: makeId(),
    date: getTodayISO(),
    name: name,
    phone: phone,
    plan: plan,
    msg: msg,
    status: "New"
  });
  saveData();

  event.target.reset();
  showToast("Enquiry saved! Opening WhatsApp...");

  const waMessage = "New enquiry – " + CONFIG.gymName + "\nName: " + name + "\nMobile: " + phone + "\nPlan: " + plan + (msg ? "\nMessage: " + msg : "");
  window.open(makeWhatsAppUrl(CONFIG.phoneDigits, waMessage), "_blank", "noopener");
}

/* ------------------------------------------------------------
   9. PUBLIC DAILY CHECK-IN (Members Mark Present / Absent)
   ------------------------------------------------------------ */
function renderCheckinList() {
  const today = getTodayISO();
  const presentIds = appData.attendance[today] || [];
  const absentIds = appData.absent[today] || [];
  const activeMembers = appData.members.filter(function (m) { return m.active; });

  byId("checkin-date-label").textContent = "Date: " + formatDate(today);
  byId("ci-present-count").textContent = activeMembers.filter(function (m) { return presentIds.includes(m.id); }).length;
  byId("ci-absent-count").textContent = activeMembers.filter(function (m) { return absentIds.includes(m.id); }).length;
  byId("ci-unmarked-count").textContent = activeMembers.filter(function (m) {
    return !presentIds.includes(m.id) && !absentIds.includes(m.id);
  }).length;

  const query = byId("checkin-search").value.trim().toLowerCase();
  const filtered = activeMembers
    .filter(function (m) { return !query || m.name.toLowerCase().includes(query); })
    .sort(function (a, b) { return a.name.localeCompare(b.name); });

  const container = byId("checkin-list");
  if (filtered.length === 0) {
    container.innerHTML = '<div class="empty-msg">No active members found. Owner adds members inside the Dashboard.</div>';
    return;
  }

  container.innerHTML = filtered.map(function (m) {
    const isPresent = presentIds.includes(m.id);
    const isAbsent = absentIds.includes(m.id);
    const st = getMemberStatus(m);
    return (
      '<div class="checkin-row">' +
        '<div><strong>' + escapeHTML(m.name) + '</strong> <span class="muted small">(' + escapeHTML(m.plan) + ')</span> ' +
        '<span class="pill ' + st.cls + '">' + escapeHTML(st.label) + '</span></div>' +
        '<div class="button-row">' +
          '<button type="button" class="btn btn-sm ' + (isPresent ? "btn-primary" : "btn-outline") + '" data-ci-action="present" data-id="' + m.id + '">' +
            (isPresent ? "Present ✓" : "Present") + '</button>' +
          '<button type="button" class="btn btn-sm ' + (isAbsent ? "btn-danger" : "btn-outline") + '" data-ci-action="absent" data-id="' + m.id + '">' +
            (isAbsent ? "Absent ✓" : "Absent") + '</button>' +
        '</div>' +
      '</div>'
    );
  }).join("");
}

function markAttendance(memberId, status, dateStr = getTodayISO()) {
  if (!appData.attendance[dateStr]) appData.attendance[dateStr] = [];
  if (!appData.absent[dateStr]) appData.absent[dateStr] = [];

  const pres = appData.attendance[dateStr];
  const abs = appData.absent[dateStr];

  if (status === "present") {
    const idx = pres.indexOf(memberId);
    if (idx === -1) pres.push(memberId);
    else pres.splice(idx, 1);
    const absIdx = abs.indexOf(memberId);
    if (absIdx > -1) abs.splice(absIdx, 1);
  } else if (status === "absent") {
    const idx = abs.indexOf(memberId);
    if (idx === -1) abs.push(memberId);
    else abs.splice(idx, 1);
    const presIdx = pres.indexOf(memberId);
    if (presIdx > -1) pres.splice(presIdx, 1);
  }

  saveData();
  renderCheckinList();
  if (currentRole) renderDashboard();
}

function promptRenewBox(member) {
  pendingRenewMemberId = member.id;
  byId("renew-info").innerHTML =
    "<strong>" + escapeHTML(member.name) + "</strong>'s plan (" + escapeHTML(member.plan) + ") ended on " +
    formatDate(member.end) + ". Send a renewal request on WhatsApp or skip for today:";

  byId("renew-plans").innerHTML = appData.plans.map(function (p, i) {
    return '<button type="button" class="btn btn-outline btn-sm renew-wa-btn" data-plan-idx="' + i + '">' +
      escapeHTML(p.name) + " · " + formatINR(p.price) + '</button>';
  }).join("");

  byId("renew-box").hidden = false;
}

/* ------------------------------------------------------------
   10. OWNER / STAFF LOGIN & MANAGEMENT MODULES
   ------------------------------------------------------------ */
function loginAdmin(event) {
  event.preventDefault();
  const pin = byId("pin-input").value.trim();
  const errEl = byId("login-error");

  if (pin === CONFIG.ownerPin) {
    currentRole = "owner";
  } else if (pin === CONFIG.staffPin) {
    currentRole = "staff";
  } else {
    errEl.textContent = "Incorrect PIN. Try Owner (528391) or Staff (406718).";
    return;
  }

  errEl.textContent = "";
  byId("pin-input").value = "";
  byId("login-form").hidden = true;
  byId("admin-panel").hidden = false;
  byId("role-badge").textContent = "Logged in as: " + (currentRole === "owner" ? "Owner (Full Access)" : "Staff (Limited Access)");

  // Hide owner-only tabs from staff
  document.querySelectorAll(".owner-only").forEach(function (el) {
    el.hidden = currentRole !== "owner";
  });

  if (currentRole !== "owner" && !["members", "attendance", "dues"].includes(activeAdminTab)) {
    activeAdminTab = "members";
  }

  switchAdminTab(activeAdminTab);
  renderDashboard();
  showToast("Dashboard unlocked.");
}

function logoutAdmin() {
  currentRole = null;
  byId("login-form").hidden = false;
  byId("admin-panel").hidden = true;
  showToast("Logged out.");
}

function switchAdminTab(tabName) {
  activeAdminTab = tabName;
  document.querySelectorAll("#admin-tabs .tab-btn").forEach(function (btn) {
    btn.classList.toggle("active", btn.dataset.tab === tabName);
  });
  document.querySelectorAll(".admin-tab-pane").forEach(function (pane) {
    pane.hidden = pane.id !== "tab-" + tabName;
  });
  renderDashboard();
}

// Keep Add Member form default fee matched to chosen plan
function syncNewMemberFee() {
  const idx = Number(byId("mem-plan").value) || 0;
  const plan = appData.plans[idx];
  if (!plan) return;
  byId("mem-fee").value = plan.price;
  byId("mem-paid").value = plan.price;
}

// Add a brand-new member + initial fee payment record
function addMember(event) {
  event.preventDefault();
  const name = byId("mem-name").value.trim();
  const phone = cleanPhone(byId("mem-phone").value);
  const joinDate = byId("mem-join-date").value || getTodayISO();
  const planIdx = Number(byId("mem-plan").value) || 0;
  const plan = appData.plans[planIdx];
  const mode = byId("mem-mode").value;
  const totalFee = Math.max(0, Number(byId("mem-fee").value) || 0);
  const paidNow = Math.max(0, Number(byId("mem-paid").value) || 0);
  const errEl = byId("member-form-error");

  if (name.length < 2) {
    errEl.textContent = "Enter member full name.";
    return;
  }
  if (phone.length !== 10) {
    errEl.textContent = "Enter a valid 10-digit mobile number.";
    return;
  }
  if (paidNow > totalFee) {
    errEl.textContent = "Amount paid cannot exceed total plan fee.";
    return;
  }
  errEl.textContent = "";

  const member = {
    id: makeId(),
    name: name,
    phone: phone,
    plan: plan.name,
    joined: joinDate,
    end: calculateExpiry(joinDate, plan.months),
    totalFee: totalFee,
    paid: paidNow,
    due: totalFee - paidNow,
    active: true
  };

  appData.members.unshift(member);

  if (paidNow > 0) {
    appData.payments.unshift({
      id: makeId(),
      memberId: member.id,
      memberName: member.name,
      type: "Joining Fee",
      plan: plan.name,
      months: plan.months,
      amount: paidNow,
      mode: mode,
      date: joinDate
    });
  }

  saveData();
  event.target.reset();
  byId("mem-join-date").value = getTodayISO();
  byId("member-form").hidden = true;
  syncNewMemberFee();
  renderDashboard();
  showToast(member.name + " added (active till " + formatDate(member.end) + ").");
}

function deleteMember(memberId) {
  if (currentRole !== "owner") return;
  if (!confirm("Delete this member? Their attendance marks will also be cleaned up.")) return;

  appData.members = appData.members.filter(function (m) { return m.id !== memberId; });

  // Bug fix: remove deleted member ID from attendance/absent logs so counts stay accurate
  Object.keys(appData.attendance).forEach(function (d) {
    appData.attendance[d] = appData.attendance[d].filter(function (id) { return id !== memberId; });
  });
  Object.keys(appData.absent).forEach(function (d) {
    appData.absent[d] = appData.absent[d].filter(function (id) { return id !== memberId; });
  });

  saveData();
  renderDashboard();
  showToast("Member deleted.");
}

function toggleMemberStatus(memberId) {
  const m = appData.members.find(function (x) { return x.id === memberId; });
  if (!m) return;
  m.active = !m.active;
  saveData();
  renderDashboard();
  showToast(m.name + " marked " + (m.active ? "Active." : "Inactive."));
}

// Record either a balance due payment OR a membership renewal
function recordPayment(event) {
  event.preventDefault();
  const memberId = Number(byId("pay-member").value);
  const member = appData.members.find(function (m) { return m.id === memberId; });
  const purpose = byId("pay-type").value;
  const plan = appData.plans[Number(byId("pay-plan").value) || 0];
  const amount = Number(byId("pay-amount").value);
  const mode = byId("pay-mode").value;
  const errEl = byId("pay-error");

  if (!member) {
    errEl.textContent = "Please add and select a member first.";
    return;
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    errEl.textContent = "Enter a valid amount greater than 0.";
    return;
  }
  errEl.textContent = "";

  const today = getTodayISO();

  if (purpose === "balance") {
    member.paid += amount;
    member.due = Math.max(0, member.due - amount);
  } else {
    // Extend from current expiry if still active, otherwise start fresh from today
    const startFrom = member.end > today ? member.end : today;
    member.end = calculateExpiry(startFrom, plan.months);
    member.plan = plan.name;
    member.active = true;
    member.totalFee += plan.price;
    member.paid += amount;
    member.due = Math.max(0, member.due + Math.max(0, plan.price - amount));
  }

  appData.payments.unshift({
    id: makeId(),
    memberId: member.id,
    memberName: member.name,
    type: purpose === "balance" ? "Due Clearance" : "Renewal",
    plan: purpose === "balance" ? member.plan : plan.name,
    months: purpose === "balance" ? 0 : plan.months,
    amount: amount,
    mode: mode,
    date: today
  });

  saveData();
  byId("pay-amount").value = "";
  renderDashboard();
  showToast("Payment recorded for " + member.name + ".");
}

function addExpense(event) {
  event.preventDefault();
  const date = byId("exp-date").value || getTodayISO();
  const category = byId("exp-category").value;
  const desc = byId("exp-desc").value.trim();
  const amount = Number(byId("exp-amount").value);
  const errEl = byId("exp-error");

  if (desc.length < 2 || !Number.isFinite(amount) || amount <= 0) {
    errEl.textContent = "Enter a description and valid amount greater than 0.";
    return;
  }
  errEl.textContent = "";

  appData.expenses.unshift({
    id: makeId(),
    date: date,
    category: category,
    desc: desc,
    amount: amount
  });

  saveData();
  event.target.reset();
  byId("exp-date").value = getTodayISO();
  renderDashboard();
  showToast("Expense saved.");
}

// Unified filter returning members who owe money OR are expiring soon / expired
function filterPendingDues() {
  return appData.members.filter(function (m) {
    if (!m.active) return false;
    return m.due > 0 || daysLeft(m) <= 7;
  });
}

/* ------------------------------------------------------------
   11. DASHBOARD RENDERING FUNCTIONS (Stats + All Tables)
   ------------------------------------------------------------ */
function renderStats() {
  const today = getTodayISO();
  const monthKey = today.slice(0, 7);
  const activeCount = appData.members.filter(function (m) { return m.active && daysLeft(m) >= 0; }).length;
  const activeIds = new Set(appData.members.filter(function (m) { return m.active; }).map(function (m) { return m.id; }));
  const presentToday = (appData.attendance[today] || []).filter(function (id) { return activeIds.has(id); }).length;
  const dueMembers = filterPendingDues();
  const totalDue = appData.members.reduce(function (sum, m) { return sum + (m.due || 0); }, 0);
  const monthIncome = appData.payments.filter(function (p) { return p.date.startsWith(monthKey); })
    .reduce(function (sum, p) { return sum + p.amount; }, 0);
  const monthExpense = appData.expenses.filter(function (e) { return e.date.startsWith(monthKey); })
    .reduce(function (sum, e) { return sum + e.amount; }, 0);

  let html =
    '<div class="stat-card"><strong>' + activeCount + '</strong><span>Active Members</span></div>' +
    '<div class="stat-card"><strong>' + presentToday + '</strong><span>Present Today</span></div>' +
    '<div class="stat-card"><strong>' + dueMembers.length + '</strong><span>Renewals / Dues</span></div>' +
    '<div class="stat-card"><strong>' + formatINR(totalDue) + '</strong><span>Pending Balance</span></div>';

  if (currentRole === "owner") {
    html +=
      '<div class="stat-card"><strong>' + formatINR(monthIncome) + '</strong><span>Month Income</span></div>' +
      '<div class="stat-card"><strong>' + formatINR(monthIncome - monthExpense) + '</strong><span>Net Profit (Month)</span></div>';
  }

  byId("admin-stats").innerHTML = html;
}

function renderTable() {
  // Members table with search & status dropdown filters
  const query = byId("mem-search").value.trim().toLowerCase();
  const filterVal = byId("mem-filter").value;

  const list = appData.members.filter(function (m) {
    const matchText = !query || (m.name + " " + m.phone).toLowerCase().includes(query);
    if (!matchText) return false;
    const left = daysLeft(m);
    if (filterVal === "active") return m.active && left >= 0;
    if (filterVal === "soon") return m.active && left >= 0 && left <= 7;
    if (filterVal === "expired") return m.active && left < 0;
    if (filterVal === "dues") return m.due > 0;
    if (filterVal === "inactive") return !m.active;
    return true;
  });

  const tbody = byId("members-tbody");
  if (list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="empty-msg">No members match the selected filter.</td></tr>';
    return;
  }

  tbody.innerHTML = list.map(function (m) {
    const st = getMemberStatus(m);
    return (
      '<tr>' +
        '<td><strong>' + escapeHTML(m.name) + '</strong></td>' +
        '<td>' + escapeHTML(m.phone) + '</td>' +
        '<td>' + escapeHTML(m.plan) + '</td>' +
        '<td>' + formatDate(m.joined) + '</td>' +
        '<td>' + formatDate(m.end) + '</td>' +
        '<td>' + formatINR(m.due || 0) + '</td>' +
        '<td><span class="pill ' + st.cls + '">' + escapeHTML(st.label) + '</span></td>' +
        '<td class="no-print">' +
          '<button type="button" class="btn btn-outline btn-sm mem-toggle-btn" data-id="' + m.id + '">' + (m.active ? "Deactivate" : "Activate") + '</button> ' +
          (currentRole === "owner" ? '<button type="button" class="btn btn-primary btn-sm mem-pay-btn" data-id="' + m.id + '">Pay</button> ' : "") +
          (currentRole === "owner" ? '<button type="button" class="btn btn-danger btn-sm mem-del-btn" data-id="' + m.id + '">Del</button>' : "") +
        '</td>' +
      '</tr>'
    );
  }).join("");
}

function renderAttendanceTab() {
  const query = byId("att-search").value.trim().toLowerCase();
  const presentIds = appData.attendance[attendanceDate] || [];
  const activeMembers = appData.members.filter(function (m) {
    return m.active && (!query || m.name.toLowerCase().includes(query));
  });

  byId("att-summary").textContent = presentIds.length + " check-in(s) recorded on " + formatDate(attendanceDate) + ".";
  const tbody = byId("att-tbody");

  if (activeMembers.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="empty-msg">No active members found.</td></tr>';
  } else {
    tbody.innerHTML = activeMembers.map(function (m) {
      const isPresent = presentIds.includes(m.id);
      const st = getMemberStatus(m);
      return (
        '<tr>' +
          '<td>' + escapeHTML(m.name) + '</td>' +
          '<td>' + escapeHTML(m.plan) + '</td>' +
          '<td><span class="pill ' + st.cls + '">' + escapeHTML(st.label) + '</span></td>' +
          '<td>' + (isPresent ? "Present ✓" : "Not marked") + '</td>' +
          '<td class="no-print"><button type="button" class="btn btn-sm ' + (isPresent ? "btn-primary" : "btn-outline") + ' att-toggle-btn" data-id="' + m.id + '">' +
          (isPresent ? "Undo" : "Mark Present") + '</button></td>' +
        '</tr>'
      );
    }).join("");
  }

  // Last 7 days attendance summary
  const weekDays = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = getTodayISO(d);
    weekDays.push(formatDate(key).slice(0, 6) + ": " + (appData.attendance[key] || []).length);
  }
  byId("att-week-summary").textContent = "Last 7 days count — " + weekDays.join(" | ");
}

function renderDuesTab() {
  const list = filterPendingDues();
  const tbody = byId("dues-tbody");

  const summaryLines = list.map(function (m) {
    return "• " + m.name + " (" + m.phone + ") – Due: " + formatINR(m.due) + ", Expiry: " + formatDate(m.end);
  }).join("\n");
  byId("owner-wa-list").href = makeWhatsAppUrl(CONFIG.phoneDigits, CONFIG.gymName + " – Pending Dues/Renewals:\n" + (summaryLines || "None"));

  if (list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-msg">All members are paid up and active!</td></tr>';
    return;
  }

  tbody.innerHTML = list.map(function (m) {
    const left = daysLeft(m);
    const reasons = [];
    if (m.due > 0) reasons.push("Balance Due");
    if (left < 0) reasons.push("Expired");
    else if (left <= 7) reasons.push("Expires in " + left + "d");

    const msg = "Hi " + m.name + ", reminder from " + CONFIG.gymName + ": Plan " + m.plan +
      ", Expiry " + formatDate(m.end) + (m.due > 0 ? ", Balance due " + formatINR(m.due) : "") +
      ". Please renew/clear at the front desk.";

    return (
      '<tr>' +
        '<td><strong>' + escapeHTML(m.name) + '</strong></td>' +
        '<td>' + escapeHTML(m.phone) + '</td>' +
        '<td>' + escapeHTML(m.plan) + '</td>' +
        '<td>' + formatDate(m.end) + '</td>' +
        '<td>' + formatINR(m.due || 0) + '</td>' +
        '<td><span class="pill ' + (left < 0 || m.due > 0 ? "bad" : "warn") + '">' + reasons.join(" & ") + '</span></td>' +
        '<td class="no-print">' +
          '<a class="btn btn-outline btn-sm" target="_blank" rel="noopener" href="' + makeWhatsAppUrl(m.phone, msg) + '">Remind</a> ' +
          (currentRole === "owner" ? '<button type="button" class="btn btn-primary btn-sm mem-pay-btn" data-id="' + m.id + '">Pay</button>' : "") +
        '</td>' +
      '</tr>'
    );
  }).join("");
}

function renderPaymentsTab() {
  // Member dropdown for Payment Form
  byId("pay-member").innerHTML = appData.members.length > 0
    ? appData.members.map(function (m) {
        return '<option value="' + m.id + '">' + escapeHTML(m.name) + " (Due: " + formatINR(m.due) + ')</option>';
      }).join("")
    : '<option value="">No members added yet</option>';

  // 6-Month collection horizontal bars
  const months = [];
  for (let i = 0; i < 6; i++) {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - i);
    months.push(getTodayISO(d).slice(0, 7));
  }
  const totals = months.map(function (mk) {
    return appData.payments.filter(function (p) { return p.date.startsWith(mk); })
      .reduce(function (s, p) { return s + p.amount; }, 0);
  });
  const maxVal = Math.max.apply(null, totals.concat([1]));

  byId("monthly-summary").innerHTML = months.map(function (mk, idx) {
    const label = parseLocalDate(mk + "-01").toLocaleDateString("en-IN", { month: "short", year: "numeric" });
    const pct = Math.round((totals[idx] / maxVal) * 100);
    return (
      '<div class="bar-row">' +
        '<span>' + label + '</span>' +
        '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
        '<strong>' + formatINR(totals[idx]) + '</strong>' +
      '</div>'
    );
  }).join("");

  // Show ALL payments (no hidden 40-row cap)
  byId("pay-count").textContent = appData.payments.length;
  const tbody = byId("payments-tbody");
  if (appData.payments.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-msg">No payment transactions recorded yet.</td></tr>';
    return;
  }

  tbody.innerHTML = appData.payments.map(function (p) {
    return (
      '<tr>' +
        '<td>' + formatDate(p.date) + '</td>' +
        '<td>' + escapeHTML(p.memberName) + '</td>' +
        '<td>' + escapeHTML(p.type || "Fee") + '</td>' +
        '<td>' + escapeHTML(p.plan) + '</td>' +
        '<td>' + formatINR(p.amount) + '</td>' +
        '<td>' + escapeHTML(p.mode) + '</td>' +
        '<td class="no-print"><button type="button" class="btn btn-danger btn-sm pay-del-btn" data-id="' + p.id + '">Del</button></td>' +
      '</tr>'
    );
  }).join("");
}

function renderExpensesTab() {
  const monthKey = getTodayISO().slice(0, 7);
  const total = appData.expenses.filter(function (e) { return e.date.startsWith(monthKey); })
    .reduce(function (s, e) { return s + e.amount; }, 0);
  byId("expense-total").textContent = formatINR(total);

  const tbody = byId("expenses-tbody");
  if (appData.expenses.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="empty-msg">No expenses added yet.</td></tr>';
    return;
  }

  tbody.innerHTML = appData.expenses.map(function (e) {
    return (
      '<tr>' +
        '<td>' + formatDate(e.date) + '</td>' +
        '<td>' + escapeHTML(e.category) + '</td>' +
        '<td>' + escapeHTML(e.desc) + '</td>' +
        '<td>' + formatINR(e.amount) + '</td>' +
        '<td class="no-print"><button type="button" class="btn btn-danger btn-sm exp-del-btn" data-id="' + e.id + '">Del</button></td>' +
      '</tr>'
    );
  }).join("");
}

function renderEnquiriesTab() {
  const tbody = byId("enquiries-tbody");
  if (appData.enquiries.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-msg">No website enquiries yet.</td></tr>';
    return;
  }

  tbody.innerHTML = appData.enquiries.map(function (e) {
    const opts = ["New", "Called", "Joined", "Not interested"].map(function (s) {
      return '<option value="' + s + '"' + (s === e.status ? " selected" : "") + '>' + s + '</option>';
    }).join("");

    return (
      '<tr>' +
        '<td>' + formatDate(e.date) + '</td>' +
        '<td><strong>' + escapeHTML(e.name) + '</strong></td>' +
        '<td>' + escapeHTML(e.phone) + '</td>' +
        '<td>' + escapeHTML(e.plan) + '</td>' +
        '<td><select class="enq-status-sel" data-id="' + e.id + '">' + opts + '</select></td>' +
        '<td class="no-print">' +
          '<a class="btn btn-outline btn-sm" target="_blank" rel="noopener" href="' + makeWhatsAppUrl(e.phone, "Hi " + e.name + ", thanks for contacting " + CONFIG.gymName + "!") + '">WhatsApp</a> ' +
          '<button type="button" class="btn btn-primary btn-sm enq-convert-btn" data-id="' + e.id + '">Add Member</button> ' +
          '<button type="button" class="btn btn-danger btn-sm enq-del-btn" data-id="' + e.id + '">Del</button>' +
        '</td>' +
      '</tr>'
    );
  }).join("");
}

function renderSettingsTab() {
  byId("price-editor-list").innerHTML = appData.plans.map(function (p, i) {
    return (
      '<div class="form-group">' +
        '<label for="price-plan-' + i + '">' + escapeHTML(p.name) + ' Price (₹)</label>' +
        '<input id="price-plan-' + i + '" class="price-input" type="number" min="0" data-index="' + i + '" value="' + p.price + '">' +
      '</div>'
    );
  }).join("");
  byId("banner-input").value = appData.banner;
}

function renderDashboard() {
  if (!currentRole) return;
  renderStats();
  renderTable();
  renderAttendanceTab();
  renderDuesTab();
  if (currentRole === "owner") {
    renderPaymentsTab();
    renderExpensesTab();
    renderEnquiriesTab();
    renderSettingsTab();
  }
}

/* ------------------------------------------------------------
   12. CSV EXPORT & JSON BACKUP / RESTORE
   ------------------------------------------------------------ */
// Protect CSV cells against Excel formula injection (=, +, -, @)
function safeCSVCell(val) {
  let str = String(val ?? "");
  if (/^[=+\-@]/.test(str)) str = "'" + str;
  return '"' + str.replace(/"/g, '""') + '"';
}

function triggerDownload(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
}

function exportCSV(type) {
  let rows = [];
  if (type === "members") {
    rows = [["Name", "Phone", "Plan", "Joined", "Expiry", "Total Fee", "Paid", "Due", "Active"]];
    appData.members.forEach(function (m) {
      rows.push([m.name, m.phone, m.plan, m.joined, m.end, m.totalFee, m.paid, m.due, m.active ? "Yes" : "No"]);
    });
  } else if (type === "payments") {
    rows = [["Date", "Member", "Type", "Plan", "Amount", "Mode"]];
    appData.payments.forEach(function (p) {
      rows.push([p.date, p.memberName, p.type, p.plan, p.amount, p.mode]);
    });
  } else if (type === "expenses") {
    rows = [["Date", "Category", "Description", "Amount"]];
    appData.expenses.forEach(function (e) {
      rows.push([e.date, e.category, e.desc, e.amount]);
    });
  }

  const csvText = rows.map(function (r) { return r.map(safeCSVCell).join(","); }).join("\n");
  triggerDownload("ss-fitness-" + type + ".csv", csvText, "text/csv;charset=utf-8");
  showToast(type + " CSV downloaded.");
}

function downloadBackup() {
  triggerDownload("ss-fitness-backup-" + getTodayISO() + ".json", JSON.stringify(appData, null, 2), "application/json");
  showToast("JSON backup downloaded.");
}

function restoreBackup(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function () {
    try {
      const parsed = JSON.parse(reader.result);
      appData = sanitizeData(parsed);
      saveData();
      renderBanner();
      renderPlans();
      renderDashboard();
      renderCheckinList();
      showToast("Backup restored successfully.");
    } catch (err) {
      showToast("Invalid JSON backup file.");
    }
  };
  reader.readAsText(file);
}

/* ------------------------------------------------------------
   13. EVENT WIRING & INITIAL STARTUP
   All click, submit, and input handlers are attached cleanly here.
   ------------------------------------------------------------ */
function setupEvents() {
  // Navigation links & buttons carrying data-page attribute
  document.addEventListener("click", function (e) {
    const pageTrigger = e.target.closest("[data-page]");
    if (pageTrigger) {
      e.preventDefault();
      showPage(pageTrigger.dataset.page);
      return;
    }

    const planBtn = e.target.closest(".choose-plan-btn");
    if (planBtn) {
      byId("enq-plan").value = planBtn.dataset.planName;
      showPage("join");
      return;
    }

    const dayBtn = e.target.closest("#day-buttons .tab-btn");
    if (dayBtn) {
      renderWorkout(Number(dayBtn.dataset.day));
      return;
    }

    // Public Check-in Present/Absent buttons
    const ciBtn = e.target.closest("[data-ci-action]");
    if (ciBtn) {
      const memberId = Number(ciBtn.dataset.id);
      const member = appData.members.find(function (m) { return m.id === memberId; });
      const action = ciBtn.dataset.ciAction;
      const alreadyPresent = (appData.attendance[getTodayISO()] || []).includes(memberId);

      if (action === "present" && !alreadyPresent && member && daysLeft(member) < 0) {
        promptRenewBox(member);
      } else {
        markAttendance(memberId, action);
      }
      return;
    }

    const renewBtn = e.target.closest(".renew-wa-btn");
    if (renewBtn && pendingRenewMemberId !== null) {
      const member = appData.members.find(function (m) { return m.id === pendingRenewMemberId; });
      const plan = appData.plans[Number(renewBtn.dataset.planIdx)];
      if (member && plan) {
        const msg = "Hi, I am " + member.name + ". I want to renew my " + plan.name + " plan (" + formatINR(plan.price) + ").";
        window.open(makeWhatsAppUrl(CONFIG.phoneDigits, msg), "_blank", "noopener");
        markAttendance(member.id, "present");
      }
      byId("renew-box").hidden = true;
      pendingRenewMemberId = null;
      return;
    }

    // Admin tab switching
    const tabBtn = e.target.closest("#admin-tabs .tab-btn");
    if (tabBtn) {
      switchAdminTab(tabBtn.dataset.tab);
      return;
    }

    // Table row action buttons (event delegation keeps listeners minimal)
    if (e.target.classList.contains("mem-toggle-btn")) toggleMemberStatus(Number(e.target.dataset.id));
    if (e.target.classList.contains("mem-del-btn")) deleteMember(Number(e.target.dataset.id));
    if (e.target.classList.contains("mem-pay-btn")) {
      switchAdminTab("payments");
      byId("pay-member").value = e.target.dataset.id;
    }
    if (e.target.classList.contains("att-toggle-btn")) {
      markAttendance(Number(e.target.dataset.id), "present", attendanceDate);
    }
    if (e.target.classList.contains("pay-del-btn") && confirm("Delete this payment record?")) {
      appData.payments = appData.payments.filter(function (p) { return p.id !== Number(e.target.dataset.id); });
      saveData();
      renderDashboard();
    }
    if (e.target.classList.contains("exp-del-btn") && confirm("Delete this expense record?")) {
      appData.expenses = appData.expenses.filter(function (x) { return x.id !== Number(e.target.dataset.id); });
      saveData();
      renderDashboard();
    }
    if (e.target.classList.contains("enq-del-btn") && confirm("Delete this enquiry?")) {
      appData.enquiries = appData.enquiries.filter(function (x) { return x.id !== Number(e.target.dataset.id); });
      saveData();
      renderDashboard();
    }
    if (e.target.classList.contains("enq-convert-btn")) {
      const enq = appData.enquiries.find(function (x) { return x.id === Number(e.target.dataset.id); });
      if (enq) {
        enq.status = "Joined";
        saveData();
        switchAdminTab("members");
        byId("member-form").hidden = false;
        byId("mem-name").value = enq.name;
        byId("mem-phone").value = enq.phone;
      }
    }
  });

  // Header utilities
  byId("close-offer-btn").addEventListener("click", function () { byId("offer-bar").hidden = true; });
  byId("lang-btn").addEventListener("click", toggleLanguage);
  byId("theme-btn").addEventListener("click", toggleTheme);
  byId("menu-btn").addEventListener("click", function () {
    const isOpen = byId("main-nav").classList.toggle("open");
    byId("menu-btn").setAttribute("aria-expanded", String(isOpen));
  });

  // Public forms & tools
  byId("calc-bmi-btn").addEventListener("click", calculateBMI);
  byId("enquiry-form").addEventListener("submit", submitEnquiry);
  byId("print-report-btn").addEventListener("click", function () {
    byId("print-date-line").textContent = "Report Printed: " + new Date().toLocaleString("en-IN");
    window.print();
  });

  // Page 4 mode toggle (Check-in vs Owner/Staff Dashboard)
  byId("mode-checkin-btn").addEventListener("click", function () {
    byId("mode-checkin-btn").classList.add("active");
    byId("mode-admin-btn").classList.remove("active");
    byId("checkin-section").hidden = false;
    byId("owner-section").hidden = true;
    renderCheckinList();
  });
  byId("mode-admin-btn").addEventListener("click", function () {
    byId("mode-admin-btn").classList.add("active");
    byId("mode-checkin-btn").classList.remove("active");
    byId("checkin-section").hidden = true;
    byId("owner-section").hidden = false;
  });

  // Check-in search & renew skip/cancel
  byId("checkin-search").addEventListener("input", renderCheckinList);
  byId("renew-skip-btn").addEventListener("click", function () {
    if (pendingRenewMemberId !== null) markAttendance(pendingRenewMemberId, "present");
    byId("renew-box").hidden = true;
    pendingRenewMemberId = null;
  });
  byId("renew-cancel-btn").addEventListener("click", function () {
    byId("renew-box").hidden = true;
    pendingRenewMemberId = null;
  });

  // Dashboard login/logout & forms
  byId("login-form").addEventListener("submit", loginAdmin);
  byId("logout-btn").addEventListener("click", logoutAdmin);
  byId("toggle-add-member-btn").addEventListener("click", function () {
    byId("member-form").hidden = !byId("member-form").hidden;
  });
  byId("cancel-member-btn").addEventListener("click", function () { byId("member-form").hidden = true; });
  byId("mem-plan").addEventListener("change", syncNewMemberFee);
  byId("member-form").addEventListener("submit", addMember);
  byId("mem-search").addEventListener("input", renderTable);
  byId("mem-filter").addEventListener("change", renderTable);

  byId("att-date").addEventListener("change", function (e) {
    attendanceDate = e.target.value || getTodayISO();
    renderAttendanceTab();
  });
  byId("att-search").addEventListener("input", renderAttendanceTab);

  byId("pay-type").addEventListener("change", function (e) {
    byId("pay-plan-wrap").hidden = e.target.value === "balance";
  });
  byId("payment-form").addEventListener("submit", recordPayment);
  byId("expense-form").addEventListener("submit", addExpense);

  // Enquiry status updates
  byId("enquiries-tbody").addEventListener("change", function (e) {
    if (!e.target.classList.contains("enq-status-sel")) return;
    const item = appData.enquiries.find(function (x) { return x.id === Number(e.target.dataset.id); });
    if (item) {
      item.status = e.target.value;
      saveData();
    }
  });

  // Exports & Settings
  byId("export-members-btn").addEventListener("click", function () { exportCSV("members"); });
  byId("export-payments-btn").addEventListener("click", function () { exportCSV("payments"); });
  byId("export-expenses-btn").addEventListener("click", function () { exportCSV("expenses"); });
  byId("backup-btn").addEventListener("click", downloadBackup);
  byId("restore-input").addEventListener("change", function (e) { restoreBackup(e.target.files[0]); });

  byId("save-prices-btn").addEventListener("click", function () {
    let valid = true;
    document.querySelectorAll(".price-input").forEach(function (inp) {
      const val = Number(inp.value);
      if (!Number.isFinite(val) || val < 0) valid = false;
      else appData.plans[Number(inp.dataset.index)].price = Math.round(val);
    });
    if (!valid) {
      showToast("Prices must be valid non-negative numbers.");
      return;
    }
    saveData();
    renderPlans();
    showToast("Plan prices updated.");
  });

  byId("save-banner-btn").addEventListener("click", function () {
    appData.banner = byId("banner-input").value.trim();
    saveData();
    renderBanner();
    showToast("Website banner updated.");
  });
}

function initApp() {
  // Set phone/WhatsApp links centrally
  const waHref = makeWhatsAppUrl(CONFIG.phoneDigits, "Hi " + CONFIG.gymName + ", I want to know about membership plans.");
  byId("hero-call-link").href = "tel:+" + CONFIG.phoneDigits;
  byId("contact-call-link").href = "tel:+" + CONFIG.phoneDigits;
  byId("contact-wa-link").href = waHref;

  // Set default dates on inputs
  const today = getTodayISO();
  byId("mem-join-date").value = today;
  byId("att-date").value = today;
  byId("att-date").max = today;
  byId("exp-date").value = today;
  byId("current-year").textContent = new Date().getFullYear();

  // Coach photo fallback without inline HTML onerror
  byId("coach-photo").addEventListener("error", function () {
    byId("coach-photo").remove();
  });

  // Initial UI render
  applyTheme(localStorage.getItem(CONFIG.themeKey) || "light");
  renderBanner();
  renderGallery();
  renderPlans();
  renderWorkout(selectedDay);
  updateGymStatus();
  setInterval(updateGymStatus, 60000);
  renderCheckinList();
  applyLanguage();
  byId("pay-plan-wrap").hidden = byId("pay-type").value === "balance";

  setupEvents();
}

// Start the application once the DOM is ready
document.addEventListener("DOMContentLoaded", initApp);
