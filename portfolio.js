function addText(parent, tagName, text, className) {
  const element = document.createElement(tagName);
  element.textContent = text;
  if (className) element.className = className;
  parent.appendChild(element);
  return element;
}

function safeLink(value) {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const url = new URL(value, document.baseURI);
    if (["https:", "http:", "mailto:", "tel:"].includes(url.protocol)) return url.href;
    if (url.origin === location.origin) return url.href;
  } catch {
    return null;
  }
  return null;
}

function addExternalLink(anchor) {
  if (anchor.protocol === "https:" || anchor.protocol === "http:") {
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
  }
}

function addImage(container, src, alt) {
  if (typeof src !== "string" || !src.trim()) return;
  const image = document.createElement("img");
  image.src = src;
  image.alt = alt;
  image.loading = "lazy";
  image.addEventListener("load", () => {
    const placeholder = container.querySelector(".placeholder-copy");
    if (placeholder) placeholder.hidden = true;
  }, { once: true });
  image.addEventListener("error", () => image.remove(), { once: true });
  container.appendChild(image);
}

function renderProjects(projects) {
  const container = document.getElementById("portfolio-projects");
  if (!container) return;
  container.replaceChildren();

  if (!Array.isArray(projects) || projects.length === 0) {
    addText(container, "p", "Project details will be added soon.", "empty-state");
    return;
  }

  projects.forEach((project, index) => {
    if (!project || typeof project.title !== "string") return;
    const card = document.createElement("article");
    card.className = "flip-project";
    card.id = `project-${index}`;

    const toggle = document.createElement("button");
    toggle.className = "flip-project-toggle";
    toggle.type = "button";
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", `Show details for ${project.title}`);

    const front = document.createElement("span");
    front.className = "flip-project-front";
    const media = document.createElement("span");
    media.className = "image-placeholder project-image";
    addImage(media, project.previewImage, `${project.title} preview`);
    addText(front, "span", project.title, "flip-project-title");
    front.insertBefore(media, front.firstChild);
    addText(front, "span", "Select to view details", "flip-hint");

    const back = document.createElement("span");
    back.className = "flip-project-back";
    addText(back, "span", project.title, "flip-project-title");
    addText(back, "span", typeof project.description === "string" ? project.description : "Project details coming soon.", "flip-project-description");
    if (typeof project.status === "string" && project.status) {
      addText(back, "span", project.status, "content-badge");
    }
    addText(back, "span", "Select to return", "flip-hint");
    toggle.append(front, back);
    toggle.addEventListener("click", () => {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      toggle.setAttribute("aria-label", `${expanded ? "Show details for" : "Show preview for"} ${project.title}`);
      card.classList.toggle("is-flipped", !expanded);
    });
    card.appendChild(toggle);

    const href = safeLink(project.url);
    if (href) {
      const link = addText(card, "a", typeof project.linkLabel === "string" && project.linkLabel ? project.linkLabel : "Open app/site", "project-launch");
      link.href = href;
      link.id = `project-launch-${index}`;
      addExternalLink(link);
    } else {
      addText(back, "span", "Offline prototype · request a demo", "project-unavailable");
      const request = addText(card, "a", "Request a demo", "project-launch");
      request.href = `mailto:collinsicon913@gmail.com?subject=${encodeURIComponent(`Demo request: ${project.title}`)}`;
    }
    container.appendChild(card);
  });
}

