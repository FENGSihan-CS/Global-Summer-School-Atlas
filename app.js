(() => {
  "use strict";

  const schools = [...(window.US_SCHOOLS || []), ...(window.UK_SCHOOLS || []), ...(window.HK_SCHOOLS || [])];
  const schoolById = new Map(schools.map((school) => [school.id, school]));
  const programs = [
    ...(window.US_PROGRAMS || []), ...(window.UK_PROGRAMS || []), ...(window.HK_COLUMBIA_PROGRAMS || []),
  ].filter((program) => schoolById.has(program.schoolId));
  const programById = new Map(programs.map((program) => [program.id, program]));
  const savedKey = "summer-program-finder-2027";
  const pageSize = 9;
  const filters = [
    "subject-filter", "grade-filter", "format-filter", "international-filter",
    "status-filter", "budget-filter",
  ];
  const views = new Set(["programs", "schools", "saved", "guide"]);
  const featured = [
    "columbia-residential", "stanford-summer-institutes", "hkust-ai",
    "yale-yygs", "harvard-precollege", "hku-measurements", "summer-at-brown",
  ];
  const dateFormat = new Intl.DateTimeFormat("en-US", {
    month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
  });
  const timeFormat = new Intl.DateTimeFormat("en-US", {
    hour: "numeric", minute: "2-digit", timeZone: "UTC",
  });
  const londonTimeZone = "Europe/London";
  const londonShortZone = new Intl.DateTimeFormat("en-GB", {
    timeZone: londonTimeZone, timeZoneName: "short",
  });
  const dateTimeFormatters = new Map();
  const regionLabels = { US: "United States", UK: "United Kingdom", HK: "Hong Kong" };
  const regionOrder = Object.keys(regionLabels);
  const internationalLabels = {
    Eligible: "International students eligible",
    Limited: "Limited international eligibility",
    "Not eligible": "International students ineligible",
    Unconfirmed: "International eligibility unconfirmed",
  };
  const statusLabels = {
    Open: "Open", Upcoming: "Upcoming", "Awaiting update": "Awaiting update", Closed: "Closed",
  };
  const statusClasses = { Open: "open", Upcoming: "upcoming", "Awaiting update": "awaiting", Closed: "closed" };
  const state = { view: "programs", region: "all", schoolRegion: "all", schoolId: "", limit: pageSize };
  const get = (id) => document.getElementById(id);
  const dialog = get("program-dialog");
  const dialogContent = get("dialog-content");
  let saved = readSaved();
  let dialogTrigger = null;

  function readSaved() {
    try {
      const items = JSON.parse(localStorage.getItem(savedKey) || "[]");
      return new Set(Array.isArray(items) ? items.filter((id) => programById.has(id)) : []);
    } catch {
      return new Set();
    }
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[character]);
  }

  function officialLink(url, label, className = "") {
    if (!/^https:\/\//i.test(url || "")) return "";
    return `<a class="${className}" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${label} <span aria-hidden="true">↗</span></a>`;
  }

  function setText(id, value) {
    const element = get(id);
    if (element) element.textContent = value;
  }

  async function countPageView() {
    const counter = get("page-view-counter");
    counter.hidden = false;
    setText("page-view-total", "…");
    try {
      const response = await fetch("https://abacus.jasoncameron.dev/hit/fengsihan-cs.github.io/global-summer-school-atlas", {
        cache: "no-store",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        keepalive: true,
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) throw new Error("Page view counter request failed");
      const { value } = await response.json();
      if (!Number.isSafeInteger(value) || value < 1) throw new Error("Invalid page view total");
      setText("page-view-total", value.toLocaleString("en-US"));
    } catch {
      setText("page-view-total", "Unavailable");
    }
  }

  function optionValue(id) {
    const value = get(id)?.value || "";
    return value === "all" ? "" : value;
  }

  function fillOptions(id, first, entries) {
    const select = get(id);
    if (!select) return;
    const firstOption = new Option(first, "");
    select.replaceChildren(firstOption, ...entries.map(([value, label]) => new Option(label, value)));
  }

  function renderOptions() {
    const subjects = [...new Set(programs.flatMap((program) => program.subjects || []))]
      .sort((first, second) => first.localeCompare(second));
    fillOptions("subject-filter", "All subjects", subjects.map((subject) => [subject, subject]));
    fillOptions("grade-filter", "All grades", [8, 9, 10, 11, 12].map((grade) => [
      String(grade), `Grade ${grade}`,
    ]));
    fillOptions("format-filter", "All formats", ["Residential", "Commuter", "Online"].map((format) => [
      format, format,
    ]));
    fillOptions("international-filter", "All eligibility statuses", [
      ["Eligible", "International students eligible"], ["Limited", "Limited eligibility"],
      ["Not eligible", "International students not eligible"], ["Unconfirmed", "Not yet confirmed"],
    ]);
    fillOptions("status-filter", "All statuses", Object.entries(statusLabels));
    fillOptions("budget-filter", "Any fee", [
      ["USD:2500", "Up to USD 2,500"], ["USD:5000", "Up to USD 5,000"],
      ["USD:10000", "Up to USD 10,000"], ["GBP:1000", "Up to GBP 1,000"],
      ["GBP:3000", "Up to GBP 3,000"], ["GBP:8000", "Up to GBP 8,000"],
      ["GBP:15000", "Up to GBP 15,000"], ["HKD:5000", "Up to HKD 5,000"],
      ["HKD:10000", "Up to HKD 10,000"], ["HKD:20000", "Up to HKD 20,000"],
    ]);
  }

  function regionalTimeZone(school) {
    if (school.region === "UK") return londonTimeZone;
    if (school.region === "HK") return "Asia/Hong_Kong";

    const location = school.location || "";
    if (/\b(?:CA|WA|California|Washington State)\b/i.test(location)) return "America/Los_Angeles";
    if (/\b(?:CO|UT|Colorado|Utah)\b/i.test(location)) return "America/Denver";
    if (/\b(?:IL|MO|TN|TX|WI|Illinois|Missouri|Tennessee|Texas|Wisconsin)\b/i.test(location)) {
      return "America/Chicago";
    }
    return "America/New_York";
  }

  function isoDate(date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date || "")) return null;
    const parsed = new Date(`${date}T12:00:00Z`);
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date ? parsed : null;
  }

  function publishedTime(time) {
    return /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time || "") ? time : "";
  }

  function zonedFormatter(zone) {
    if (!dateTimeFormatters.has(zone)) {
      try {
        dateTimeFormatters.set(zone, new Intl.DateTimeFormat("en-CA", {
          timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit",
          minute: "2-digit", second: "2-digit", hourCycle: "h23",
        }));
      } catch {
        dateTimeFormatters.set(zone, null);
      }
    }
    return dateTimeFormatters.get(zone);
  }

  function zonedParts(date, zone) {
    const parts = zonedFormatter(zone).formatToParts(date);
    return Object.fromEntries(parts.map((part) => [part.type, part.value]));
  }

  function deadlinePassed(deadline, school, now) {
    if (!isoDate(deadline.date)) return false;
    const officialZone = deadline.zone && zonedFormatter(deadline.zone) ? deadline.zone : "";
    const parts = zonedParts(now, officialZone || regionalTimeZone(school));
    const today = `${parts.year}-${parts.month}-${parts.day}`;
    if (today !== deadline.date) return today > deadline.date;
    const time = publishedTime(deadline.time);
    return Boolean(time && officialZone && `${parts.hour}:${parts.minute}` > time);
  }

  function isOpeningLabel(label) {
    return /^(?:applications?\s+)?open(?:s|ing)?\b(?!\s+(?:until|through))/i.test(label);
  }

  function applicationOpening(program) {
    const entry = (program.deadlines || [])
      .find(({ date, label }) => isoDate(date) && isOpeningLabel(label));
    const date = program.opens || program.openDate;
    return entry || (isoDate(date) ? { date } : null);
  }

  function applicationDeadlines(program) {
    const deadlines = (program.deadlines || []).filter(({ label, date }) =>
      isoDate(date) && !isOpeningLabel(label) && !/decision release|deposit|payment/i.test(label));
    const applicationDates = deadlines.filter(({ label }) =>
      /regular application/i.test(label) || !/scholarship|financial aid|bursary|merit|supporting|materials/i.test(label));
    const general = applicationDates.filter(({ label }) => !/early|priority/i.test(label));
    return general.length ? general : applicationDates;
  }

  function programStatus(program, now) {
    if (!["Open", "Upcoming"].includes(program.status)) return program.status;

    const school = schoolById.get(program.schoolId);
    const deadlines = applicationDeadlines(program);
    const definitiveDeadlines = deadlines.filter(({ label }) => !/early|priority/i.test(label));
    if (definitiveDeadlines.length && definitiveDeadlines.every((entry) => deadlinePassed(entry, school, now))) {
      return "Closed";
    }

    const sessions = (program.sessions || [])
      .map((session) => isoDate(session.end) ? session.end : session.start)
      .filter(isoDate);
    if (sessions.length && sessions.every((session) =>
      deadlinePassed({ date: session }, school, now))) {
      return "Closed";
    }

    const opening = applicationOpening(program);
    if (program.status === "Upcoming" && opening && program.applyUrl) {
      const zone = opening.zone && zonedFormatter(opening.zone) ? opening.zone : "";
      if (zone && publishedTime(opening.time)) {
        if (now.getTime() >= timeStamp(opening)) return "Open";
      } else {
        const parts = zonedParts(now, zone || regionalTimeZone(school));
        if (`${parts.year}-${parts.month}-${parts.day}` >= opening.date) return "Open";
      }
    }
    return program.status;
  }

  function timeStamp(deadline) {
    const day = isoDate(deadline?.date);
    if (!day) return Infinity;
    const time = publishedTime(deadline.time);
    if (!time || !deadline.zone || !zonedFormatter(deadline.zone)) return day.getTime();
    const base = Date.parse(`${deadline.date}T${time}:00Z`);

    let estimate = base;
    for (let iteration = 0; iteration < 2; iteration += 1) {
      const local = zonedParts(new Date(estimate), deadline.zone);
      const localAsUtc = Date.parse(`${local.year}-${local.month}-${local.day}T${local.hour}:${local.minute}:00Z`);
      estimate += base - localAsUtc;
    }
    return estimate;
  }

  function primaryDeadline(program, now) {
    const school = schoolById.get(program.schoolId);
    const dates = applicationDeadlines(program).sort((first, second) => timeStamp(first) - timeStamp(second));
    return dates.find((deadline) => !deadlinePassed(deadline, school, now)) || dates[0];
  }

  function formatDate(date) {
    const day = isoDate(date);
    return day ? dateFormat.format(day) : "";
  }

  function formatDeadline(deadline) {
    const date = formatDate(deadline.date);
    if (!date) return "To be announced";
    const time = publishedTime(deadline.time);
    const zones = {
      "America/New_York": "ET", "America/Chicago": "CT", "America/Denver": "MT",
      "America/Los_Angeles": "PT", "Asia/Hong_Kong": "HKT",
    };
    let zone = deadline.zone && zonedFormatter(deadline.zone) ? (zones[deadline.zone] || deadline.zone) : "";
    if (zone === londonTimeZone) {
      const zonePart = time && londonShortZone.formatToParts(new Date(timeStamp(deadline)))
        .find((part) => part.type === "timeZoneName");
      zone = zonePart?.value === "GMT+1" ? "BST" : (zonePart?.value || "");
    }
    if (!time) return [date, zone].filter(Boolean).join(" · ");
    const clock = deadline.zone === londonTimeZone
      ? time
      : timeFormat.format(new Date(`2000-01-01T${time}:00Z`));
    return `${date} · ${[clock, zone].filter(Boolean).join(" ")}`;
  }

  function programCost(program) {
    if (!program.cost) return "Not published";
    if (program.cost.amount === 0) return "Free";
    return `${program.cost.currency} ${Number(program.cost.amount).toLocaleString("en-US")}`;
  }

  function programAges(program) {
    const { ageMin, ageMax } = program;
    if (Number.isFinite(ageMin) && Number.isFinite(ageMax)) {
      return ageMin === ageMax ? `Age ${ageMin}` : `Ages ${ageMin}–${ageMax}`;
    }
    if (Number.isFinite(ageMin)) return `Age ${ageMin}+`;
    if (Number.isFinite(ageMax)) return `Age ${ageMax} or under`;
    return "";
  }

  function schoolInitials(school) {
    const short = school.shortName || "";
    if (/^[A-Z]{2,5}$/.test(short)) return short;
    const words = school.name.split(/[\s–—-]+/).filter((word) =>
      !/^(?:University|of|at|the|in|and|College)$/i.test(word));
    if (words.length > 1) return words.slice(0, 2).map((word) => word[0]).join("").toUpperCase();
    return (words[0] || school.name).slice(0, 2).toUpperCase();
  }

  function schoolMark(school) {
    const tone = [
      "columbia", "yale", "stanford", "harvard", "upenn", "duke", "cornell",
      "mit", "northwestern", "hku", "hkust", "cuhk", "brown", "cmu",
      "oxford", "cambridge", "imperial", "lse",
    ].includes(school.id) ? school.id : school.region.toLowerCase();
    return `<span class="school-mark school-mark--${tone}" aria-hidden="true">${escapeHtml(schoolInitials(school))}</span>`;
  }

  function statusBadge(status) {
    return `<span class="status-pill ${statusClasses[status] || "awaiting"}">${escapeHtml(statusLabels[status] || status)}</span>`;
  }

  function bookmarkButton(program, inDialog = false) {
    const selected = saved.has(program.id);
    const label = selected ? "Remove from saved programs" : "Save program";
    return `<button type="button" class="bookmark-button${selected ? " is-saved" : ""}${inDialog ? " dialog-save" : ""}" data-save="${escapeHtml(program.id)}" aria-pressed="${selected}" title="${label}" aria-label="${label}: ${escapeHtml(program.name)}">
      <span class="bookmark-icon" aria-hidden="true"></span>${inDialog ? ` <span data-bookmark-text>${selected ? "Saved" : "Save program"}</span>` : ""}
    </button>`;
  }

  function card(program, now) {
    const school = schoolById.get(program.schoolId);
    const status = programStatus(program, now);
    const deadline = primaryDeadline(program, now);
    const grades = program.gradeMin && program.gradeMax
      ? (program.gradeMin === program.gradeMax ? `Grade ${program.gradeMin}` : `Grades ${program.gradeMin}–${program.gradeMax}`)
      : "";
    const meta = [(program.formats || []).join(" / "), grades, programAges(program)].filter(Boolean).join(" · ");
    const tags = (program.subjects || []).slice(0, 2);
    const title = escapeHtml(program.name);
    const opening = status === "Upcoming" && (!deadline || deadlinePassed(deadline, school, now))
      ? applicationOpening(program) : null;
    let deadlineLabel = "Application deadline";
    if (opening) deadlineLabel = "Applications open";
    else if (deadline?.audience) deadlineLabel = `${deadline.audience} deadline`;
    else if (!deadline && program.deadlineNote) deadlineLabel = "Application timing";
    const publishedDate = formatDate(opening?.date || deadline?.date);
    return `<article class="program-card">
      <div class="card-top">
        ${schoolMark(school)}
        <div class="card-top-actions">${statusBadge(status)}${bookmarkButton(program)}</div>
      </div>
      <div class="card-overline"><span class="card-school">${escapeHtml(school.shortName || school.name)}</span><span class="card-region">${escapeHtml(school.region)}</span></div>
      <h3 class="card-title">${title}</h3>
      <p class="card-meta">${escapeHtml(meta || regionLabels[school.region])}</p>
      <div class="card-tags">${tags.map((tag) => `<span class="card-tag">${escapeHtml(tag)}</span>`).join("")}</div>
      <div class="card-facts">
        <div class="card-fact"><span class="fact-label">${escapeHtml(deadlineLabel)}</span><span class="fact-value">${escapeHtml(publishedDate || program.deadlineNote || "To be announced")}</span></div>
        <div class="card-fact"><span class="fact-label">Published cost</span><span class="fact-value">${escapeHtml(programCost(program))}</span></div>
      </div>
      <div class="card-bottom">
        <button type="button" class="card-link" data-program="${escapeHtml(program.id)}" aria-label="View details for ${title}">View details <span aria-hidden="true">↗</span></button>
        <span class="card-eligibility">${escapeHtml(internationalLabels[program.international])}</span>
      </div>
    </article>`;
  }

  function filterPrograms(now) {
    const terms = get("program-search")?.value.trim().toLowerCase().split(/\s+/).filter(Boolean) || [];
    const subject = optionValue("subject-filter");
    const grade = Number(optionValue("grade-filter"));
    const format = optionValue("format-filter");
    const international = optionValue("international-filter");
    const status = optionValue("status-filter");
    const [currency, amount] = optionValue("budget-filter").split(":");

    return programs.filter((program) => {
      const school = schoolById.get(program.schoolId);
      if (state.schoolId && program.schoolId !== state.schoolId) return false;
      if (state.region !== "all" && school.region !== state.region) return false;
      if (subject && !program.subjects?.includes(subject)) return false;
      if (grade && (!program.gradeMin || !program.gradeMax || grade < program.gradeMin || grade > program.gradeMax)) return false;
      if (format && !program.formats?.includes(format)) return false;
      if (international && program.international !== international) return false;
      if (status && programStatus(program, now) !== status) return false;
      if (currency && (!program.cost || program.cost.currency !== currency || program.cost.amount > Number(amount))) return false;

      const searchable = [
        program.name, school.name, school.shortName, school.location, regionLabels[school.region],
        ...(program.subjects || []), ...(program.formats || []), program.summary,
      ].filter(Boolean).join(" ").toLowerCase();
      return terms.every((term) => searchable.includes(term));
    });
  }

  function sortPrograms(items, now) {
    const sort = optionValue("sort-by");
    const statusOrder = { Open: 0, Upcoming: 1, "Awaiting update": 2, Closed: 3 };
    const deadlines = new Map(items.map((item) => [
      item.id,
      programStatus(item, now) === "Closed" ? Infinity : timeStamp(primaryDeadline(item, now)),
    ]));
    const byDeadline = (first, second) => (deadlines.get(first.id) - deadlines.get(second.id)) || 0;
    const byRank = (first, second) => {
      const firstSchool = schoolById.get(first.schoolId);
      const secondSchool = schoolById.get(second.schoolId);
      if (firstSchool.region !== secondSchool.region) {
        return regionOrder.indexOf(firstSchool.region) - regionOrder.indexOf(secondSchool.region);
      }
      if (firstSchool.region === "UK") return firstSchool.name.localeCompare(secondSchool.name);
      return firstSchool.rank - secondSchool.rank;
    };
    const byName = (first, second) => first.name.localeCompare(second.name);
    return items.sort((first, second) => {
      if (sort === "deadline") return byDeadline(first, second) || byName(first, second);
      if (sort === "rank") return byRank(first, second) || byName(first, second);
      if (sort === "name") return byName(first, second);
      if (sort === "cost") {
        if (first.cost && second.cost && first.cost.currency !== second.cost.currency) {
          return first.cost.currency.localeCompare(second.cost.currency);
        }
        return ((first.cost?.amount ?? Infinity) - (second.cost?.amount ?? Infinity)) || byName(first, second);
      }

      const firstStatus = programStatus(first, now);
      const secondStatus = programStatus(second, now);
      const firstFeatured = featured.indexOf(first.id);
      const secondFeatured = featured.indexOf(second.id);
      return (statusOrder[firstStatus] - statusOrder[secondStatus])
        || (firstFeatured === -1 ? Infinity : firstFeatured) - (secondFeatured === -1 ? Infinity : secondFeatured)
        || byDeadline(first, second) || byName(first, second);
    });
  }

  function blankState(title, copy, action = "") {
    return `<div class="empty-state"><h3>${title}</h3><p>${copy}</p>${action}</div>`;
  }

  function renderPrograms() {
    const grid = get("program-grid");
    if (!grid) return;
    const now = new Date();
    const results = sortPrograms(filterPrograms(now), now);
    const selectedSchool = schoolById.get(state.schoolId);
    const visible = results.slice(0, state.limit);
    setText("result-title", selectedSchool ? `${selectedSchool.shortName || selectedSchool.name} programs` : "Explore programs");
    setText("result-count", `${results.length} ${results.length === 1 ? "program" : "programs"}`);
    const chip = get("school-chip");
    if (chip) {
      chip.hidden = !selectedSchool;
      chip.dataset.clearSchool = "";
      chip.innerHTML = selectedSchool ? `${escapeHtml(selectedSchool.shortName || selectedSchool.name)} <span aria-hidden="true">×</span><span class="sr-only"> (remove school filter)</span>` : "";
    }
    grid.innerHTML = visible.length ? visible.map((program) => card(program, now)).join("") : blankState(
      "No matching programs",
      selectedSchool && !programs.some((program) => program.schoolId === selectedSchool.id)
        ? "We haven’t verified a 2027 listing for this school yet. You can check its official website from the Schools page."
        : "Try a different search or remove a filter to see more programs.",
      '<button type="button" class="card-link" data-reset-filters>Clear filters <span aria-hidden="true">↗</span></button>',
    );
    const loadMore = get("load-more");
    if (loadMore) loadMore.hidden = visible.length >= results.length;
    for (const button of document.querySelectorAll("#region-filters [data-region]")) {
      const active = button.dataset.region === state.region;
      button.setAttribute("aria-pressed", String(active));
      button.classList.toggle("is-active", active);
    }
  }

  function renderSchools() {
    const grid = get("school-grid");
    if (!grid) return;
    const query = get("school-search")?.value.trim().toLowerCase() || "";
    const results = schools.filter((school) =>
      (state.schoolRegion === "all" || school.region === state.schoolRegion)
      && [school.name, school.shortName, school.location, regionLabels[school.region]]
        .some((value) => (value || "").toLowerCase().includes(query)));
    setText("school-result-count", `${results.length} ${results.length === 1 ? "school" : "schools"}`);
    for (const button of document.querySelectorAll("#school-region-tabs [data-school-region]")) {
      const active = button.dataset.schoolRegion === state.schoolRegion;
      button.setAttribute("aria-pressed", String(active));
      button.classList.toggle("is-active", active);
    }
    grid.innerHTML = results.map((school) => {
      const count = programs.filter((program) => program.schoolId === school.id).length;
      const ranking = school.region === "UK"
        ? "UK G5"
        : `#${school.rank} in ${school.region === "HK" ? "Hong Kong" : "the U.S."}`;
      const subtitle = count ? `${count} verified ${count === 1 ? "listing" : "listings"}` : "No verified listings yet";
      return `<article class="school-card">
        <div class="card-top">${schoolMark(school)}<span class="card-tag">${ranking}</span></div>
        <h3 class="card-title">${escapeHtml(school.name)}</h3>
        <p class="card-meta">${escapeHtml(school.location || regionLabels[school.region])}</p>
        <p class="school-coverage">${subtitle}${school.worldRank ? ` · QS World #${school.worldRank}` : ""}</p>
        ${school.note ? `<p class="school-note">${escapeHtml(school.note)}</p>` : ""}
        <div class="card-bottom">
          ${count ? `<a class="card-link" href="#programs?school=${encodeURIComponent(school.id)}" data-school-link>View programs <span aria-hidden="true">↗</span></a>` : ""}
          ${officialLink(school.url, "Official site", count ? "school-source" : "card-link")}
        </div>
      </article>`;
    }).join("") || blankState("No matching schools", "Try a different university name or region.");
  }

  function renderSaved() {
    const grid = get("saved-grid");
    if (grid) {
      const now = new Date();
      const items = [...saved].map((id) => programById.get(id));
      grid.innerHTML = items.map((program) => card(program, now)).join("") || blankState(
        "Your shortlist is empty",
        "Use the bookmark button on a program to save it on this device.",
        '<a href="#programs" class="card-link">Browse programs <span aria-hidden="true">↗</span></a>',
      );
    }
    setText("saved-count", saved.size);
  }

  function updateBookmarks(program) {
    const selected = saved.has(program.id);
    for (const button of document.querySelectorAll("[data-save]")) {
      if (button.dataset.save !== program.id) continue;
      button.classList.toggle("is-saved", selected);
      button.setAttribute("aria-pressed", String(selected));
      const action = selected ? "Remove from saved programs" : "Save program";
      button.setAttribute("aria-label", `${action}: ${program.name}`);
      button.setAttribute("title", action);
      const label = button.querySelector("[data-bookmark-text]");
      if (label) label.textContent = selected ? "Saved" : "Save program";
    }
  }

  function toggleSaved(program, button) {
    if (saved.has(program.id)) {
      saved.delete(program.id);
    } else {
      saved.add(program.id);
    }
    try {
      localStorage.setItem(savedKey, JSON.stringify([...saved]));
    } catch {
      // The shortlist remains available for this page session when storage is restricted.
    }
    updateBookmarks(program);
    const restoreSavedFocus = document.activeElement === button && state.view === "saved" && !dialog?.open;
    renderSaved();
    if (restoreSavedFocus) focusSavedView();
    setText("site-notice", saved.has(program.id) ? "Program saved" : "Program removed from saved list");
  }

  function detailList(items, renderer, emptyText) {
    return items.length ? `<ul class="dialog-list">${items.map(renderer).join("")}</ul>` : `<p>${emptyText}</p>`;
  }

  function openProgram(program, trigger) {
    if (!dialog || !dialogContent) return;
    const school = schoolById.get(program.schoolId);
    const status = programStatus(program, new Date());
    const apply = status === "Open" && officialLink(program.applyUrl, "Apply on official site", "dialog-apply");
    const source = officialLink(program.sourceUrl, "View official program information", apply ? "dialog-source" : "dialog-apply");
    const notice = officialLink(program.noticeUrl, "Get official updates", "dialog-source");
    const international = internationalLabels[program.international];
    const deadlineEntries = program.deadlines || [];
    const deadlines = detailList(deadlineEntries, (entry) => `<li>
        <strong>${escapeHtml(entry.label)}${entry.audience ? ` · ${escapeHtml(entry.audience)}` : ""}</strong>
        <span>${escapeHtml(formatDeadline(entry))}</span>
      </li>`, escapeHtml(program.deadlineNote || "Application dates have yet to be published."));
    const deadlineNote = deadlineEntries.length && program.deadlineNote
      ? `<p>${escapeHtml(program.deadlineNote)}</p>` : "";
    const sessions = detailList(program.sessions || [], (session) => `<li>
        <strong>${escapeHtml(session.label)}</strong>
        <span>${escapeHtml([formatDate(session.start), formatDate(session.end)].filter(Boolean).join(" – ") || "To be announced")}</span>
      </li>`, "Session dates have yet to be published.");
    const verified = formatDate(program.verified);
    dialogContent.innerHTML = `<div class="dialog-heading">
        <div class="dialog-kicker">${schoolMark(school)}<span>${escapeHtml(school.name)}</span> ${statusBadge(status)}</div>
        <h2 id="dialog-title">${escapeHtml(program.name)}</h2>
        <p>${escapeHtml(program.summary)}</p>
      </div>
      <div class="dialog-actions">${apply || ""}${notice}${source}${bookmarkButton(program, true)}</div>
      <div class="dialog-details">
        <section class="dialog-section"><h3>Eligibility</h3><p><strong>${escapeHtml(international)}</strong></p><p>${escapeHtml(program.eligibility)}</p></section>
        <section class="dialog-section"><h3>Application dates</h3>${deadlines}${deadlineNote}</section>
        <section class="dialog-section"><h3>Program dates</h3>${sessions}</section>
        <section class="dialog-section"><h3>Format and cost</h3><p>${escapeHtml((program.formats || []).join(" / ") || "Format to be announced")}</p><p><strong>${escapeHtml(programCost(program))}</strong>${program.cost?.note ? ` · ${escapeHtml(program.cost.note)}` : ""}</p></section>
      </div>
      ${verified ? `<p class="dialog-verified">Last verified ${escapeHtml(verified)}</p>` : ""}`;
    dialog.setAttribute("aria-labelledby", "dialog-title");
    dialogTrigger = trigger;
    if (!dialog.open) dialog.showModal();
    get("dialog-close")?.focus();
  }

  function clearFilters() {
    resetFilterControls();
    state.limit = pageSize;
    if (state.schoolId) {
      state.schoolId = "";
      if (location.hash !== "#programs") location.hash = "#programs";
    }
    renderPrograms();
  }

  function readRoute(scroll) {
    const [name, query = ""] = location.hash.slice(1).split("?");
    if (scroll && name && !views.has(name)) return;
    const next = views.has(name) ? name : "programs";
    const requestedSchool = new URLSearchParams(query).get("school");
    const school = next === "programs" ? schoolById.get(requestedSchool) : undefined;
    const previous = state.view;
    if (school && state.schoolId !== school.id) resetFilterControls();
    state.schoolId = school?.id || "";
    state.view = next;
    state.limit = pageSize;
    for (const container of document.querySelectorAll("[data-view]")) {
      container.hidden = container.dataset.view !== next;
    }
    for (const link of document.querySelectorAll("[data-route]")) {
      const active = link.dataset.route === next;
      if (active) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
      link.classList.toggle("is-active", active);
    }
    if (next === "programs") renderPrograms();
    if (next === "schools") renderSchools();
    if (next === "saved") renderSaved();
    if (school) {
      get("results")?.scrollIntoView({ block: "start" });
    } else if (scroll && previous !== next) {
      window.scrollTo(0, 0);
    }
  }

  function resetFilterControls() {
    for (const id of ["program-search", ...filters]) {
      const control = get(id);
      if (control) control.value = "";
    }
    state.region = "all";
  }

  function focusSavedView() {
    const next = get("saved-grid")?.querySelector("[data-save], a");
    next?.focus();
  }

  document.addEventListener("click", (event) => {
    const programButton = event.target.closest("[data-program]");
    if (programButton) openProgram(programById.get(programButton.dataset.program), programButton);

    const bookmark = event.target.closest("[data-save]");
    if (bookmark) toggleSaved(programById.get(bookmark.dataset.save), bookmark);

    const region = event.target.closest("#region-filters [data-region]");
    if (region) {
      state.region = region.dataset.region;
      if (state.schoolId && state.region !== "all" && schoolById.get(state.schoolId).region !== state.region) {
        state.schoolId = "";
        location.hash = "#programs";
      }
      state.limit = pageSize;
      renderPrograms();
    }

    const schoolRegion = event.target.closest("#school-region-tabs [data-school-region]");
    if (schoolRegion) {
      state.schoolRegion = schoolRegion.dataset.schoolRegion;
      renderSchools();
    }

    if (event.target.closest("[data-reset-filters]")) clearFilters();
    if (event.target.closest("[data-clear-school]")) location.hash = "#programs";
  });

  for (const id of [...filters, "sort-by"]) {
    get(id)?.addEventListener("change", () => {
      state.limit = pageSize;
      renderPrograms();
    });
  }
  get("program-search")?.addEventListener("input", () => {
    state.limit = pageSize;
    renderPrograms();
  });
  get("search-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    state.limit = pageSize;
    renderPrograms();
    get("results")?.scrollIntoView({ block: "start" });
  });
  get("load-more")?.addEventListener("click", () => {
    state.limit += pageSize;
    renderPrograms();
  });
  get("clear-filters")?.addEventListener("click", (event) => {
    event.preventDefault();
    clearFilters();
  });
  get("school-search")?.addEventListener("input", renderSchools);
  get("sidebar-toggle")?.addEventListener("click", () => {
    const panel = get("filters-panel");
    if (!panel) return;
    const expanded = panel.classList.toggle("filters-open");
    get("sidebar-toggle").setAttribute("aria-expanded", String(expanded));
  });
  get("dialog-close")?.addEventListener("click", () => dialog?.close());
  dialog?.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog?.addEventListener("close", () => {
    if (dialogTrigger?.isConnected) {
      dialogTrigger.focus();
    } else if (state.view === "saved") {
      focusSavedView();
    }
    dialogTrigger = null;
  });
  window.addEventListener("hashchange", () => readRoute(true));

  renderOptions();
  setText("stat-schools", schools.length);
  setText("stat-programs", programs.length);
  setText("stat-open", programs.filter((program) => programStatus(program, new Date()) === "Open").length);
  renderSaved();
  readRoute(false);

  if (location.origin === "https://fengsihan-cs.github.io" && location.pathname.startsWith("/Global-Summer-School-Atlas/")) {
    window.addEventListener("pageshow", countPageView);
  }
})();
