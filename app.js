/* ============================================
   NUESTRA ALINEACIÓN — Lógica Principal
   Mapa estelar pantalla completa + Transiciones animadas
   ============================================ */

(function () {
  "use strict";

  // ── Estado ──
  const state = {
    savedDates: [],
    currentDate: null,
    currentTitle: "",
    isIntroVisible: true,
    isMusicPlaying: false,
    mouseX: 0,
    mouseY: 0,
    latitude: 4.711,
    longitude: -74.072,
    svgW: window.innerWidth,
    svgH: window.innerHeight,
    isFirstRender: true,
    currentScale: null,
  };

  // ── DOM ──
  const dom = {
    loadingScreen: document.getElementById("loading-screen"),
    introOverlay: document.getElementById("intro-overlay"),
    mainApp: document.getElementById("main-app"),
    btnComenzar: document.getElementById("btn-comenzar"),
    dateInput: document.getElementById("date-input"),
    titleInput: document.getElementById("title-input"),
    locationSelect: document.getElementById("location-select"),
    btnSetDate: document.getElementById("btn-set-date"),
    btnExport: document.getElementById("btn-export"),
    btnMusic: document.getElementById("btn-music"),
    btnTogglePanel: document.getElementById("btn-toggle-panel"),
    iconMusicOn: document.getElementById("icon-music-on"),
    iconMusicOff: document.getElementById("icon-music-off"),
    starMap: document.getElementById("star-map"),
    headerCounter: document.getElementById("header-counter"),
    floatCounter: document.getElementById("float-counter"),
    timelineTrack: document.getElementById("timeline-track"),
    starMsgPopup: document.getElementById("star-msg-popup"),
    starMsgInner: document.getElementById("star-msg-inner"),
    closeMsgPopup: document.getElementById("close-msg-popup"),
    tooltip: document.getElementById("star-tooltip"),
    datePanel: document.getElementById("date-panel"),
    btnExportVideo: document.getElementById("btn-export-video"),
    recOverlay: document.getElementById("recording-overlay"),
    recProgress: document.getElementById("rec-progress"),
  };

  let audioCtx, masterGain, musicAudio;
  let counterInterval = null;
  let projection;

  // ── Todos las estrellas combinadas (con IDs estables) ──
  let ALL_STARS = [];

  // ============================================
  //  INIT
  // ============================================

  function init() {
    // Asignar IDs estables a cada estrella
    ALL_STARS = [
      ...STAR_CATALOG.map((s, i) => ({ ...s, _id: "cat_" + i })),
      ...FILLER_STARS.map((s, i) => ({ ...s, _id: "fill_" + i })),
    ];

    setupD3();
    setupEvents();
    startLoading();
  }

  // ============================================
  //  D3 PROYECCIÓN
  // ============================================

  function setupD3() {
    updateSVGSize();
    const scale = Math.min(state.svgW, state.svgH) * 0.8;
    state.currentScale = scale;

    projection = d3
      .geoStereographic()
      .scale(scale)
      .translate([state.svgW / 2, state.svgH / 2])
      .clipAngle(90)
      .precision(0.1);
  }

  function updateSVGSize() {
    state.svgW = window.innerWidth;
    state.svgH = window.innerHeight;
    dom.starMap.setAttribute("viewBox", `0 0 ${state.svgW} ${state.svgH}`);
    dom.starMap.style.width = state.svgW + "px";
    dom.starMap.style.height = state.svgH + "px";
  }

  function computeLST(dateStr, lng) {
    var useLng = lng !== undefined ? lng : state.longitude;
    const d = new Date(dateStr + "T22:00:00");
    const JD = julianDate(d);
    const T = (JD - 2451545.0) / 36525.0;
    let GMST =
      280.46061837 + 360.98564736629 * (JD - 2451545.0) + 0.000387933 * T * T;
    GMST = ((GMST % 360) + 360) % 360;
    return (((GMST + useLng) % 360) + 360) % 360;
  }

  function julianDate(date) {
    let y = date.getUTCFullYear(),
      m = date.getUTCMonth() + 1;
    const d = date.getUTCDate(),
      h = date.getUTCHours() + date.getUTCMinutes() / 60;
    if (m <= 2) {
      y--;
      m += 12;
    }
    const A = Math.floor(y / 100),
      B = 2 - A + Math.floor(A / 4);
    return (
      Math.floor(365.25 * (y + 4716)) +
      Math.floor(30.6001 * (m + 1)) +
      d +
      h / 24 +
      B -
      1524.5
    );
  }

  // ============================================
  //  PROYECTAR ESTRELLAS PARA UNA FECHA
  // ============================================

  function projectStars(dateStr) {
    const LST = computeLST(dateStr);
    const scale = state.currentScale || Math.min(state.svgW, state.svgH) * 0.8;

    projection
      .scale(scale)
      .translate([state.svgW / 2, state.svgH / 2])
      .rotate([-LST, -state.latitude, 0]);

    const margin = 80;
    const results = [];

    ALL_STARS.forEach((star) => {
      const coords = projection([star.ra * 15, star.dec]);
      let visible = false;
      let px = state.svgW / 2 + (Math.random() - 0.5) * state.svgW * 3;
      let py = state.svgH / 2 + (Math.random() - 0.5) * state.svgH * 3;

      if (coords) {
        const x = coords[0],
          y = coords[1];
        if (
          x >= -margin &&
          x <= state.svgW + margin &&
          y >= -margin &&
          y <= state.svgH + margin
        ) {
          visible = true;
          px = x;
          py = y;
        }
      }

      const mag = star.mag ?? 5;
      const isNamed = !!star.name;
      const hasMsg = isNamed && STAR_MESSAGES[star.name];

      results.push({
        _id: star._id,
        name: star.name,
        constellation: star.constellation,
        mag,
        px,
        py,
        visible,
        r: magToRadius(mag),
        color: starColor(mag, isNamed, hasMsg),
        isNamed,
        hasMsg,
      });
    });

    return results;
  }

  // ============================================
  //  RENDERIZAR MAPA CON TRANSICIONES
  // ============================================

  function renderStarMap(dateStr, animate) {
    updateSVGSize();

    const svg = d3.select("#star-map");
    const projected = projectStars(dateStr);
    const starByName = {};
    projected.forEach((s) => {
      if (s.name) starByName[s.name] = s;
    });

    const duration = animate ? 2200 : 0;
    const isFirst = state.isFirstRender;

    // ── Crear grupos una sola vez ──
    if (isFirst) {
      svg.append("g").attr("class", "layer-grid");
      svg.append("g").attr("class", "layer-lines");
      svg.append("g").attr("class", "layer-stars");
      svg.append("g").attr("class", "layer-names");
    }

    // ── GRID ──
    renderGrid(svg.select(".layer-grid"));

    // ── ESTRELLAS (data join con transiciones) ──
    const starsG = svg.select(".layer-stars");
    const starJoin = starsG
      .selectAll(".star-dot")
      .data(projected, (d) => d._id);

    // ENTER: nuevas estrellas
    const starEnter = starJoin
      .enter()
      .append("circle")
      .attr(
        "class",
        (d) =>
          "star-dot" +
          (d.isNamed ? " named" : "") +
          (d.hasMsg ? " has-message" : ""),
      )
      .attr("cx", (d) => d.px)
      .attr("cy", (d) => d.py)
      .attr("r", 0)
      .attr("fill", (d) => d.color)
      .style("opacity", 0);

    // Fade-in de las nuevas
    starEnter
      .transition()
      .duration(isFirst ? 1500 : duration)
      .delay((d, i) => (isFirst ? i * 0.5 : 0))
      .attr("r", (d) => (d.visible ? d.r : 0))
      .style("opacity", (d) => (d.visible ? 1 : 0));

    // UPDATE: mover estrellas existentes a nuevas posiciones
    starJoin
      .transition()
      .duration(duration)
      .ease(d3.easeCubicInOut)
      .attr("cx", (d) => d.px)
      .attr("cy", (d) => d.py)
      .attr("r", (d) => (d.visible ? d.r : 0))
      .attr("fill", (d) => d.color)
      .style("opacity", (d) => (d.visible ? 1 : 0));

    // Merge para eventos
    const starMerge = starEnter.merge(starJoin);

    // Re-bind events
    starMerge.on("mouseenter", null).on("mouseleave", null).on("click", null);

    starMerge
      .filter((d) => d.isNamed)
      .on("mouseenter", function (event, d) {
        showTooltip(event, d);
        d3.select(this)
          .transition()
          .duration(200)
          .attr("r", d.r * 2.5)
          .attr("fill", "#fbbf24");
      })
      .on("mouseleave", function (event, d) {
        hideTooltip();
        d3.select(this)
          .transition()
          .duration(300)
          .attr("r", d.r)
          .attr("fill", d.color);
      })
      .on("click", function (event, d) {
        showStarMessage(d);
      });

    // ── NOMBRES ──
    const namesG = svg.select(".layer-names");
    const nameData = projected.filter((d) => d.isNamed && d.visible);

    const nameJoin = namesG
      .selectAll(".star-name")
      .data(nameData, (d) => d._id);

    const nameEnter = nameJoin
      .enter()
      .append("text")
      .attr("class", "star-name")
      .attr("x", (d) => d.px + d.r + 5)
      .attr("y", (d) => d.py + 3)
      .text((d) => d.name)
      .style("opacity", 0);

    nameEnter
      .transition()
      .duration(isFirst ? 2000 : duration)
      .delay((d, i) => (isFirst ? 500 + i * 5 : duration * 0.5))
      .style("opacity", 1);

    nameJoin
      .transition()
      .duration(duration)
      .ease(d3.easeCubicInOut)
      .attr("x", (d) => d.px + d.r + 5)
      .attr("y", (d) => d.py + 3)
      .style("opacity", 1);

    nameJoin
      .exit()
      .transition()
      .duration(duration * 0.3)
      .style("opacity", 0)
      .remove();

    // ── LÍNEAS DE CONSTELACIONES ──
    const linesG = svg.select(".layer-lines");
    const lineData = [];

    CONSTELLATION_LINES.forEach(([nA, nB], i) => {
      const a = starByName[nA],
        b = starByName[nB];
      if (a && b && a.visible && b.visible) {
        lineData.push({
          _id: nA + "__" + nB,
          x1: a.px,
          y1: a.py,
          x2: b.px,
          y2: b.py,
        });
      }
    });

    const lineJoin = linesG
      .selectAll(".constellation-line")
      .data(lineData, (d) => d._id);

    const lineEnter = lineJoin
      .enter()
      .append("line")
      .attr("class", "constellation-line")
      .attr("x1", (d) => d.x1)
      .attr("y1", (d) => d.y1)
      .attr("x2", (d) => d.x2)
      .attr("y2", (d) => d.y2)
      .style("opacity", 0);

    lineEnter
      .transition()
      .duration(isFirst ? 2000 : duration)
      .delay((d, i) => (isFirst ? 800 + i * 20 : duration * 0.6))
      .style("opacity", 1);

    lineJoin
      .transition()
      .duration(duration)
      .ease(d3.easeCubicInOut)
      .attr("x1", (d) => d.x1)
      .attr("y1", (d) => d.y1)
      .attr("x2", (d) => d.x2)
      .attr("y2", (d) => d.y2)
      .style("opacity", 1);

    lineJoin
      .exit()
      .transition()
      .duration(duration * 0.3)
      .style("opacity", 0)
      .remove();

    state.isFirstRender = false;
  }

  function renderGrid(gridG) {
    gridG.selectAll("*").remove();
    const cx = state.svgW / 2,
      cy = state.svgH / 2;
    const scale = state.currentScale || Math.min(state.svgW, state.svgH) * 0.8;

    [0.25, 0.5, 0.75, 1].forEach((f) => {
      gridG
        .append("circle")
        .attr("cx", cx)
        .attr("cy", cy)
        .attr("r", scale * f)
        .attr("class", "grid-circle");
    });
    [0, 45, 90, 135].forEach((a) => {
      const rad = (a * Math.PI) / 180,
        len = scale * 1.2;
      gridG
        .append("line")
        .attr("x1", cx - Math.cos(rad) * len)
        .attr("y1", cy - Math.sin(rad) * len)
        .attr("x2", cx + Math.cos(rad) * len)
        .attr("y2", cy + Math.sin(rad) * len)
        .attr("class", "grid-line");
    });
  }

  function magToRadius(mag) {
    if (mag < 0) return 7;
    if (mag < 1) return 5.5;
    if (mag < 2) return 4;
    if (mag < 3) return 3;
    if (mag < 4) return 2;
    return 1.2;
  }

  function starColor(mag, isNamed, hasMsg) {
    if (hasMsg) return "#fde68a";
    if (isNamed && mag < 2) return "#e8e0ff";
    if (isNamed) return "#c4b5fd";
    if (mag < 2) return "rgba(230, 225, 255, 0.85)";
    if (mag < 3.5) return "rgba(200, 190, 240, 0.6)";
    return "rgba(160, 150, 210, 0.35)";
  }

  // ============================================
  //  TOOLTIP & MENSAJE
  // ============================================

  function showTooltip(event, star) {
    const t = dom.tooltip;
    t.querySelector(".tooltip-name").textContent = "★ " + star.name;
    t.querySelector(".tooltip-mag").textContent =
      "Magnitud: " +
      star.mag.toFixed(2) +
      (star.constellation ? " · " + star.constellation : "");
    const msgEl = t.querySelector(".tooltip-msg");
    const msg = STAR_MESSAGES[star.name];
    msgEl.textContent = msg || "";
    msgEl.style.display = msg ? "block" : "none";
    t.style.left = Math.min(event.clientX + 15, window.innerWidth - 300) + "px";
    t.style.top = Math.max(event.clientY - 10, 10) + "px";
    t.classList.remove("hidden");
  }

  function hideTooltip() {
    dom.tooltip.classList.add("hidden");
  }

  function showStarMessage(star) {
    const msg = STAR_MESSAGES[star.name];
    if (!msg) return;
    dom.starMsgInner.innerHTML =
      '<div class="star-msg-name">★ ' +
      star.name +
      "</div>" +
      '<div class="star-msg-text">"' +
      msg +
      '"</div>' +
      '<div class="star-msg-mag">Magnitud ' +
      star.mag.toFixed(2) +
      " · Constelación: " +
      (star.constellation || "—") +
      "</div>";
    dom.starMsgPopup.classList.remove("hidden");
  }

  // ============================================
  //  CONTADOR
  // ============================================

  function startCounter(dateStr, title) {
    if (counterInterval) clearInterval(counterInterval);
    const target = new Date(dateStr + "T00:00:00");

    function update() {
      const now = new Date();
      const diff = Math.abs(now - target);
      const days = Math.floor(diff / 86400000);
      const hrs = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      const prefix = target > now ? "Faltan" : "Hace";
      const suffix = target > now ? "para que" : "desde que";

      dom.floatCounter.innerHTML =
        '<div class="counter-main">' +
        prefix +
        " " +
        days +
        " días, " +
        hrs +
        "h " +
        mins +
        "m " +
        secs +
        "s</div>" +
        '<div class="counter-sub">' +
        suffix +
        " el cielo se veía así" +
        (title ? " — " + escapeHtml(title) : "") +
        "</div>";

      dom.headerCounter.innerHTML =
        '<span style="font-family:var(--font-serif);font-style:italic;color:var(--accent-gold);font-size:0.85rem">' +
        prefix +
        " " +
        days +
        "d " +
        hrs +
        "h " +
        mins +
        "m " +
        secs +
        "s</span>";
    }
    update();
    counterInterval = setInterval(update, 1000);
    dom.floatCounter.classList.add("visible");
  }

  // ============================================
  //  SISTEMA DE FECHAS + LÍNEA DE TIEMPO
  // ============================================

  function setDate(dateStr, title, save, loc) {
    state.currentDate = dateStr;
    state.currentTitle = title || "";

    // Aplicar ubicación si se proporcionó
    if (loc) {
      state.latitude = loc.lat;
      state.longitude = loc.lng;
      state.locationName = loc.name || "";
    }

    renderStarMap(dateStr, true);
    startCounter(dateStr, title);

    if (save && title) {
      var exists = state.savedDates.find(function (d) {
        return d.date === dateStr && d.title === title;
      });
      if (!exists) {
        state.savedDates.push({
          id: Date.now(),
          date: dateStr,
          title: title,
          formattedDate: formatDate(dateStr),
          lat: state.latitude,
          lng: state.longitude,
          locationName: state.locationName || "",
        });
      }
    }

    renderTimeline();
  }

  function renderTimeline() {
    const track = dom.timelineTrack;

    if (state.savedDates.length === 0) {
      track.innerHTML =
        '<div class="timeline-line"></div>' +
        '<div class="timeline-empty">✦ Agrega fechas especiales y aparecerán aquí ✦</div>';
      return;
    }

    const sorted = [...state.savedDates].sort(
      (a, b) => new Date(a.date) - new Date(b.date),
    );

    let html = '<div class="timeline-line"></div>';
    sorted.forEach((d, i) => {
      const isActive = d.date === state.currentDate;
      html +=
        '<div class="tl-node ' +
        (isActive ? "active" : "") +
        '" data-id="' +
        d.id +
        '" style="animation-delay:' +
        i * 0.1 +
        's">' +
        '<button class="tl-delete" data-del="' +
        d.id +
        '" title="Eliminar">✕</button>' +
        '<div class="tl-title">' +
        escapeHtml(d.title) +
        "</div>" +
        '<div class="tl-dot"></div>' +
        '<div class="tl-date">' +
        d.formattedDate +
        "</div>" +
        "</div>";
    });

    track.innerHTML = html;

    track.querySelectorAll(".tl-node").forEach((node) => {
      node.addEventListener("click", (e) => {
        if (e.target.closest(".tl-delete")) return;
        const d = state.savedDates.find(
          (s) => s.id === parseInt(node.dataset.id),
        );
        if (d) {
          var loc =
            d.lat !== undefined
              ? { lat: d.lat, lng: d.lng, name: d.locationName || "" }
              : null;
          setDate(d.date, d.title, false, loc);
        }
      });
    });

    track.querySelectorAll(".tl-delete").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        state.savedDates = state.savedDates.filter(
          (d) => d.id !== parseInt(btn.dataset.del),
        );
        renderTimeline();
      });
    });
  }

  // ============================================
  //  CARGA
  // ============================================

  function startLoading() {
    setTimeout(() => {
      renderStarMap("2024-02-14", true);
    }, 500);

    setTimeout(() => {
      dom.loadingScreen.classList.add("fade-out");
      setTimeout(() => dom.introOverlay.classList.add("visible"), 800);
    }, 3500);
  }

  // ============================================
  //  EXPORTAR PNG
  // ============================================

  function exportMap() {
    // Formato vertical para redes sociales (Instagram Stories 9:16)
    var W = 1080;
    var H = 1920;
    var canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext("2d");

    // Guardar zoom y configurar para captura
    var prevScale = state.currentScale;
    state.currentScale = Math.min(state.svgW, state.svgH) * 0.38;
    if (state.currentDate) renderStarMap(state.currentDate, false);

    // Serializar SVG a imagen
    var svgClone = dom.starMap.cloneNode(true);
    var styleEl = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "style",
    );
    styleEl.textContent = [
      ".star-name { fill: rgba(220, 215, 240, 0.7); font-family: Georgia, serif; font-size: 10px; font-style: italic; }",
      ".constellation-line { stroke: rgba(167, 139, 250, 0.25); stroke-width: 0.8; fill: none; stroke-linecap: round; }",
      ".grid-circle { fill: none; stroke: rgba(100, 70, 200, 0.04); stroke-width: 0.5; }",
      ".grid-line { stroke: rgba(100, 70, 200, 0.03); stroke-width: 0.5; }",
      ".star-dot.has-message { filter: drop-shadow(0 0 4px rgba(251, 191, 36, 0.5)); }",
      ".star-dot.named { filter: drop-shadow(0 0 2px rgba(255, 255, 255, 0.3)); }",
    ].join("\n");
    svgClone.insertBefore(styleEl, svgClone.firstChild);
    svgClone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    svgClone.setAttribute("width", state.svgW);
    svgClone.setAttribute("height", state.svgH);

    var serializer = new XMLSerializer();
    var svgString = serializer.serializeToString(svgClone);
    var svgBlob = new Blob([svgString], {
      type: "image/svg+xml;charset=utf-8",
    });
    var url = URL.createObjectURL(svgBlob);
    var img = new Image();

    img.onload = function () {
      // ── FONDO ──
      var bgGrad = ctx.createLinearGradient(0, 0, 0, H);
      bgGrad.addColorStop(0, "#020010");
      bgGrad.addColorStop(0.3, "#050020");
      bgGrad.addColorStop(0.7, "#030018");
      bgGrad.addColorStop(1, "#010008");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // ── Estrellas decorativas de fondo ──
      for (var s = 0; s < 120; s++) {
        var sx = Math.random() * W;
        var sy = Math.random() * H;
        var sr = Math.random() * 1.2 + 0.3;
        var so = Math.random() * 0.4 + 0.1;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(200, 190, 255, " + so + ")";
        ctx.fill();
      }

      // ── MARCO EXTERIOR dorado ──
      var borderW = 3;
      var margin = 40;
      var goldColor = "rgba(212, 175, 55, 0.6)";
      var goldColorLight = "rgba(212, 175, 55, 0.25)";

      // Línea exterior
      ctx.strokeStyle = goldColor;
      ctx.lineWidth = borderW;
      roundRect(ctx, margin, margin, W - margin * 2, H - margin * 2, 16);
      ctx.stroke();

      // Línea interior
      ctx.strokeStyle = goldColorLight;
      ctx.lineWidth = 1;
      roundRect(
        ctx,
        margin + 12,
        margin + 12,
        W - (margin + 12) * 2,
        H - (margin + 12) * 2,
        10,
      );
      ctx.stroke();

      // ── Esquinas decorativas ──
      drawCornerOrnament(ctx, margin + 5, margin + 5, 1, 1, goldColor);
      drawCornerOrnament(ctx, W - margin - 5, margin + 5, -1, 1, goldColor);
      drawCornerOrnament(ctx, margin + 5, H - margin - 5, 1, -1, goldColor);
      drawCornerOrnament(
        ctx,
        W - margin - 5,
        H - margin - 5,
        -1,
        -1,
        goldColor,
      );

      // ── TÍTULO SUPERIOR ──
      var titleY = 130;
      ctx.textAlign = "center";

      // Subtítulo pequeño
      ctx.font = "300 16px Georgia, serif";
      ctx.fillStyle = "rgba(167, 139, 250, 0.7)";
      ctx.fillText("✦  N U E S T R A   A L I N E A C I Ó N  ✦", W / 2, titleY);

      // Título principal
      var titleText = state.currentTitle || "Mapa Estelar";
      ctx.font = 'italic 42px Georgia, "Cormorant Garamond", serif';
      ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
      // Wrap si es muy largo
      wrapText(ctx, titleText, W / 2, titleY + 55, W - 160, 50);

      // Línea decorativa bajo el título
      var lineY = titleY + 85;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 120, lineY);
      ctx.lineTo(W / 2 + 120, lineY);
      ctx.strokeStyle = "rgba(212, 175, 55, 0.4)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // Diamante central
      ctx.beginPath();
      ctx.moveTo(W / 2, lineY - 5);
      ctx.lineTo(W / 2 + 5, lineY);
      ctx.lineTo(W / 2, lineY + 5);
      ctx.lineTo(W / 2 - 5, lineY);
      ctx.closePath();
      ctx.fillStyle = "rgba(212, 175, 55, 0.6)";
      ctx.fill();

      // ── MAPA ESTELAR en círculo ──
      var mapCenterY = H * 0.47;
      var mapRadius = 470;

      // Glow detrás del mapa
      var glowGrad = ctx.createRadialGradient(
        W / 2,
        mapCenterY,
        mapRadius * 0.5,
        W / 2,
        mapCenterY,
        mapRadius * 1.3,
      );
      glowGrad.addColorStop(0, "rgba(88, 50, 168, 0.15)");
      glowGrad.addColorStop(1, "rgba(88, 50, 168, 0)");
      ctx.fillStyle = glowGrad;
      ctx.fillRect(0, mapCenterY - mapRadius * 1.5, W, mapRadius * 3);

      // Clip circular
      ctx.save();
      ctx.beginPath();
      ctx.arc(W / 2, mapCenterY, mapRadius, 0, Math.PI * 2);
      ctx.clip();

      // Dibujar el mapa SVG dentro del círculo
      var mapSize = mapRadius * 2;
      var srcAspect = state.svgW / state.svgH;
      var drawW, drawH;
      if (srcAspect > 1) {
        drawH = mapSize;
        drawW = mapSize * srcAspect;
      } else {
        drawW = mapSize;
        drawH = mapSize / srcAspect;
      }
      ctx.drawImage(
        img,
        W / 2 - drawW / 2,
        mapCenterY - drawH / 2,
        drawW,
        drawH,
      );
      ctx.restore();

      // Borde circular dorado
      ctx.beginPath();
      ctx.arc(W / 2, mapCenterY, mapRadius, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(212, 175, 55, 0.5)";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Segundo borde circular sutil
      ctx.beginPath();
      ctx.arc(W / 2, mapCenterY, mapRadius + 8, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(212, 175, 55, 0.15)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // ── INFORMACIÓN INFERIOR ──
      var infoY = mapCenterY + mapRadius + 60;

      // Fecha formateada
      if (state.currentDate) {
        var dateFormatted = formatDate(state.currentDate);
        ctx.font = "300 28px Georgia, serif";
        ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
        ctx.textAlign = "center";
        ctx.fillText(dateFormatted, W / 2, infoY);
      }

      // Ubicación
      if (state.locationName) {
        ctx.font = "300 20px Georgia, serif";
        ctx.fillStyle = "rgba(167, 139, 250, 0.7)";
        ctx.fillText("📍 " + state.locationName, W / 2, infoY + 40);
      }

      // Línea decorativa
      var infoLineY = infoY + 70;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 80, infoLineY);
      ctx.lineTo(W / 2 + 80, infoLineY);
      ctx.strokeStyle = "rgba(212, 175, 55, 0.3)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // Frase romántica
      var phrases = [
        "Las estrellas fueron testigos de nuestro amor",
        "El universo conspiró para unirnos",
        "Nuestro amor está escrito en las estrellas",
        "Bajo este cielo, nació nuestra historia",
        "Las constelaciones guardan nuestro secreto",
      ];
      var phrase = phrases[Math.floor(Math.random() * phrases.length)];
      ctx.font = "italic 22px Georgia, serif";
      ctx.fillStyle = "rgba(200, 190, 230, 0.5)";
      ctx.fillText("« " + phrase + " »", W / 2, infoLineY + 45);

      // ── CONTADOR en vivo ──
      if (state.currentDate) {
        var counterY = infoLineY + 100;
        var now = new Date();
        var target = new Date(state.currentDate + "T00:00:00");
        var diffMs = Math.abs(now - target);
        var days = Math.floor(diffMs / 86400000);
        var hrs = Math.floor((diffMs % 86400000) / 3600000);
        var mins = Math.floor((diffMs % 3600000) / 60000);

        ctx.font = "300 18px Georgia, serif";
        ctx.fillStyle = "rgba(167, 139, 250, 0.6)";
        ctx.fillText(now > target ? "Hace" : "Faltan", W / 2, counterY);

        ctx.font = "300 38px Georgia, serif";
        ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
        ctx.fillText(
          days + " días, " + hrs + "h " + mins + "m",
          W / 2,
          counterY + 45,
        );
      }

      // ── FOOTER ──
      ctx.font = "300 14px Georgia, serif";
      ctx.fillStyle = "rgba(167, 139, 250, 0.35)";
      ctx.fillText("✦ Nuestra Alineación ✦", W / 2, H - 65);

      // ── DESCARGAR ──
      URL.revokeObjectURL(url);
      var link = document.createElement("a");
      link.download =
        "nuestra-alineacion-" + (state.currentDate || "mapa") + ".png";
      link.href = canvas.toDataURL("image/png");
      link.click();

      // Restaurar zoom
      state.currentScale = prevScale;
      if (state.currentDate) renderStarMap(state.currentDate, false);
    };

    img.onerror = function () {
      URL.revokeObjectURL(url);
      state.currentScale = prevScale;
      if (state.currentDate) renderStarMap(state.currentDate, false);
      alert("Error al generar la imagen");
    };

    img.src = url;
  }

  // ── Helpers para el canvas del marco ──
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }

  function drawCornerOrnament(ctx, x, y, dx, dy, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    var size = 25;
    ctx.beginPath();
    ctx.moveTo(x, y + dy * size);
    ctx.lineTo(x, y);
    ctx.lineTo(x + dx * size, y);
    ctx.stroke();
    // Punto decorativo
    ctx.beginPath();
    ctx.arc(x + dx * 4, y + dy * 4, 2, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    if (ctx.measureText(text).width <= maxWidth) {
      ctx.fillText(text, x, y);
      return;
    }
    var words = text.split(" ");
    var line = "";
    var currentY = y;
    for (var n = 0; n < words.length; n++) {
      var testLine = line + words[n] + " ";
      if (ctx.measureText(testLine).width > maxWidth && n > 0) {
        ctx.fillText(line.trim(), x, currentY);
        line = words[n] + " ";
        currentY += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line.trim(), x, currentY);
  }

  // ============================================
  //  EXPORTAR VIDEO
  // ============================================

  function exportVideo() {
    if (state.savedDates.length < 2) {
      alert("Necesitas al menos 2 fechas guardadas para crear un video.");
      return;
    }

    dom.recOverlay.classList.remove("hidden");
    dom.recProgress.textContent = "Preparando...";

    var sorted = state.savedDates.slice().sort(function (a, b) {
      return new Date(a.date) - new Date(b.date);
    });

    var prevScale = state.currentScale;
    state.currentScale = Math.min(state.svgW, state.svgH) * 0.45;

    var hideEls = [
      dom.datePanel,
      dom.floatCounter,
      document.getElementById("app-header"),
      document.getElementById("timeline"),
      dom.starMsgPopup,
      dom.tooltip,
      document.querySelector(".app-footer"),
    ];

    var recCanvas = document.createElement("canvas");
    recCanvas.width = state.svgW * 2;
    recCanvas.height = state.svgH * 2;
    var recCtx = recCanvas.getContext("2d");

    var FPS = 30;
    var TRANSITION_SECS = 3;
    var HOLD_SECS = 1.5;
    var framesPerTransition = FPS * TRANSITION_SECS;
    var framesPerHold = Math.round(FPS * HOLD_SECS);

    var dateLSTs = sorted.map(function (d) {
      var lat = d.lat !== undefined ? d.lat : state.latitude;
      var lng = d.lng !== undefined ? d.lng : state.longitude;
      return {
        date: d.date,
        title: d.title,
        lst: computeLST(d.date, lng),
        lat: lat,
      };
    });

    var frameSequence = [];
    var h, f, i;

    for (h = 0; h < framesPerHold; h++) {
      frameSequence.push({
        lst: dateLSTs[0].lst,
        lat: dateLSTs[0].lat,
        title: dateLSTs[0].title,
      });
    }

    for (i = 0; i < dateLSTs.length - 1; i++) {
      var fromLST = dateLSTs[i].lst;
      var toLST = dateLSTs[i + 1].lst;
      var fromLat = dateLSTs[i].lat;
      var toLat = dateLSTs[i + 1].lat;
      var diff = toLST - fromLST;
      if (diff > 180) diff -= 360;
      if (diff < -180) diff += 360;

      for (f = 0; f < framesPerTransition; f++) {
        var t = f / framesPerTransition;
        t = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        var lst = (((fromLST + diff * t) % 360) + 360) % 360;
        var lat = fromLat + (toLat - fromLat) * t;
        frameSequence.push({
          lst: lst,
          lat: lat,
          title: dateLSTs[i + 1].title,
        });
      }

      for (h = 0; h < framesPerHold; h++) {
        frameSequence.push({
          lst: dateLSTs[i + 1].lst,
          lat: dateLSTs[i + 1].lat,
          title: dateLSTs[i + 1].title,
        });
      }
    }

    var totalFrames = frameSequence.length;
    var chunks = [];

    var stream = recCanvas.captureStream(FPS);
    var mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
      ? "video/webm;codecs=vp9"
      : "video/webm";
    var recorder = new MediaRecorder(stream, {
      mimeType: mimeType,
      videoBitsPerSecond: 5000000,
    });

    recorder.ondataavailable = function (e) {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = function () {
      var blob = new Blob(chunks, { type: mimeType });
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.download = "nuestra-alineacion-video.webm";
      link.href = url;
      link.click();
      setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 5000);

      hideEls.forEach(function (el) {
        if (el) el.style.visibility = "";
      });
      dom.recOverlay.classList.add("hidden");
      state.currentScale = prevScale;
      if (state.currentDate) renderStarMap(state.currentDate, false);
    };

    function svgToImage(callback) {
      // Clonar el SVG e inyectar estilos inline porque los CSS externos
      // no aplican cuando se serializa el SVG a imagen
      var svgClone = dom.starMap.cloneNode(true);

      // Inyectar estilos embebidos
      var styleEl = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "style",
      );
      styleEl.textContent = [
        ".star-name { fill: rgba(220, 215, 240, 0.7); font-family: Georgia, serif; font-size: 10px; font-style: italic; }",
        ".constellation-line { stroke: rgba(167, 139, 250, 0.25); stroke-width: 0.8; fill: none; stroke-linecap: round; }",
        ".grid-circle { fill: none; stroke: rgba(100, 70, 200, 0.04); stroke-width: 0.5; }",
        ".grid-line { stroke: rgba(100, 70, 200, 0.03); stroke-width: 0.5; }",
        ".star-dot { }",
        ".star-dot.has-message { filter: drop-shadow(0 0 4px rgba(251, 191, 36, 0.5)); }",
        ".star-dot.named { filter: drop-shadow(0 0 2px rgba(255, 255, 255, 0.3)); }",
      ].join("\n");
      svgClone.insertBefore(styleEl, svgClone.firstChild);

      // Asegurar dimensiones en el SVG
      svgClone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      svgClone.setAttribute("width", state.svgW);
      svgClone.setAttribute("height", state.svgH);

      var serializer = new XMLSerializer();
      var svgString = serializer.serializeToString(svgClone);
      var svgBlob = new Blob([svgString], {
        type: "image/svg+xml;charset=utf-8",
      });
      var url = URL.createObjectURL(svgBlob);
      var img = new Image();
      img.onload = function () {
        callback(img);
        URL.revokeObjectURL(url);
      };
      img.onerror = function () {
        callback(null);
        URL.revokeObjectURL(url);
      };
      img.src = url;
    }

    function renderFrameAtLST(lst, lat) {
      var useLat = lat !== undefined ? lat : state.latitude;
      var scale = state.currentScale;
      projection
        .scale(scale)
        .translate([state.svgW / 2, state.svgH / 2])
        .rotate([-lst, -useLat, 0]);

      var margin = 80;
      var projected = [];
      var starByName = {};

      ALL_STARS.forEach(function (star) {
        var coords = projection([star.ra * 15, star.dec]);
        var visible = false,
          px = -200,
          py = -200;
        if (
          coords &&
          coords[0] >= -margin &&
          coords[0] <= state.svgW + margin &&
          coords[1] >= -margin &&
          coords[1] <= state.svgH + margin
        ) {
          visible = true;
          px = coords[0];
          py = coords[1];
        }
        var mag = star.mag || 5;
        var isNamed = !!star.name;
        var hasMsg = isNamed && STAR_MESSAGES[star.name];
        var p = {
          _id: star._id,
          name: star.name,
          mag: mag,
          px: px,
          py: py,
          visible: visible,
          r: magToRadius(mag),
          color: starColor(mag, isNamed, hasMsg),
          isNamed: isNamed,
        };
        projected.push(p);
        if (star.name) starByName[star.name] = p;
      });

      var svg = d3.select("#star-map");
      svg
        .select(".layer-stars")
        .selectAll(".star-dot")
        .data(projected, function (d) {
          return d._id;
        })
        .attr("cx", function (d) {
          return d.px;
        })
        .attr("cy", function (d) {
          return d.py;
        })
        .attr("r", function (d) {
          return d.visible ? d.r : 0;
        })
        .style("opacity", function (d) {
          return d.visible ? 1 : 0;
        });

      var nameData = projected.filter(function (d) {
        return d.isNamed && d.visible;
      });
      svg
        .select(".layer-names")
        .selectAll(".star-name")
        .data(nameData, function (d) {
          return d._id;
        })
        .attr("x", function (d) {
          return d.px + d.r + 5;
        })
        .attr("y", function (d) {
          return d.py + 3;
        });

      var lineData = [];
      CONSTELLATION_LINES.forEach(function (pair) {
        var a = starByName[pair[0]],
          b = starByName[pair[1]];
        if (a && b && a.visible && b.visible) {
          lineData.push({
            _id: pair[0] + "__" + pair[1],
            x1: a.px,
            y1: a.py,
            x2: b.px,
            y2: b.py,
          });
        }
      });
      svg
        .select(".layer-lines")
        .selectAll(".constellation-line")
        .data(lineData, function (d) {
          return d._id;
        })
        .attr("x1", function (d) {
          return d.x1;
        })
        .attr("y1", function (d) {
          return d.y1;
        })
        .attr("x2", function (d) {
          return d.x2;
        })
        .attr("y2", function (d) {
          return d.y2;
        });
    }

    setTimeout(function () {
      hideEls.forEach(function (el) {
        if (el) el.style.visibility = "hidden";
      });
      dom.recOverlay.style.visibility = "visible";
      dom.recOverlay.classList.remove("hidden");

      renderStarMap(sorted[0].date, false);

      setTimeout(function () {
        recorder.start();
        var frameIdx = 0;

        function processFrame() {
          if (frameIdx >= totalFrames) {
            recorder.stop();
            return;
          }

          var frame = frameSequence[frameIdx];
          var pct = Math.round((frameIdx / totalFrames) * 100);
          dom.recProgress.textContent = pct + "% — " + frame.title;

          renderFrameAtLST(frame.lst, frame.lat);

          svgToImage(function (img) {
            if (img) {
              recCtx.fillStyle = "#020010";
              recCtx.fillRect(0, 0, recCanvas.width, recCanvas.height);
              recCtx.drawImage(img, 0, 0, recCanvas.width, recCanvas.height);
            }
            frameIdx++;
            setTimeout(processFrame, 1000 / FPS);
          });
        }

        processFrame();
      }, 500);
    }, 300);
  }

  // ============================================
  //  MÚSICA
  // ============================================

  function initMusic() {
    if (audioCtx) return;
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(audioCtx.destination);
    masterGain.gain.linearRampToValueAtTime(0.07, audioCtx.currentTime + 3);

    [130.81, 164.81, 196.0, 261.63, 329.63].forEach(function (freq, i) {
      const osc = audioCtx.createOscillator(),
        g = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      g.gain.value = 0.012 + i * 0.002;
      const lfo = audioCtx.createOscillator(),
        lg = audioCtx.createGain();
      lfo.type = "sine";
      lfo.frequency.value = 0.04 + i * 0.015;
      lg.gain.value = freq * 0.008;
      lfo.connect(lg);
      lg.connect(osc.frequency);
      lfo.start();
      osc.connect(g);
      g.connect(masterGain);
      osc.start();
    });

    const audio = new Audio("music.mp3");
    audio.loop = true;
    audio.volume = 0.3;
    audio.addEventListener("canplaythrough", function () {
      masterGain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 1);
      audio.play().catch(function () {});
      musicAudio = audio;
    });
  }

  function toggleMusic() {
    if (!state.isMusicPlaying) {
      initMusic();
      if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
      if (musicAudio) musicAudio.play().catch(function () {});
      state.isMusicPlaying = true;
      dom.iconMusicOn.classList.remove("svg-hidden");
      dom.iconMusicOff.classList.add("svg-hidden");
    } else {
      if (masterGain)
        masterGain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.5);
      if (musicAudio) musicAudio.pause();
      state.isMusicPlaying = false;
      dom.iconMusicOn.classList.add("svg-hidden");
      dom.iconMusicOff.classList.remove("svg-hidden");
      setTimeout(function () {
        if (audioCtx) audioCtx.suspend();
      }, 600);
    }
  }

  // ============================================
  //  EVENTOS
  // ============================================

  function setupEvents() {
    window.addEventListener("mousemove", function (e) {
      state.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      state.mouseY = (e.clientY / window.innerHeight) * 2 - 1;
      const tx = state.mouseX * -10;
      const ty = state.mouseY * -8;
      dom.starMap.style.transform = "translate(" + tx + "px, " + ty + "px)";
    });

    window.addEventListener("resize", function () {
      updateSVGSize();
      state.currentScale = Math.min(state.svgW, state.svgH) * 0.8;
      if (state.currentDate) renderStarMap(state.currentDate, false);
    });

    dom.btnComenzar.addEventListener("click", function () {
      dom.introOverlay.classList.add("fade-out");
      state.isIntroVisible = false;
      setTimeout(function () {
        dom.mainApp.classList.remove("hidden");
        dom.mainApp.style.opacity = "0";
        requestAnimationFrame(function () {
          dom.mainApp.style.transition = "opacity 1s ease";
          dom.mainApp.style.opacity = "1";
        });
        var defaultDate = dom.dateInput.value || "2024-02-14";
        setDate(defaultDate, "", false);
        renderTimeline();
      }, 700);
    });

    dom.btnSetDate.addEventListener("click", function () {
      var date = dom.dateInput.value;
      var title = dom.titleInput.value.trim();
      if (!date) return;
      if (!title) {
        shakeEl(dom.titleInput);
        return;
      }
      // Leer ubicación del select
      var locVal = dom.locationSelect.value.split(",");
      var locName =
        dom.locationSelect.options[dom.locationSelect.selectedIndex].text;
      var loc = {
        lat: parseFloat(locVal[0]),
        lng: parseFloat(locVal[1]),
        name: locName,
      };
      setDate(date, title, true, loc);
      dom.titleInput.value = "";
    });
    dom.titleInput.addEventListener("keypress", function (e) {
      if (e.key === "Enter") dom.btnSetDate.click();
    });

    dom.btnTogglePanel.addEventListener("click", function () {
      dom.datePanel.classList.toggle("collapsed");
    });

    dom.closeMsgPopup.addEventListener("click", function () {
      dom.starMsgPopup.classList.add("hidden");
    });

    dom.btnExport.addEventListener("click", exportMap);
    dom.btnExportVideo.addEventListener("click", exportVideo);
    dom.btnMusic.addEventListener("click", toggleMusic);

    window.addEventListener(
      "wheel",
      function (e) {
        if (state.isIntroVisible) return;
        e.preventDefault();
        var delta = e.deltaY > 0 ? -40 : 40;
        state.currentScale = Math.max(
          200,
          Math.min(3000, (state.currentScale || 500) + delta),
        );
        if (state.currentDate) renderStarMap(state.currentDate, false);
      },
      { passive: false },
    );
  }

  // ============================================
  //  UTILIDADES
  // ============================================

  function formatDate(dateStr) {
    var meses = [
      "Ene",
      "Feb",
      "Mar",
      "Abr",
      "May",
      "Jun",
      "Jul",
      "Ago",
      "Sep",
      "Oct",
      "Nov",
      "Dic",
    ];
    var d = new Date(dateStr + "T12:00:00");
    return d.getDate() + " " + meses[d.getMonth()] + " " + d.getFullYear();
  }

  function escapeHtml(str) {
    var d = document.createElement("div");
    d.textContent = str;
    return d.innerHTML;
  }

  function shakeEl(el) {
    el.style.animation = "none";
    el.offsetHeight;
    el.style.animation = "shake 0.5s ease";
    setTimeout(function () {
      el.style.animation = "";
    }, 500);
    if (!document.getElementById("shake-css")) {
      var s = document.createElement("style");
      s.id = "shake-css";
      s.textContent =
        "@keyframes shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-5px)}40%{transform:translateX(5px)}60%{transform:translateX(-3px)}80%{transform:translateX(3px)}}";
      document.head.appendChild(s);
    }
  }

  init();
})();
