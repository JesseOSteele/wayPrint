// Cycle route signs: drawing code and presets. Sizes are in a 300 x 600 box.
window.Signs = (function () {
  var C = function (code) { return { t: "c", code: code }; };
  var N = function (code) { return { t: "n", code: code }; };
  var L = function (code) { return { t: "l", code: code }; };
  var P = function (code) { return { t: "p", code: code }; };

  var PRESETS = [
    { id: "crossing", name: "Cyclists use crossing", layout: "single", dest: "New Malden", routes: [C("C 31")], diagram: "stagger", foot: "CYCLISTS USE\nCROSSING", bike: true },
    { id: "ahead", name: "Route ahead", layout: "single", dest: "Kingston", routes: [C("C 31")], diagram: "ahead", foot: "1 MILE\n6 MINUTES", bike: true },
    { id: "left", name: "Turn left", layout: "single", dest: "Wimbledon", routes: [C("C 22")], diagram: "left", foot: "LEFT AT\nTHE LIGHTS", bike: true },
    { id: "right", name: "Turn right", layout: "single", dest: "Surrey Quays", routes: [C("C 14")], diagram: "right", foot: "2 MILES\n12 MINUTES", bike: true },
    { id: "ncn", name: "National route", layout: "single", dest: "Reading", routes: [N("NCN 4")], diagram: "ahead", foot: "NATIONAL ROUTE\n45 MILES", bike: true },
    { id: "multi", name: "Several routes", layout: "single", dest: "Richmond", routes: [C("C 7"), N("NCN 4"), N("NCN 425")], diagram: "ahead", foot: "2 MILES\n12 MINUTES", bike: true },
    { id: "split1", name: "Path splits", layout: "split", dest: "Kingston", routes: [C("C 31")], dest2: "Richmond", routes2: [N("NCN 4")], arrow1: "left", arrow2: "right", foot: "ROUTE SPLITS\nAHEAD", bike: false },
    { id: "split2", name: "Split with two routes", layout: "split", dest: "Greenwich", routes: [C("C 4"), N("NCN 1")], dest2: "Dulwich Park", routes2: [C("C 9")], arrow1: "left", arrow2: "right", foot: "PATH SPLITS", bike: false },
    { id: "split3", name: "Split, one straight on", layout: "split", dest: "River Path", routes: [N("NCN 4")], dest2: "Wimbledon", routes2: [C("C 22"), C("C 28")], icon1: "shared", arrow1: "ahead", arrow2: "right", foot: "KEEP LEFT FOR\nTHE RIVER", bike: false },
    { id: "straight", name: "Shared crossing", layout: "single", dest: "Dulwich", routes: [C("C 9")], diagram: "straight", foot: "DISMOUNT\nIF BUSY", bike: false },
    { id: "plain", name: "Route marker", layout: "single", dest: "Greenwich", routes: [C("C 4")], diagram: "none", foot: "CYCLE ROUTE", bike: false },
    { id: "fork", name: "Route splits (arrows)", layout: "single", dest: "Richmond", routes: [C("C 7")], diagram: "fork", foot: "LEFT: RIVER\nRIGHT: PARK", bike: false },
    { id: "uturn", name: "Turn back", layout: "single", dest: "Tower Bridge", routes: [C("C 3")], diagram: "uturn", foot: "ROUTE CLOSED\nTURN BACK", bike: false },
    { id: "shared", name: "Shared path", layout: "single", dest: "Thames Path", routes: [N("NCN 4")], diagram: "ahead", foot: "SHARED PATH\nGIVE WAY TO WALKERS", bike: false, head: "both" },
    { id: "dismount", name: "Dismount", layout: "single", dest: "Station Road", routes: [], diagram: "ahead", foot: "CYCLISTS\nDISMOUNT", bike: false, head: "walk" },
    { id: "ends", name: "Cycleway ends", layout: "single", dest: "Cycleway", routes: [], diagram: "none", foot: "CYCLEWAY ENDS\nJOIN THE ROAD", bike: true },
    { id: "lcn", name: "London route (LCN)", layout: "single", dest: "Peckham", routes: [L("LCN 3")], diagram: "ahead", foot: "1 MILE\n6 MINUTES", bike: true },
    { id: "surrey", name: "Surrey Canal Path", layout: "single", dest: "Peckham", routes: [P("Surrey Canal Path")], diagram: "ahead", foot: "SHARED PATH\nGIVE WAY TO WALKERS", bike: false, head: "both" },
    { id: "thames", name: "Thames Path", layout: "single", dest: "Greenwich", routes: [P("Thames Path")], diagram: "ahead", foot: "SHARED PATH\nGIVE WAY TO WALKERS", bike: false, head: "both" },
    { id: "regents", name: "Regent's Canal towpath", layout: "single", dest: "Camden", routes: [P("Regent's Canal")], diagram: "ahead", foot: "TOWPATH\nSLOW DOWN", bike: false, head: "both" },
    { id: "split4", name: "Split: path and LCN", layout: "split", dest: "Burgess Park", routes: [P("Surrey Canal Path")], dest2: "Peckham Rye", routes2: [L("LCN 3"), C("C 9")], icon1: "shared", arrow1: "left", arrow2: "right", foot: "PATH SPLITS\nAHEAD", bike: false },
    { id: "mix", name: "All route types", layout: "single", dest: "Richmond", routes: [C("C 7"), N("NCN 4"), L("LCN 22"), P("Thames Path")], diagram: "ahead", foot: "2 MILES\n12 MINUTES", bike: true },
    { id: "burgess", name: "Burgess Park split", layout: "split", dest: "Burgess Park (On-Road)", routes: [C("C35")], dest2: "Burgess Park (Quiet Route)", routes2: [L("LCN 22")], icon1: "bike", icon2: "bike", arrow1: "ahead", arrow2: "right", foot: "SHARE WITH CARE ON\nSURREY CANAL PATH", bike: false },
    { id: "park", name: "Cycle parking", layout: "single", dest: "Cycle Parking", routes: [], diagram: "parking", foot: "SECURE\n24 HOURS", bike: true },
    { id: "parkahead", name: "Cycle parking ahead", layout: "single", dest: "Cycle Hub", routes: [], diagram: "ahead", foot: "CYCLE PARKING\n100 METRES", bike: true },
    { id: "parkleft", name: "Cycle parking left", layout: "single", dest: "Station", routes: [], diagram: "left", foot: "CYCLE PARKING\n50 METRES", bike: true },
    { id: "parkright", name: "Cycle parking right", layout: "single", dest: "Station", routes: [], diagram: "right", foot: "CYCLE PARKING\n50 METRES", bike: true },
    { id: "parksplit", name: "Parking or route", layout: "split", dest: "Cycle Parking", routes: [], dest2: "Peckham", routes2: [C("C 9")], icon1: "parking", icon2: "bike", arrow1: "left", arrow2: "right", foot: "STATION\nCYCLE HUB", bike: false },
    { id: "stands", name: "Sheffield stands", layout: "single", dest: "Cycle Parking", routes: [], diagram: "sheffield", foot: "SHEFFIELD STANDS", bike: true },
    { id: "stand1", name: "Sheffield stand, large", layout: "single", dest: "Cycle Parking", routes: [], diagram: "sheffield1", foot: "SHEFFIELD STANDS\nHERE", bike: false },
    { id: "standsahead", name: "Stands ahead", layout: "single", dest: "Cycle Stands", routes: [], diagram: "ahead", foot: "SHEFFIELD STANDS\n50 METRES", bike: true },
    { id: "standsplit", name: "Stands or route", layout: "split", dest: "Cycle Stands", routes: [], dest2: "Peckham", routes2: [C("C 9")], icon1: "sheffield", icon2: "bike", arrow1: "left", arrow2: "right", foot: "SHEFFIELD STANDS\nAHEAD", bike: false },
    { id: "standsright", name: "Route ahead, stands right", layout: "split", dest: "Peckham", routes: [C("C 9")], dest2: "Cycle Stands", routes2: [], icon1: "bike", icon2: "sheffield", arrow1: "ahead", arrow2: "right", foot: "SHEFFIELD STANDS\nON THE RIGHT", bike: false },
    { id: "side1", name: "Cross a side road", layout: "single", dest: "Deptford High St", routes: [C("C 4")], diagram: "junctions", jn: 1, jside: "left", jthen: "ahead", foot: "CROSS SIDE ROAD\nWITH CARE", bike: true },
    { id: "side2r", name: "Two roads, then right", layout: "single", dest: "Cycleway", routes: [C("C 4")], diagram: "junctions", jn: 2, jside: "left", jthen: "right", foot: "CROSS SIDE ROADS\nTHEN TURN RIGHT", bike: true },
    { id: "side3", name: "Three roads, both sides", layout: "single", dest: "Peckham", routes: [C("C 9")], diagram: "junctions", jn: 3, jside: "both", jthen: "ahead", foot: "GIVE WAY AT\nSIDE ROADS", bike: false },
    { id: "bearright", name: "Bear right", layout: "single", dest: "Kingston", routes: [C("C 31")], diagram: "bearright", foot: "BEAR RIGHT\nAHEAD", bike: true },
    { id: "bearleft", name: "Bear left", layout: "single", dest: "Wimbledon", routes: [C("C 22")], diagram: "bearleft", foot: "BEAR LEFT\nAHEAD", bike: true },
    { id: "crossR", name: "Crossing, shifts right", layout: "single", dest: "New Malden", routes: [C("C 31")], diagram: "staggerR", foot: "CYCLISTS USE\nCROSSING", bike: true },
    { id: "zebra", name: "Zebra crossing", layout: "single", dest: "Dulwich", routes: [C("C 9")], diagram: "straight", mark: "zebra", foot: "GIVE WAY TO\nWALKERS", bike: true },
    { id: "signal", name: "Signal crossing", layout: "single", dest: "Peckham", routes: [C("C 9")], diagram: "stagger", mark: "signal", foot: "WAIT FOR\nSIGNAL", bike: true }
  ];

  var STYLE = {
    c: { fill: "#8bd21e", text: "#101418", line: false },
    n: { fill: "#d4202c", text: "#ffffff", line: true },
    l: { fill: "#07368a", text: "#ffffff", line: true },
    p: { fill: "#1f8a3b", text: "#ffffff", line: true }
  };
  var PREFIX = { n: "NCN ", l: "LCN " };
  var PH = { c: "C 31", n: "NCN 4", l: "LCN 22", p: "Surrey Canal Path" };

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /* ---------- pictograms ---------- */
  function cyclist(cx, cy, s, col) {
    var g = '<g transform="translate(' + cx + ' ' + cy + ') scale(' + s + ')" fill="none" stroke="' + col + '" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">';
    g += '<circle cx="-30" cy="22" r="18"/><circle cx="30" cy="22" r="18"/>';
    g += '<path d="M-30 22 L-6 22 L-14 -4 L-30 22 M-14 -4 L20 -6 L-6 22 M20 -6 L30 22 M-18 -6 H-9 M20 -6 L18 -12 M12 -12 H24"/>';
    g += '<g stroke-width="7"><path d="M-12 -10 L6 -32 M6 -32 L22 -12 M-12 -10 L6 6 L-4 24"/></g>';
    g += '<circle cx="10" cy="-44" r="8.5" fill="' + col + '" stroke="none"/>';
    g += '</g>';
    return g;
  }

  function walker(cx, cy, s, col) {
    var g = '<g transform="translate(' + cx + ' ' + cy + ') scale(' + s + ')" fill="none" stroke="' + col + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">';
    g += '<path d="M2 -26 L-2 6 M-2 6 L-16 36 M-2 6 L12 22 L14 36 M2 -22 L-14 -4 M2 -22 L16 -6"/>';
    g += '<circle cx="4" cy="-40" r="9" fill="' + col + '" stroke="none"/>';
    g += '</g>';
    return g;
  }

  function header(kind) {
    var ink = "#101418";
    if (kind === "walk") return walker(150, 80, 1.05, ink);
    if (kind === "both") return walker(88, 80, 0.95, ink) + cyclist(200, 76, 0.82, ink);
    return cyclist(150, 74, 1.0, ink);
  }

  function smallBike(cx, cy, s, col) {
    var g = '<g transform="translate(' + cx + ' ' + cy + ') scale(' + s + ')" fill="none" stroke="' + col + '" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">';
    g += '<circle cx="-30" cy="22" r="18"/><circle cx="30" cy="22" r="18"/>';
    g += '<path d="M-30 22 L-6 22 L-14 -4 L-30 22 M-14 -4 L20 -6 L-6 22 M20 -6 L30 22 M-18 -6 H-9 M20 -6 L18 -12 M12 -12 H24"/>';
    g += '</g>';
    return g;
  }

  function diagram(kind, mark, opts) {
    mark = mark || "dashes";
    var a = 'fill="none" stroke="#ffffff" stroke-linecap="butt" stroke-linejoin="miter"';
    var head = function (pts) { return '<polygon points="' + pts + '" fill="#ffffff"/>'; };
    var roads = '<g stroke="#ffffff" stroke-width="2.5"><line x1="24" y1="304" x2="276" y2="304"/><line x1="24" y1="352" x2="276" y2="352"/></g>';
    var dashes = '<g stroke="#ffffff" stroke-width="2.5" stroke-dasharray="5 4"><line x1="70" y1="306" x2="70" y2="350"/><line x1="90" y1="306" x2="90" y2="350"/></g>';
    if (kind === "sheffield") {
      var u = function (x) {
        return '<path d="M' + (x - 22) + ' 352 V316 A22 22 0 0 1 ' + (x + 22) + ' 316 V352" fill="none" stroke="#ffffff" stroke-width="8"/>';
      };
      return u(95) + u(150) + u(205) + '<line x1="50" y1="352" x2="250" y2="352" stroke="#ffffff" stroke-width="3"/>';
    }
    if (kind === "sheffield1") {
      return '<g transform="translate(150 322) scale(2.2)"><path d="M-22 30 V-8 A22 22 0 0 1 22 -8 V30" fill="none" stroke="#ffffff" stroke-width="5"/><line x1="-40" y1="30" x2="40" y2="30" stroke="#ffffff" stroke-width="2"/></g>';
    }
    if (kind === "parking") {
      return '<rect x="108" y="256" width="84" height="84" rx="8" fill="#ffffff"/>' +
        '<text x="150" y="324" text-anchor="middle" font-size="76" font-weight="700" fill="#0b57d6">P</text>';
    }
    var marks = function (x) {
      if (mark === "none") return "";
      if (mark === "zebra") {
        var z = "";
        for (var i = 0; i < 5; i++) z += '<rect x="' + (x - 30 + i * 12) + '" y="308" width="8" height="40" fill="#ffffff"/>';
        return z;
      }
      if (mark === "signal") {
        return '<rect x="' + (x - 12) + '" y="298" width="24" height="60" rx="5" fill="#0b57d6" stroke="#ffffff" stroke-width="2.5"/>' +
          '<circle cx="' + x + '" cy="313" r="6" fill="#d4202c"/><circle cx="' + x + '" cy="328" r="6" fill="#f5a300"/><circle cx="' + x + '" cy="343" r="6" fill="#8bd21e"/>';
      }
      return '<g stroke="#ffffff" stroke-width="2.5" stroke-dasharray="5 4"><line x1="' + (x - 10) + '" y1="306" x2="' + (x - 10) + '" y2="350"/><line x1="' + (x + 10) + '" y1="306" x2="' + (x + 10) + '" y2="350"/></g>';
    };
    if (kind === "junctions") {
      var n = Math.max(1, Math.min(3, +(opts && opts.jn) || 1));
      var side = (opts && opts.jside) || "left";
      var then = (opts && opts.jthen) || "ahead";
      var ys = n === 1 ? [346] : n === 2 ? [326, 364] : [312, 344, 376];
      var x1 = side === "right" ? 150 : 30, x2 = side === "left" ? 150 : 270;
      var js = "";
      ys.forEach(function (y) {
        js += '<rect x="' + x1 + '" y="' + (y - 9) + '" width="' + (x2 - x1) + '" height="18" fill="#ffffff" fill-opacity="0.22"/>' +
          '<line x1="' + x1 + '" y1="' + (y - 9) + '" x2="' + x2 + '" y2="' + (y - 9) + '" stroke="#ffffff" stroke-width="2"/>' +
          '<line x1="' + x1 + '" y1="' + (y + 9) + '" x2="' + x2 + '" y2="' + (y + 9) + '" stroke="#ffffff" stroke-width="2"/>';
      });
      if (then === "left") js += '<path d="M150 392 V272 H112" ' + a + ' stroke-width="8"/>' + head("70,272 112,242 112,302");
      else if (then === "right") js += '<path d="M150 392 V272 H188" ' + a + ' stroke-width="8"/>' + head("230,272 188,242 188,302");
      else js += '<path d="M150 392 V290" ' + a + ' stroke-width="8"/>' + head("150,252 120,296 180,296");
      return js;
    }
    if (kind === "bearright") return '<path d="M126 392 V330 L168 290" ' + a + ' stroke-width="14"/>' + head("201,258 193,308 151,264");
    if (kind === "bearleft") return '<path d="M174 392 V330 L132 290" ' + a + ' stroke-width="14"/>' + head("99,258 107,308 149,264");
    if (kind === "stagger") return roads + marks(75) + '<path d="M164 252 V288 H110 V368 H164 V392" ' + a + ' stroke-width="8"/>';
    if (kind === "staggerR") return roads + marks(225) + '<path d="M136 252 V288 H190 V368 H136 V392" ' + a + ' stroke-width="8"/>';
    if (kind === "straight") return roads + marks(75) + '<path d="M150 252 V392" ' + a + ' stroke-width="8"/>';
    if (kind === "ahead") return '<path d="M150 392 V290" ' + a + ' stroke-width="14"/>' + head("150,252 118,296 182,296");
    if (kind === "left") return '<path d="M182 392 V320 H120" ' + a + ' stroke-width="14"/>' + head("84,320 124,288 124,352");
    if (kind === "right") return '<path d="M118 392 V320 H180" ' + a + ' stroke-width="14"/>' + head("216,320 176,288 176,352");
    if (kind === "fork") {
      return '<path d="M150 392 V340 H108 V304 M150 340 H192 V304" ' + a + ' stroke-width="12"/>' +
        head("108,264 80,306 136,306") + head("192,264 164,306 220,306");
    }
    if (kind === "uturn") {
      return '<path d="M190 392 V312 A40 40 0 0 0 110 312 V340" ' + a + ' stroke-width="12"/>' + head("110,378 82,338 138,338");
    }
    return "";
  }

  /* ---------- route badges ---------- */
  function labelOf(r) {
    var c = String(r.code || "").trim();
    if (!c) return "";
    if (PREFIX[r.t] && /^\d+$/.test(c)) c = PREFIX[r.t] + c;
    return c;
  }
  function usable(list, max) {
    return (list || []).map(function (r) { return { t: r.t, l: labelOf(r) }; })
      .filter(function (r) { return r.l; }).slice(0, max);
  }
  function badgeW(r, fs) { return Math.max(64, r.l.length * fs * 0.64 + 26); }
  function badge(x, y, w, h, fs, r) {
    var st = STYLE[r.t] || STYLE.c;
    var s = '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + w.toFixed(1) + '" height="' + h + '" rx="5" fill="' + st.fill + '"' +
      (st.line ? ' stroke="#ffffff" stroke-width="2.5"' : "") + "/>";
    s += '<text x="' + (x + w / 2).toFixed(1) + '" y="' + (y + h / 2 + fs * 0.36).toFixed(1) + '" text-anchor="middle" font-size="' + fs + '" font-weight="700" fill="' + st.text + '" letter-spacing="0.8">' + esc(r.l) + "</text>";
    return s;
  }

  function splitName(name) {
    var n = name.trim();
    if (n.length <= 10 || n.indexOf(" ") < 0) return [n];
    var mid = n.length / 2, best = -1, bd = 999;
    for (var i = 0; i < n.length; i++) {
      if (n[i] === " " && Math.abs(i - mid) < bd) { bd = Math.abs(i - mid); best = i; }
    }
    return [n.slice(0, best), n.slice(best + 1)];
  }

  function column(cx, name, routes, arrow, icon) {
    var out = "";
    var lines = splitName(name || "");
    var longest = lines.reduce(function (m, l) { return Math.max(m, l.length); }, 1);
    var fs = Math.max(14, Math.min(24, 124 / longest / 0.58));
    if (name && name.trim()) {
      if (lines.length === 1) {
        out += '<text x="' + cx + '" y="188" text-anchor="middle" font-size="' + fs.toFixed(1) + '" font-weight="600" fill="#ffffff" letter-spacing="0.3">' + esc(lines[0]) + "</text>";
      } else {
        out += '<text x="' + cx + '" y="172" text-anchor="middle" font-size="' + fs.toFixed(1) + '" font-weight="600" fill="#ffffff" letter-spacing="0.3">' + esc(lines[0]) + "</text>";
        out += '<text x="' + cx + '" y="' + (172 + fs * 1.1).toFixed(1) + '" text-anchor="middle" font-size="' + fs.toFixed(1) + '" font-weight="600" fill="#ffffff" letter-spacing="0.3">' + esc(lines[1]) + "</text>";
      }
    }
    var rs = usable(routes, 3);
    rs.forEach(function (r, i) {
      var bfs = Math.max(9, Math.min(22, 112 / r.l.length / 0.64));
      var w = Math.min(128, badgeW(r, bfs));
      out += badge(cx - w / 2, 214 + i * 42, w, 34, bfs, r);
    });
    if (icon && icon !== "none" && rs.length <= 2) {
      var endY = rs.length ? 214 + rs.length * 42 - 8 : 206;
      var mid = (endY + 366) / 2;
      var white = "#ffffff";
      if (icon === "shared") {
        out += walker(cx - 40, mid + 3.5, 0.55, white) + smallBike(cx + 20, mid - 8.5, 0.62, white);
      } else if (icon === "sheffield") {
        out += '<g transform="translate(' + cx + ' ' + mid + ') scale(1.1)"><path d="M-22 30 V-8 A22 22 0 0 1 22 -8 V30" fill="none" stroke="#ffffff" stroke-width="5"/><line x1="-36" y1="30" x2="36" y2="30" stroke="#ffffff" stroke-width="2.5"/></g>';
      } else if (icon === "parking") {
        out += '<rect x="' + (cx - 28) + '" y="' + (mid - 28) + '" width="56" height="56" rx="6" fill="#ffffff"/>' +
          '<text x="' + cx + '" y="' + (mid + 17) + '" text-anchor="middle" font-size="50" font-weight="700" fill="#0b57d6">P</text>';
      } else {
        out += smallBike(cx, mid - 13, 0.95, white);
      }
    }
    if (arrow && arrow !== "none") {
      out += '<g transform="translate(' + cx + ' 412) scale(0.55) translate(-150 -322)">' + diagram(arrow) + "</g>";
    }
    return out;
  }

  /* ---------- sign ---------- */
  function signSVG(d) {
    var out = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 600" role="img" aria-label="Cycle route sign: ' + esc(d.dest || "") + (d.layout === "split" ? " and " + esc(d.dest2 || "") : "") + '" font-family="Overpass, Helvetica, Arial, sans-serif">';
    out += '<rect x="2" y="2" width="296" height="596" rx="14" fill="#ffffff"/>';
    out += '<path d="M8 22 Q8 8 22 8 H278 Q292 8 292 22 V128 H8 Z" fill="#8bd21e"/>';
    out += header(d.head || "cycle");
    out += '<rect x="8" y="136" width="284" height="338" fill="#0b57d6"/>';

    if (d.layout === "split") {
      out += '<rect x="148.5" y="152" width="3" height="308" fill="#ffffff"/>';
      out += column(79, d.dest || "", d.routes, d.arrow1, d.icon1 === undefined ? "bike" : d.icon1);
      out += column(221, d.dest2 || "", d.routes2, d.arrow2, d.icon2 === undefined ? "bike" : d.icon2);
    } else {
      var dest = (d.dest || "").trim();
      var destSize = Math.max(16, Math.min(34, 250 / Math.max(dest.length, 1) / 0.56));
      if (dest) out += '<text x="150" y="' + (176 + (34 - destSize) / 4).toFixed(1) + '" text-anchor="middle" font-size="' + destSize.toFixed(1) + '" font-weight="600" fill="#ffffff" letter-spacing="0.5">' + esc(dest) + "</text>";
      var rs = usable(d.routes, 4), fs = 26, h = 40;
      if (rs.length) {
        var ws = rs.map(function (r) { return badgeW(r, fs); });
        var total = ws.reduce(function (a, b) { return a + b; }, 0) + 10 * (rs.length - 1);
        var k = Math.min(1, 268 / total);
        out += '<g transform="translate(150 216) scale(' + k.toFixed(3) + ') translate(-150 -216)">';
        var x = 150 - total / 2;
        rs.forEach(function (r, i) { out += badge(x, 196, ws[i], h, fs, r); x += ws[i] + 10; });
        out += "</g>";
      }
      out += diagram(d.diagram, d.mark, d);
      if (d.bike && d.diagram !== "none") out += smallBike(150, (d.diagram === "parking" || d.diagram === "sheffield") ? 396 : 418, 0.9, "#ffffff");
      if (d.bike && d.diagram === "none") out += smallBike(150, 310, 2.0, "#ffffff");
    }

    var lines = String(d.foot || "").toUpperCase().split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean).slice(0, 3);
    out += '<path d="M8 482 H292 V578 Q292 592 278 592 H22 Q8 592 8 578 Z" fill="#0b57d6"/>';
    var n = lines.length || 1;
    var rowH = n === 1 ? 0 : n === 2 ? 38 : 32;
    var start = 537 - ((n - 1) * rowH) / 2 + 10;
    lines.forEach(function (l, i) {
      var fs2 = Math.max(14, Math.min(31, 260 / Math.max(l.length, 1) / 0.68));
      out += '<text x="150" y="' + (start + i * rowH).toFixed(1) + '" text-anchor="middle" font-size="' + fs2.toFixed(1) + '" font-weight="600" fill="#ffffff" letter-spacing="1.4">' + esc(l) + "</text>";
    });
    out += '<rect x="8" y="128" width="284" height="8" fill="#ffffff"/>';
    out += '<rect x="8" y="474" width="284" height="8" fill="#ffffff"/>';
    out += "</svg>";
    return out;
  }

  var WORDING = [
    "CYCLISTS USE\nCROSSING", "CYCLISTS AND WALKERS\nUSE CROSSING", "CYCLISTS\nDISMOUNT", "WAIT FOR\nSIGNAL",
    "GIVE WAY TO\nWALKERS", "CYCLISTS GIVE WAY\nTO TRAFFIC", "CROSS IN\nTWO STAGES",
    "BEAR RIGHT\nAHEAD", "BEAR LEFT\nAHEAD", "KEEP LEFT", "KEEP RIGHT",
    "SHARE WITH CARE", "SHEFFIELD STANDS\nAHEAD", "DISMOUNT\nIF BUSY",
    "CROSS SIDE ROAD\nWITH CARE", "CROSS SIDE ROADS\nTHEN TURN RIGHT", "CROSS SIDE ROADS\nTHEN TURN LEFT", "GIVE WAY AT\nSIDE ROADS"
  ];
  return { PRESETS: PRESETS, WORDING: WORDING, svg: signSVG, bike: smallBike, walker: walker };
})();