function renderServices(services) {
  const container = document.getElementById("commercial-services-list");
  if (!container) return;
  container.replaceChildren();

  if (!Array.isArray(services) || services.length === 0) {
    addText(container, "p", "Service details will be added soon.", "empty-state");
    return;
  }

  services.forEach((service, index) => {
    if (!service || typeof service.serviceName !== "string") return;
    const item = document.createElement("details");
    item.className = "service-list-item";
    item.id = `service-${index}`;
    const summary = addText(item, "summary", service.serviceName, "service-list-title");
    let pointerOver = false;
    let lastPointerType = "";
    const closeOtherItems = () => {
      container.querySelectorAll(".service-list-item[open]").forEach((openItem) => {
        if (openItem !== item) openItem.open = false;
      });
    };
    item.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "touch") {
        closeOtherItems();
        pointerOver = true;
        item.open = true;
      }
    });
    item.addEventListener("pointerleave", (event) => {
      if (event.pointerType !== "touch") {
        pointerOver = false;
        if (!item.contains(document.activeElement)) item.open = false;
      }
    });
    item.addEventListener("focusin", () => {
      if (lastPointerType !== "touch") {
        closeOtherItems();
        item.open = true;
      }
    });
    item.addEventListener("focusout", (event) => {
      if (!item.contains(event.relatedTarget) && !pointerOver) item.open = false;
    });
    summary.addEventListener("pointerdown", (event) => {
      lastPointerType = event.pointerType;
    });
    summary.addEventListener("click", (event) => {
      event.preventDefault();
      item.open = lastPointerType === "touch" ? !item.open : true;
      lastPointerType = "";
    });

    const details = document.createElement("div");
    details.className = "service-expanded";
    const image = document.createElement("div");
    image.className = "image-placeholder service-image";
    addText(image, "span", "Add service image", "placeholder-copy");
    addImage(image, service.image, `${service.serviceName} photo`);
    details.appendChild(image);

    const copy = document.createElement("div");
    addText(copy, "span", typeof service.tier === "string" ? service.tier : "Service", "content-badge");
    addText(copy, "p", typeof service.inclusion === "string" ? service.inclusion : "", "service-description");
    if (typeof service.rate === "string" && service.rate) {
      addText(copy, "p", service.rate, "service-rate");
    }
    const enquiry = addText(copy, "a", "Enquire · choose a contact channel", "text-link");
    enquiry.href = `contact.html?service=${encodeURIComponent(service.serviceName)}#contact-enquiry`;
    details.appendChild(copy);
    item.appendChild(details);
    container.appendChild(item);
  });
}

function renderTechnicalServices(services) {
  const container = document.getElementById("technical-services-grid");
  if (!container) return;
  container.replaceChildren();

  if (!Array.isArray(services) || services.length === 0) {
    addText(container, "p", "Technical service details will be added soon.", "empty-state");
    return;
  }

  for (const service of services) {
    if (!service || typeof service.title !== "string") continue;
    const card = document.createElement("article");
    card.className = "technical-card";
    card.id = `technical-${container.childElementCount}`;
    const media = document.createElement("div");
    media.className = "image-placeholder technical-image";
    addImage(media, service.image, `${service.title} work photo`);
    card.appendChild(media);
    if (typeof service.category === "string") addText(card, "span", service.category, "content-badge");
    addText(card, "h2", service.title);
    addText(card, "p", typeof service.description === "string" ? service.description : "");
    container.appendChild(card);
  }
}

function renderProfileSkills(skills) {
  const container = document.getElementById("profile-skills-grid");
  if (!container) return;
  container.replaceChildren();

  if (!Array.isArray(skills) || skills.length === 0) {
    addText(container, "p", "Professional strengths will be added soon.", "privacy-note");
    return;
  }

  for (const skill of skills) {
    if (!skill || typeof skill.title !== "string") continue;
    const card = document.createElement("article");
    card.className = "skill";
    card.id = `profile-skill-${container.childElementCount}`;
    addText(card, "h3", skill.title);
    addText(card, "p", typeof skill.description === "string" ? skill.description : "");
    container.appendChild(card);
  }
}

function renderCertificates(certificates) {
  const container = document.getElementById("certificate-grid");
  if (!container) return;
  container.replaceChildren();

  if (!Array.isArray(certificates) || certificates.length === 0) {
    addText(container, "p", "Certificate details will be added soon.", "empty-state");
    return;
  }

  for (const certificate of certificates) {
    if (!certificate || typeof certificate.title !== "string") continue;
    const card = document.createElement("article");
    card.className = "certificate-card";
    card.id = `certificate-${container.childElementCount}`;
    const media = document.createElement("div");
    media.className = "certificate-image";
    addImage(media, certificate.image, `${certificate.title} certificate`);
    card.appendChild(media);
    addText(card, "h3", certificate.title);
    if (typeof certificate.issuer === "string") addText(card, "p", certificate.issuer);
    container.appendChild(card);
  }
}

