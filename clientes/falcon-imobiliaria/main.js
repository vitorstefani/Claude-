(function () {
  const header = document.querySelector("[data-header]");
  if (header) {
    const onScroll = () => header.classList.toggle("is-stuck", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  document.querySelectorAll("[data-year]").forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });

  const badge = document.querySelector("[data-hours]");
  if (badge) {
    const schedule = JSON.parse(badge.getAttribute("data-hours"));
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Sao_Paulo",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date());
    const part = (type) => parts.find((item) => item.type === type)?.value;
    const day = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[part("weekday")];
    const now = Number(part("hour")) * 60 + Number(part("minute"));
    const open = (schedule[String(day)] || []).some(([start, end]) => {
      const [sh, sm] = start.split(":").map(Number);
      const [eh, em] = end.split(":").map(Number);
      return now >= sh * 60 + sm && now < eh * 60 + em;
    });
    badge.hidden = false;
    badge.dataset.state = open ? "open" : "closed";
    badge.textContent = open ? "Aberto agora" : "Fechado agora";
  }

  // Lê os atributos de cada card uma vez só, em vez de a cada filtro
  const cards = Array.from(document.querySelectorAll("[data-listing]"), (el) => ({
    el,
    type: el.getAttribute("data-type"),
    area: el.getAttribute("data-area"),
    price: Number(el.getAttribute("data-price")),
  }));
  const count = document.querySelector("[data-count]");
  const empty = document.querySelector("[data-empty]");
  const typeButtons = Array.from(document.querySelectorAll("[data-type-filter]"));
  const priceSelect = document.querySelector("[data-price-filter]");
  const areaSelect = document.querySelector("[data-area-filter]");
  const PRICE_RANGES = {
    todos: () => true,
    400: (p) => p <= 400000,
    1000: (p) => p > 400000 && p <= 1000000,
    mais: (p) => p > 1000000,
  };
  let type = "todos";

  function applyFilters() {
    if (!cards.length) return;
    const priceOk = PRICE_RANGES[priceSelect ? priceSelect.value : "todos"] || PRICE_RANGES.todos;
    const area = areaSelect ? areaSelect.value : "todos";
    let visible = 0;
    for (const card of cards) {
      const show = (type === "todos" || card.type === type) && (area === "todos" || card.area === area) && priceOk(card.price);
      if (card.el.hidden === show) card.el.hidden = !show; // só mexe no DOM quando muda
      if (show) visible += 1;
    }
    if (count) count.textContent = visible === 1 ? "1 imóvel de referência" : `${visible} imóveis de referência`;
    if (empty) empty.classList.toggle("is-on", visible === 0);
  }

  typeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const next = button.getAttribute("data-type-filter");
      if (next === type) return;
      type = next;
      typeButtons.forEach((item) => item.classList.toggle("is-on", item === button));
      applyFilters();
    });
  });
  priceSelect?.addEventListener("change", applyFilters);
  areaSelect?.addEventListener("change", applyFilters);
  applyFilters();

  const form = document.querySelector("[data-wa-form]");
  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const nome = String(data.get("nome") || "").trim();
      const mensagem = String(data.get("mensagem") || "").trim();
      const phone = form.getAttribute("data-phone");
      const intro = form.getAttribute("data-intro");
      const text = `${intro} Meu nome é ${nome}.${mensagem ? ` ${mensagem}` : ""}`;
      window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    });
  }
})();