function renderContactLinks(links) {
  const container = document.getElementById("portfolio-contact-links");
  if (!container) return;
  container.replaceChildren();
  if (!Array.isArray(links) || links.length === 0) {
    addText(container, "p", "Contact details will be added soon.", "empty-state");
    return;
  }

  for (const item of links) {
    if (!item || typeof item.label !== "string") continue;
    const href = safeLink(item.url);
    if (!href) continue;
    const link = document.createElement("a");
    link.className = "contact-card";
    link.href = href;
    addExternalLink(link);
    addText(link, "strong", item.label);
    addText(link, "span", typeof item.description === "string" ? item.description : "");
    container.appendChild(link);
  }
}

function setupKolomboAssistant() {
  let candidates = [];
  let profileReady = false;
  const panel = document.getElementById("assistant-panel");
  const transcript = document.getElementById("assistant-transcript");
  const form = document.getElementById("assistant-form");
  const input = document.getElementById("assistant-input");
  const status = document.getElementById("assistant-status");
  const suggestions = document.getElementById("assistant-suggestions");
  const heroCta = document.getElementById("hero-service-cta");
  const launcher = document.getElementById("chatbot-launcher");
  if (!panel || !transcript || !form || !input || !status) {
    return { setProfile() {}, handleLoadError() {} };
  }

  const stopWords = new Set([
    "a", "about", "an", "and", "are", "can", "for", "find", "from", "help",
    "i", "in", "is", "it", "job", "jobs", "me", "my", "of", "on", "or", "please", "some",
    "that", "the", "this", "to", "want", "what", "with", "work", "working", "you", "your"
  ]);
  const synonyms = {
    appliance: ["electrical", "electronics", "repair", "maintenance", "device"],
    calculate: ["calculation", "figures", "excel", "validation", "data"],
    camera: ["cctv", "hikvision", "security", "surveillance"],
    cctv: ["camera", "hikvision", "security", "surveillance"],
    computer: ["laptop", "software", "windows", "device"],
    data: ["science", "analysis", "sql", "database", "excel", "management", "validation"],
    database: ["data", "records", "sql", "management"],
    electrical: ["appliance", "electronics", "maintenance", "repair"],
    electronics: ["electrical", "appliance", "device", "repair", "maintenance"],
    fridge: ["refrigerator", "appliance", "electrical", "electronics", "repair", "maintenance"],
    frontdesk: ["front", "desk", "customer", "operations"],
    "front-desk": ["front", "desk", "customer", "operations"],
    hikvision: ["camera", "cctv", "security", "sales"],
    laptop: ["computer", "ex", "uk", "sales", "support"],
    laptops: ["computer", "ex", "uk", "sales", "support"],
    maintenance: ["repair", "appliance", "electronics", "support"],
    marketing: ["sales", "customer", "operations"],
    microwave: ["appliance", "electrical", "electronics", "repair", "maintenance"],
    network: ["wifi", "wireless", "router", "cisco", "connectivity"],
    printer: ["device", "computer", "electronics", "maintenance", "repair"],
    radio: ["electronics", "appliance", "device", "repair", "maintenance"],
    refrigerator: ["fridge", "appliance", "electrical", "electronics", "repair", "maintenance"],
    repair: ["maintenance", "fault", "electronics", "appliance", "device"],
    sales: ["marketing", "customer", "hikvision", "laptop", "products"],
    sql: ["data", "database", "records", "management"],
    television: ["tv", "electronics", "appliance", "repair", "maintenance"],
    tv: ["television", "electronics", "appliance", "repair", "maintenance"],
    washing: ["machine", "appliance", "electrical", "repair", "maintenance"],
    web: ["website", "software", "application", "development"],
    website: ["web", "software", "application", "development"],
    wifi: ["wireless", "network", "router", "connectivity"],
    "wi-fi": ["wireless", "network", "router", "connectivity"]
  };

  function words(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/\bwi[\s-]?fi\b/g, "wifi")
      .replace(/\bfront[\s-]?desk\b/g, "frontdesk")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .match(/[a-z0-9]+/g) || [];
  }

  function expandWord(word) {
    const expanded = new Set([word]);
    if (word.endsWith("s") && word.length > 4) expanded.add(word.slice(0, -1));
    const related = synonyms[word] || synonyms[[...expanded][1]];
    if (related) {
      for (const alias of related) {
        for (const token of words(alias)) expanded.add(token);
      }
    }
    return expanded;
  }

  function addCandidate(title, description, kind, href, extra = "") {
    if (typeof title !== "string" || !title.trim() || typeof href !== "string") return;
    const safeHref = safeLink(href);
    if (!safeHref) return;
    const text = `${title} ${description || ""} ${extra}`;
    candidates.push({
      title,
      description: description || "",
      kind,
      href: safeHref,
      titleWords: new Set(words(title)),
      searchableWords: new Set(words(text)),
      normalizedTitle: words(title).join(" ")
    });
  }

  function buildCandidates(site) {
    candidates = [];
    if (Array.isArray(site.projects)) {
      site.projects.forEach((project, index) => {
        if (project?.title) {
          addCandidate(project.title, project.description, "PROJECT", `projects.html#project-${index}`, project.status);
        }
      });
    }
    if (Array.isArray(site.commercialServices)) {
      site.commercialServices.forEach((service, index) => {
        if (service?.serviceName) {
          addCandidate(
            service.serviceName,
            service.inclusion,
            "SERVICE",
            `services.html#service-${index}`,
            `${service.tier || ""} ${service.rate || ""}`
          );
        }
      });
    }
    if (Array.isArray(site.technicalServices)) {
      site.technicalServices.forEach((service, index) => {
        if (service?.title) {
          addCandidate(
            service.title,
            service.description,
            "TECHNICAL WORK",
            `technical.html#technical-${index}`,
            service.category
          );
        }
      });
    }
    if (Array.isArray(site.profileSkills)) {
      site.profileSkills.forEach((skill, index) => {
        if (skill?.title) {
          addCandidate(
            skill.title,
            skill.description,
            "PROFILE SKILL",
            `about.html#profile-skill-${index}`,
            Array.isArray(skill.keywords) ? skill.keywords.join(" ") : ""
          );
        }
      });
    }
    if (Array.isArray(site.certificates)) {
      site.certificates.forEach((certificate, index) => {
        if (certificate?.title) {
          addCandidate(
            certificate.title,
            certificate.issuer,
            "CERTIFICATE",
            `about.html#certificate-${index}`
          );
        }
      });
    }
    addCandidate(
      "About & professional experience",
      `${site.intro || ""} ${site.focus || ""} ${site.strengths || ""}`,
      "PROFILE",
      "about.html#about",
      site.goal
    );
  }

  function rankCandidates(query) {
    const queryWords = [...new Set(words(query).filter((word) => !stopWords.has(word)))];
    if (!queryWords.length) return { matches: [], inputMatches: new Set() };

    const ranked = candidates.map((candidate) => {
      let score = 0;
      const inputMatches = new Set();

      for (const queryWord of queryWords) {
        const expanded = expandWord(queryWord);
        for (const token of expanded) {
          if (candidate.searchableWords.has(token)) {
            score += candidate.titleWords.has(token) ? (token === queryWord ? 6 : 3) : (token === queryWord ? 2 : 1);
            inputMatches.add(queryWord);
          }
        }
      }

      const normalizedQuery = words(query).join(" ");
      if (normalizedQuery.length > 3 && candidate.normalizedTitle.includes(normalizedQuery)) score += 8;
      if (score === 0) return null;
      return { candidate, score, inputMatches };
    }).filter(Boolean).sort((first, second) => second.score - first.score);

    const matches = ranked.slice(0, 4);
    const inputMatches = new Set(matches.flatMap((match) => [...match.inputMatches]));
    return { matches, inputMatches };
  }

  function appendHighlightedMessage(text, matchedWords) {
    const message = addText(transcript, "p", "", "assistant-message visitor");
    const displayMatches = new Set(
      [...matchedWords].flatMap((word) => {
        const expanded = [...expandWord(word)];
        if (word === "frontdesk") expanded.push("front", "desk");
        if (word === "wifi") expanded.push("wi", "fi");
        return expanded;
      })
    );
    const matcher = /[a-z0-9]+/gi;
    let start = 0;
    let match;
    while ((match = matcher.exec(text))) {
      message.append(document.createTextNode(text.slice(start, match.index)));
      const token = words(match[0])[0];
      if (token && displayMatches.has(token)) {
        const mark = addText(message, "mark", match[0]);
        mark.setAttribute("aria-label", `Matched keyword: ${match[0]}`);
      } else {
        message.append(document.createTextNode(match[0]));
      }
      start = matcher.lastIndex;
    }
    message.append(document.createTextNode(text.slice(start)));
    transcript.scrollTop = transcript.scrollHeight;
  }

  function addAssistantMessage(text) {
    addText(transcript, "p", text, "assistant-message bot");
    transcript.scrollTop = transcript.scrollHeight;
  }

  function showMatches(query) {
    const { matches, inputMatches } = rankCandidates(query);
    appendHighlightedMessage(query, inputMatches);

    if (!profileReady) {
      addAssistantMessage("The portfolio index is still loading. Please try again in a moment, or use the Contact page.");
      return;
    }

    if (!matches.length) {
      addAssistantMessage("No close match on the first pass. Add a useful detail—such as the device, product, or kind of project—and I’ll narrow the search.");
      addText(transcript, "p", "Try another detail or choose a starting point above.", "assistant-followup");
      return;
    }

    addAssistantMessage(`I highlighted the words I matched and ranked ${matches.length === 1 ? "the closest result" : `the ${matches.length} closest results`} from the portfolio.`);
    const results = document.createElement("div");
    results.className = "assistant-results";
    results.setAttribute("aria-label", "Closest portfolio matches");

    for (const { candidate } of matches) {
      const link = document.createElement("a");
      link.className = "assistant-result";
      link.href = candidate.href;
      const copy = document.createElement("span");
      addText(copy, "strong", candidate.title);
      if (candidate.description) addText(copy, "span", candidate.description);
      addText(link, "span", candidate.kind, "assistant-result-type");
      link.insertBefore(copy, link.firstChild);
      results.appendChild(link);
    }
    transcript.appendChild(results);
    addText(
      transcript,
      "p",
      "Choose the closest match, or add another detail in your next message to narrow the results.",
      "assistant-followup"
    );
    transcript.scrollTop = transcript.scrollHeight;
  }

  function submitQuery(query) {
    const cleanQuery = query.trim().slice(0, 240);
    if (!cleanQuery) return;
    showMatches(cleanQuery);
    input.value = "";
    input.focus();
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitQuery(input.value);
  });

  suggestions?.addEventListener("click", (event) => {
    const button = event.target instanceof Element ? event.target.closest("[data-assistant-query]") : null;
    if (button) submitQuery(button.dataset.assistantQuery || "");
  });

  function openAssistant() {
    if (panel.hidden) {
      window.dispatchEvent(new Event("tankload:open-assistant"));
      return;
    }
    panel.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
    input.focus({ preventScroll: true });
  }
  heroCta?.addEventListener("click", (event) => {
    if (panel.hidden) event.preventDefault();
    openAssistant();
  });
  launcher?.addEventListener("click", () => {
    window.setTimeout(openAssistant, 0);
  });

  return {
    open: openAssistant,
    setProfile(site) {
      buildCandidates(site);
      profileReady = true;
      status.textContent = "Local search is ready. Choose a suggested briefing or enter keywords; nothing is sent or saved.";
    },
    handleLoadError() {
      status.textContent = "The portfolio search index could not be loaded. Browse the portfolio or use the Contact page.";
    }
  };
}

function setupChatbotNudge() {
  const launcher = document.getElementById("chatbot-launcher");
  const nudge = document.getElementById("chatbot-nudge");
  const panel = document.getElementById("assistant-panel");
  if (!launcher || !nudge || !panel) return;

  let lastActivity = Date.now();
  let lastNudgeAt = 0;
  let hideTimer;
  let repeatTimer;

  function showNudge() {
    if (document.visibilityState !== "visible" || panel.contains(document.activeElement)) return;
    nudge.hidden = false;
    lastNudgeAt = Date.now();
    window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => {
      nudge.hidden = true;
      scheduleNudge();
    }, 5000);
  }

  function scheduleNudge() {
    window.clearTimeout(repeatTimer);
    repeatTimer = window.setTimeout(() => {
      if (Date.now() - lastActivity >= 10000) {
        showNudge();
      } else {
        scheduleNudge();
      }
    }, Math.max(0, 10000 - (Date.now() - Math.max(lastActivity, lastNudgeAt))));
  }

  function noteActivity() {
    lastActivity = Date.now();
    nudge.hidden = true;
    window.clearTimeout(hideTimer);
    scheduleNudge();
  }

  for (const eventName of ["pointerdown", "keydown", "scroll", "touchstart"]) {
    document.addEventListener(eventName, noteActivity, { passive: true });
  }

  window.setTimeout(showNudge, 450);
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      lastActivity = Date.now() - 10000;
      showNudge();
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      lastActivity = Date.now() - 10000;
      showNudge();
    }
  });
}

function setupEnquiryForm() {
  const form = document.getElementById("enquiry-form");
  const serviceInput = document.getElementById("enquiry-service");
  const status = document.getElementById("enquiry-status");
  if (!(form instanceof HTMLFormElement) || !(serviceInput instanceof HTMLInputElement) || !status) return;

  const serviceContext = new URLSearchParams(location.search).get("service");
  if (serviceContext) serviceInput.value = serviceContext.slice(0, 160);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const values = new FormData(form);
    const name = String(values.get("name") || "").trim();
    const email = String(values.get("email") || "").trim();
    const service = String(values.get("service") || "").trim();
    const details = String(values.get("details") || "").trim();
    if (!name || !email || !service || !details) return;

    const subject = `Portfolio enquiry: ${service}`;
    const body = [
      `Name: ${name}`,
      `Reply email: ${email}`,
      `Service or project: ${service}`,
      "",
      details
    ].join("\n");
    const draft = document.createElement("a");
    draft.href = `mailto:collinsicon913@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    draft.textContent = "Open email draft";
    status.replaceChildren(
      document.createTextNode("Review the draft in your email app, then send it. This website does not send or store your enquiry. "),
      draft
    );
  });
}

setupEnquiryForm();

function setupSectionCarousel() {
  const carousel = document.getElementById("section-carousel");
  if (!carousel) return;

  const items = [...carousel.querySelectorAll(".orbit-item")];
  const count = items.length;
  if (count < 2) return;

  let activeIndex = 0;
  let rotation = 0;
  let lastWheelAt = 0;

  function updatePositions() {
    const radiusFactor = Number.parseFloat(getComputedStyle(carousel).getPropertyValue("--orbit-radius-factor")) || 0.32;
    const radius = Math.max(50, Math.min(carousel.clientWidth, carousel.clientHeight) * radiusFactor);
    carousel.style.setProperty("--orbit-radius", `${radius}px`);
    items.forEach((item, index) => {
      item.style.setProperty("--orbit-angle", `${-90 - index * 360 / count + rotation * 360 / count}deg`);
      item.style.setProperty("--orbit-radius", `${radius}px`);
      item.classList.toggle("is-active", index === activeIndex);
    });
  }

  function moveBy(amount, moveFocus = false) {
    const direction = Math.sign(amount);
    if (!direction) return;
    const nextIndex = (activeIndex + amount % count + count) % count;
    activeIndex = nextIndex;
    rotation += amount;
    updatePositions();
    if (moveFocus) items[activeIndex].querySelector("a")?.focus({ preventScroll: true });
  }

  carousel.addEventListener("wheel", (event) => {
    const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
    if (!delta) return;
    event.preventDefault();
    const now = performance.now();
    if (now - lastWheelAt < 420) return;
    lastWheelAt = now;
    moveBy(delta > 0 ? 1 : -1);
  }, { passive: false });

  carousel.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      moveBy(1, true);
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      moveBy(-1, true);
    } else if (event.key === "Home") {
      event.preventDefault();
      moveBy((count - activeIndex) % count, true);
    } else if (event.key === "End") {
      event.preventDefault();
      moveBy((count - 1 - activeIndex + count) % count, true);
    }
  });

  items.forEach((item, index) => {
    item.addEventListener("focusin", () => {
      const difference = (index - activeIndex + count) % count;
      if (difference && difference <= count / 2) moveBy(difference);
      else if (difference) moveBy(difference - count);
    });
  });

  if ("ResizeObserver" in window) {
    new ResizeObserver(updatePositions).observe(carousel);
  } else {
    window.addEventListener("resize", updatePositions);
  }
  updatePositions();
}

setupSectionCarousel();

const kolomboAssistant = setupKolomboAssistant();
setupIntroVideoSequence(kolomboAssistant.open);
setupChatbotNudge();

function setupIntroVideoSequence(openAssistant) {
  const video = document.getElementById("intro-video");
  const backgroundVideo = document.getElementById("home-background-video");
  const stage = document.getElementById("tank-intro-stage");
  const panel = document.getElementById("assistant-panel");
  const status = document.getElementById("intro-video-status");
  const pixelWave = document.getElementById("intro-pixel-wave");
  const assistantStatus = document.getElementById("assistant-status");
  if (!(video instanceof HTMLVideoElement) || !stage || !panel || !status || !pixelWave) return;

  const introClip = video.dataset.introClip;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sessionKey = "tankload-intro-complete";
  let isRevealed = false;
  let focusAfterReveal = false;
  let revealTimer;

  function hasCompletedIntro() {
    const navigation = performance.getEntriesByType("navigation")[0];
    const isReload = navigation?.type === "reload";
    try {
      if (isReload) sessionStorage.removeItem(sessionKey);
      return !isReload && sessionStorage.getItem(sessionKey) === "complete";
    } catch (error) {
      console.warn("Could not read the intro state for this tab:", error);
      return false;
    }
  }

  function rememberIntroComplete() {
    try {
      sessionStorage.setItem(sessionKey, "complete");
    } catch (error) {
      console.warn("Could not save the intro state for this tab:", error);
    }
  }

  function buildPixelWave() {
    const columns = 13;
    const center = (columns - 1) / 2;
    const maxDistance = Math.hypot(center, center);
    const fragment = document.createDocumentFragment();

    for (let row = 0; row < columns; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const pixel = document.createElement("span");
        const distance = Math.hypot(column - center, row - center);
        pixel.style.setProperty("--pixel-delay", `${Math.round(distance / maxDistance * 420)}ms`);
        fragment.appendChild(pixel);
      }
    }

    pixelWave.replaceChildren(fragment);
    return 940;
  }

  function finishReveal() {
    if (!stage.classList.contains("intro-revealing")) return;
    stage.classList.remove("intro-revealing");
    stage.classList.add("intro-complete");
    stage.style.height = "";
    pixelWave.hidden = true;
    pixelWave.replaceChildren();
    if (focusAfterReveal) {
      focusAfterReveal = false;
      openAssistant();
    }
  }

  function startBackgroundVideo() {
    if (!(backgroundVideo instanceof HTMLVideoElement) || reducedMotion) return;
    const playback = backgroundVideo.play();
    if (playback) {
      playback.catch((error) => {
        console.warn("The looping background video could not play:", error);
      });
    }
  }

  function revealAssistant(playbackFailed = false, skipAnimation = false, focusInput = false) {
    if (isRevealed) {
      if (focusInput) openAssistant();
      return;
    }
    isRevealed = true;
    focusAfterReveal = focusInput;
    video.pause();
    status.textContent = playbackFailed
      ? "The welcome animation could not play. The assistant is available."
      : "";
    if (playbackFailed && assistantStatus) {
      assistantStatus.textContent = "The welcome animation could not play, but you can still search services, skills, and projects here.";
    }
    panel.hidden = false;
    window.clearTimeout(revealTimer);
    rememberIntroComplete();

    if (skipAnimation || reducedMotion) {
      stage.classList.add("intro-revealed", "intro-complete");
      pixelWave.hidden = true;
      stage.style.height = "";
      if (focusAfterReveal) {
        focusAfterReveal = false;
        openAssistant();
      }
      return;
    }

    const initialHeight = stage.getBoundingClientRect().height;
    const animationDuration = buildPixelWave();
    stage.style.height = `${initialHeight}px`;
    stage.classList.add("intro-revealing", "intro-revealed");
    window.requestAnimationFrame(() => {
      stage.style.height = `${Math.max(initialHeight, panel.scrollHeight + 2)}px`;
      pixelWave.hidden = false;
    });
    revealTimer = window.setTimeout(finishReveal, animationDuration + 100);
  }

  video.addEventListener("ended", () => revealAssistant());
  video.addEventListener("error", () => {
    revealAssistant(true);
  });
  window.addEventListener("tankload:open-assistant", () => revealAssistant(false, false, true));

  startBackgroundVideo();
  if (hasCompletedIntro() || reducedMotion) {
    revealAssistant(false, true);
  } else if (typeof introClip !== "string" || !introClip) {
    revealAssistant(true, true);
  } else {
    video.src = introClip;
    video.load();
    const playback = video.play();
    if (playback) playback.catch((error) => {
      console.warn("The welcome video could not play:", error);
      revealAssistant(true);
    });
  }
}

async function loadPortfolio() {
  try {
    const response = await fetch("content/site.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`Portfolio content returned ${response.status}`);
    const site = await response.json();

    const nameElement = document.getElementById("portfolio-name");
    if (nameElement && typeof site.name === "string") {
      nameElement.textContent = `${nameElement.dataset.namePrefix || ""}${site.name}`;
    }
    for (const brand of document.querySelectorAll(".site-brand, .brand")) {
      if (typeof site.brand === "string" && site.brand) brand.textContent = site.brand;
    }
    const brandHeading = document.getElementById("portfolio-brand-heading");
    if (brandHeading && typeof site.brand === "string") brandHeading.textContent = site.brand;
    for (const [key, id] of [["focus", "portfolio-focus"], ["strengths", "portfolio-strengths"]]) {
      const element = document.getElementById(id);
      if (element && typeof site[key] === "string") element.textContent = site[key];
    }
    const avatar = document.querySelector(".avatar");
    if (avatar && typeof site.profileImage === "string" && site.profileImage) {
      const profileImage = document.createElement("img");
      profileImage.src = site.profileImage;
      profileImage.alt = "Collins Muli Wambua";
      profileImage.fetchPriority = "high";
      profileImage.addEventListener("error", () => {
        profileImage.remove();
        avatar.classList.add("image-unavailable");
      }, { once: true });
      avatar.appendChild(profileImage);
    }
    const footer = document.getElementById("portfolio-footer");
    if (footer && typeof site.footer === "string") footer.textContent = site.footer;
    renderProjects(site.projects);
    renderServices(site.commercialServices);
    renderTechnicalServices(site.technicalServices);
    renderProfileSkills(site.profileSkills);
    renderCertificates(site.certificates);
    renderContactLinks(site.contactLinks);
    kolomboAssistant.setProfile(site);
    const fragmentTarget = location.hash && document.getElementById(location.hash.slice(1));
    if (fragmentTarget) {
      if (fragmentTarget instanceof HTMLDetailsElement) fragmentTarget.open = true;
      window.requestAnimationFrame(() => fragmentTarget.scrollIntoView({ block: "start" }));
    }
    const serviceContext = new URLSearchParams(location.search).get("service");
    const enquiryContext = document.getElementById("contact-enquiry");
    if (serviceContext && enquiryContext) {
      enquiryContext.textContent = `You are enquiring about: ${serviceContext}`;
      enquiryContext.hidden = false;
    }
  } catch (error) {
    console.error("Could not load portfolio content:", error);
    kolomboAssistant.handleLoadError();
    for (const id of ["portfolio-projects", "commercial-services-list", "technical-services-grid", "profile-skills-grid", "certificate-grid", "portfolio-contact-links"]) {
      const container = document.getElementById(id);
      if (container) {
        container.replaceChildren();
        addText(container, "p", "This section could not be loaded. Please try again later.", "empty-state");
      }
    }
  }
}

loadPortfolio();
