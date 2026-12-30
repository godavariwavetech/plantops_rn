window.PLANTOPS_STANDALONE=true;
'use strict';
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function _createForOfIteratorHelperLoose(r, e) { var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (t) return (t = t.call(r)).next.bind(t); if (Array.isArray(r) || (t = _unsupportedIterableToArray(r)) || e && r && "number" == typeof r.length) { t && (r = t); var o = 0; return function () { return o >= r.length ? { done: !0 } : { done: !1, value: r[o++] }; }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
var KEY = 'plantops-suite-v1';
var $ = function $(s) {
  return document.querySelector(s);
};
var pad = function pad(n, l) {
  if (l === void 0) {
    l = 2;
  }
  return String(n).padStart(l, '0');
};
var isoD = function isoD(d) {
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
};
var T = isoD(new Date());
var dAdd = function dAdd(s, n) {
  var d = new Date(s + 'T00:00:00');
  d.setDate(d.getDate() + n);
  return isoD(d);
};
var dDiff = function dDiff(a, b) {
  return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5);
};
var rng = function rng(seed) {
  return function () {
    return (seed = seed * 1664525 + 1013904223 >>> 0) / 4294967296;
  };
};
var inr = function inr(n) {
  return '₹' + Math.round(n || 0).toLocaleString('en-IN');
};
var inrS = function inrS(n) {
  n = n || 0;
  var a = Math.abs(n);
  return a >= 1e7 ? '₹' + (n / 1e7).toFixed(2) + ' Cr' : a >= 1e5 ? '₹' + (n / 1e5).toFixed(2) + ' L' : inr(n);
};
var num = function num(n, d) {
  if (d === void 0) {
    d = 0;
  }
  return (+n || 0).toLocaleString('en-IN', {
    maximumFractionDigits: d
  });
};
var fd = function fd(s) {
  return s ? new Date(s + 'T00:00:00').toLocaleDateString('en-IN', s.slice(0, 4) === T.slice(0, 4) ? {
    day: 'numeric',
    month: 'short'
  } : {
    day: 'numeric',
    month: 'short',
    year: '2-digit'
  }) : '—';
};
var fdw = function fdw(s) {
  return new Date(s + 'T00:00:00').toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short'
  });
};
var rel = function rel(s) {
  var n = dDiff(T, s);
  return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n === -1 ? 'Yesterday' : n < 0 ? -n + ' days ago' : 'In ' + n + ' days';
};
var nowS = function nowS() {
  var d = new Date();
  return isoD(d) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
};
var ft = function ft(s) {
  var d = new Date(s);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short'
  }) + ', ' + d.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit'
  });
};
var esc = function esc(s) {
  return String(s != null ? s : '').replace(/[&<>"']/g, function (c) {
    return {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[c];
  });
};
var sum = function sum(a, f) {
  return a.reduce(function (x, y) {
    return x + (f ? f(y) : y);
  }, 0);
};
var r6 = function r6(n) {
  return Math.round(n * 1e6) / 1e6;
};
var pct = function pct(a, b) {
  return b ? Math.round(a / b * 100) : 0;
};
var first = function first(n) {
  return String(n).split(' ').find(function (p) {
    return p.length > 2 && !p.endsWith('.');
  }) || n;
};
function hav(a, b, c, d) {
  var R = 6371e3,
    t = Math.PI / 180,
    x = (c - a) * t,
    y = (d - b) * t,
    h = Math.pow(Math.sin(x / 2), 2) + Math.cos(a * t) * Math.cos(c * t) * Math.pow(Math.sin(y / 2), 2);
  return 2 * R * Math.asin(Math.sqrt(h));
}
var ACTS = ['Watering', 'Fertigation', 'Foliar Spray', 'Weeding', 'Planting', 'Manure', 'Harvest', 'Other'];
var AICON = {
  Watering: '💧',
  Fertigation: '🧪',
  'Foliar Spray': '🌫️',
  Weeding: '🌿',
  Planting: '🌱',
  Manure: '🟤',
  Harvest: '🧺',
  Other: '⚙️'
};
var TE = {
  Watering: 'నీరు పెట్టడం',
  Fertigation: 'ఎరువు వేయడం',
  'Foliar Spray': 'పిచికారీ',
  Weeding: 'కలుపు తీత',
  Planting: 'నాటడం',
  Manure: 'పశువుల ఎరువు',
  Harvest: 'కోత',
  Other: 'ఇతర పని'
};
var JST = ['Assigned', 'Accepted', 'In Progress', 'Submitted', 'Approved'];
var PO_LIMIT = 50000;
var PRODUCE_OF = {
  'Oil Palm': 'Oil Palm FFB'
};
var ROLE_N = {
  owner: 'Owner · Super Admin',
  program: 'Program Manager',
  supervisor: 'Field Supervisor',
  field: 'Field Associate',
  store: 'Purchase & Store Manager'
};
var SOST = ['Order', 'Allocated', 'Dispatched', 'Delivered', 'Invoiced'];
var S;
var APP = null;
var find = function find(a, id) {
  return a.find(function (x) {
    return x.id === id;
  });
};
var site = function site(id) {
    return find(S.sites, id);
  },
  unit = function unit(id) {
    return find(S.units, id);
  },
  prod = function prod(id) {
    return find(S.products, id);
  },
  whs = function whs(id) {
    return find(S.whs, id);
  },
  lab = function lab(id) {
    return find(S.labour, id);
  },
  usr = function usr(id) {
    return find(S.users, id);
  },
  job = function job(id) {
    return find(S.jobs, id);
  },
  opOf = function opOf(id) {
    return find(S.ops, id);
  },
  tpl = function tpl(id) {
    return find(S.templates, id);
  },
  prg = function prg(id) {
    return find(S.programs, id);
  },
  mrOf = function mrOf(id) {
    return find(S.mrs, id);
  },
  supp = function supp(id) {
    return find(S.suppliers, id);
  },
  cust = function cust(id) {
    return find(S.customers, id);
  };
var prodByName = function prodByName(n) {
  return S.products.find(function (p) {
    return p.name === n;
  });
};
var uLabel = function uLabel(id) {
  var u = unit(id);
  return u ? u.code : '—';
};
var sName = function sName(id) {
  var s = site(id);
  return s ? s.name : '—';
};
var sShort = function sShort(id) {
  var s = site(id);
  return s ? s.name.split(' ')[0] : '—';
};
var where = function where(sid, uid) {
  return sShort(sid) + ' · ' + uLabel(uid);
};
function unitsAt(sid, d) {
  return S.units.filter(function (u) {
    return u.site === sid && u.from <= d && (!u.to || u.to >= d);
  });
}
function leafAt(sid, d) {
  var us = unitsAt(sid, d);
  return us.filter(function (u) {
    return !us.some(function (c) {
      return c.parent === u.id;
    });
  });
}
var siteStore = function siteStore(sid) {
  return (S.whs.find(function (w) {
    return w.site === sid;
  }) || {
    id: 'W0'
  }).id;
};
var supervisorOf = function supervisorOf(sid) {
  return S.users.find(function (u) {
    return u.role === 'supervisor' && u.sites !== '*' && u.sites.includes(sid);
  });
};
var fasOf = function fasOf(sid) {
  return S.users.filter(function (u) {
    return u.role === 'field' && u.sites.includes(sid);
  });
};
var me = function me() {
  return usr(S.me[APP]) || S.users[0];
};
var myName = function myName() {
  return me().name;
};
function scopeSites() {
  var u = me();
  return u.sites === '*' ? S.sites : S.sites.filter(function (s) {
    return u.sites.includes(s.id);
  });
}
var scopeIds = function scopeIds() {
  return new Set(scopeSites().map(function (s) {
    return s.id;
  }));
};
var progOf = function progOf(uid) {
  return S.programs.find(function (p) {
    return p.unit === uid && p.status === 'Active';
  });
};
var tplDur = function tplDur(t) {
  return Math.max.apply(Math, t.steps.map(function (s) {
    return s.until || s.d;
  }));
};
function audit(action, ref, detail) {
  S.audit.unshift({
    t: nowS(),
    app: APP,
    user: myName(),
    action: action,
    ref: ref,
    detail: detail || ''
  });
}
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch (e) {}
}
function load() {
  try {
    var r = localStorage.getItem(KEY);
    if (r) {
      var o = JSON.parse(r);
      if (o && o.v === 1) {
        S = o;
        return;
      }
    }
  } catch (e) {}
  seed();
  save();
}
function fq(q, p) {
  var pr = typeof p === 'string' ? prod(p) : p;
  if (!pr) return num(q);
  var dec = ['kg', 'L'].includes(pr.uom) && Math.abs(q % 1) > 1e-9 ? 2 : 0;
  return num(q, dec) + ' ' + pr.uom;
}
var expFor = function expFor(p, d) {
  return ['Pesticides', 'PGR', 'Biological'].includes(prod(p).cat) ? dAdd(d, 540) : null;
};
function plan(p, w, q) {
  var ls = S.layers.filter(function (l) {
    return l.p === p && l.w === w && l.rem > 1e-9;
  }).sort(function (a, b) {
    return a.d < b.d ? -1 : a.d > b.d ? 1 : a.seq - b.seq;
  });
  var need = +q;
  var rows = [];
  for (var _iterator = _createForOfIteratorHelperLoose(ls), _step; !(_step = _iterator()).done;) {
    var l = _step.value;
    if (need <= 1e-9) break;
    var t = Math.min(need, l.rem);
    rows.push({
      l: l,
      q: r6(t),
      c: l.c
    });
    need = r6(need - t);
  }
  return {
    rows: rows,
    short: need > 1e-9 ? need : 0,
    cost: sum(rows, function (r) {
      return r.q * r.c;
    })
  };
}
function addLayer(p, w, q, c, d, ref, o) {
  if (o === void 0) {
    o = {};
  }
  var l = {
    id: 'L' + ++S.seq,
    seq: S.seq,
    p: p,
    w: w,
    q: +q,
    rem: +q,
    c: +c,
    d: o.fd || d,
    rd: d,
    ref: ref,
    exp: o.exp || null
  };
  S.layers.push(l);
  return l;
}
function addTx(type, o) {
  var t = _extends({
    id: 'TX' + ++S.seq,
    type: type
  }, o, {
    by: o.by || myName()
  });
  S.txns.unshift(t);
  return t;
}
function issue(p, w, q, d, ref, note, type, by) {
  if (type === void 0) {
    type = 'Issue';
  }
  var pl = plan(p, w, q);
  if (pl.short) throw new Error("Only " + fq(+q - pl.short, p) + " of " + prod(p).name + " in " + whs(w).name);
  pl.rows.forEach(function (r) {
    return r.l.rem = r6(r.l.rem - r.q);
  });
  return addTx(type, {
    d: d,
    p: p,
    qty: +q,
    from: w,
    cost: pl.cost,
    alloc: pl.rows.map(function (r) {
      return {
        l: r.l.id,
        q: r.q,
        c: r.c,
        ld: r.l.d
      };
    }),
    ref: ref,
    note: note,
    by: by
  });
}
function transfer(p, from, to, q, d, ref, note, by) {
  var pl = plan(p, from, q);
  if (pl.short) throw new Error("Only " + fq(+q - pl.short, p) + " available in " + whs(from).name);
  pl.rows.forEach(function (r) {
    r.l.rem = r6(r.l.rem - r.q);
    addLayer(p, to, r.q, r.c, d, 'TRF ' + r.l.id, {
      fd: r.l.d,
      exp: r.l.exp
    });
  });
  return addTx('Transfer', {
    d: d,
    p: p,
    qty: +q,
    from: from,
    to: to,
    cost: pl.cost,
    alloc: pl.rows.map(function (r) {
      return {
        l: r.l.id,
        q: r.q,
        c: r.c,
        ld: r.l.d
      };
    }),
    ref: ref,
    note: note,
    by: by
  });
}
function receipt(p, w, q, c, d, ref, type, o) {
  if (type === void 0) {
    type = 'Receipt';
  }
  if (o === void 0) {
    o = {};
  }
  addLayer(p, w, q, c, d, ref, {
    exp: o.exp,
    fd: o.fd
  });
  return addTx(type, {
    d: d,
    p: p,
    qty: +q,
    to: w,
    cost: q * c,
    ref: ref,
    note: o.note,
    by: o.by,
    site: o.site
  });
}
var inW = function inW(l, ws) {
  return ws === 'all' || (ws instanceof Set ? ws.has(l.w) : l.w === ws);
};
function onHand(p, ws) {
  if (ws === void 0) {
    ws = 'all';
  }
  return r6(sum(S.layers.filter(function (l) {
    return l.p === p && inW(l, ws);
  }), function (l) {
    return l.rem;
  }));
}
function stockVal(p, ws) {
  if (ws === void 0) {
    ws = 'all';
  }
  return sum(S.layers.filter(function (l) {
    return (!p || l.p === p) && inW(l, ws);
  }), function (l) {
    return l.rem * l.c;
  });
}
function reserved(p, w, except) {
  return sum(S.sos.filter(function (s) {
    return s.p === p && s.w === w && s.stage === 'Allocated' && s.id !== except;
  }), function (s) {
    return s.qty;
  });
}
var lowStock = function lowStock() {
  return S.products.filter(function (p) {
    return p.reorder > 0 && onHand(p.id) < p.reorder;
  });
};
var expiring = function expiring() {
  return S.layers.filter(function (l) {
    return l.rem > 1e-9 && l.exp && l.exp <= dAdd(T, 45);
  });
};
var dayRate = function dayRate(l) {
  return l.type === 'Monthly' ? l.rate / 26 : l.rate;
};
var attOf = function attOf(d, w) {
  return S.att.find(function (a) {
    return a.d === d && a.w === w;
  });
};
var availH = function availH(a) {
  return a ? a.st === 'P' ? 8 : a.st === 'H' ? 4 : 0 : 0;
};
var dayCost = function dayCost(a) {
  return a && a.st !== 'A' ? dayRate(lab(a.w)) * (a.st === 'H' ? .5 : 1) : 0;
};
var hrsUsed = function hrsUsed(d, w) {
  return sum(S.alloc.filter(function (x) {
    return x.d === d && x.w === w;
  }), function (x) {
    return x.hrs;
  });
};
function allocCost(al) {
  var a = attOf(al.d, al.w),
    h = availH(a);
  return h ? dayCost(a) * al.hrs / h : 0;
}
function genOps(pg) {
  var t = tpl(pg.tpl),
    u = unit(pg.unit),
    out = [];
  t.steps.forEach(function (s) {
    var days = [];
    if (s.every) for (var d = s.d; d <= s.until; d += s.every) days.push(d);else days.push(s.d);
    days.forEach(function (day) {
      var p = s.p ? prod(s.p) : null;
      var qty = 0;
      if (p && s.rate) {
        qty = s.rate * u.area;
        qty = ['nos', 'roll', 'pkt'].includes(p.uom) ? Math.ceil(qty) : qty < 10 ? Math.round(qty * 100) / 100 : Math.round(qty * 10) / 10;
      }
      out.push({
        id: 'OP' + ++S.seq,
        prog: pg.id,
        site: u.site,
        unit: u.id,
        d: dAdd(pg.start, day),
        day: day,
        act: s.act,
        title: s.title,
        p: s.p || null,
        qty: qty,
        rate: s.rate || 0,
        note: s.note || '',
        job: null
      });
    });
  });
  return out;
}
var sortOps = function sortOps() {
  return S.ops.sort(function (a, b) {
    return a.d < b.d ? -1 : a.d > b.d ? 1 : 0;
  });
};
function applyProgram(tid, uid, start, by) {
  var _S$ops;
  var u = unit(uid);
  S.programs.filter(function (p) {
    return p.unit === uid && p.status === 'Active';
  }).forEach(function (p) {
    p.status = 'Replaced';
    p.ended = T;
    S.ops = S.ops.filter(function (o) {
      return !(o.prog === p.id && o.d >= T && !o.job);
    });
  });
  var pg = {
    id: 'PG' + ++S.seq,
    tpl: tid,
    unit: uid,
    site: u.site,
    start: start,
    status: 'Active',
    by: by,
    at: nowS()
  };
  S.programs.push(pg);
  var ops = genOps(pg).filter(function (o) {
    return o.d >= T;
  });
  (_S$ops = S.ops).push.apply(_S$ops, ops);
  sortOps();
  return {
    pg: pg,
    ops: ops
  };
}
function opState(o) {
  if (o.skip) return 'Skipped';
  if (o.hist) return 'Done';
  var j = o.job && job(o.job);
  if (j) return j.st === 'Approved' ? 'Done' : 'In work';
  if (o.d < T) return 'Overdue';
  if (o.d === T) return 'Due today';
  return 'Planned';
}
var stCls = function stCls(s) {
  return {
    Planned: 'Planned',
    'Due today': 'Due',
    Overdue: 'Overdue',
    Done: 'Done',
    'In work': 'Work',
    Skipped: 'Skipped'
  }[s];
};
function mkJob(o) {
  var j = _extends({
    id: 'JB-' + (S.jobs.length + 1001),
    op: null,
    crew: 3,
    prio: 'Normal',
    mat: null,
    mr: null,
    h: [],
    inst: ''
  }, o, {
    st: 'Assigned'
  });
  delete j.at;
  j.h.push({
    st: 'Assigned',
    by: o.sv,
    at: o.at || nowS()
  });
  S.jobs.push(j);
  if (j.op) opOf(j.op).job = j.id;
  return j;
}
function jobStep(j, st, by, note, at) {
  j.st = st;
  j.h.push({
    st: st,
    by: by,
    at: at || nowS(),
    note: note || ''
  });
}
function requestMR(j, qty, by, at) {
  var m = {
    id: 'MR-' + pad(S.mrs.length + 1, 4),
    job: j.id,
    site: j.site,
    w: siteStore(j.site),
    p: j.mat.p,
    qty: +qty,
    st: 'Requested',
    by: by,
    at: at || nowS(),
    iss: 0,
    ret: 0
  };
  S.mrs.unshift(m);
  j.mr = m.id;
  return m;
}
function issueMR(m, w, qty, d, by) {
  var j = job(m.job);
  var tx = issue(m.p, w, qty, d || T, m.id, j.act + " \xB7 " + where(m.site, j.unit) + " \xB7 " + j.id, 'Issue', by);
  tx.site = m.site;
  m.st = 'Issued';
  m.iss = +qty;
  m.w = w;
  m.tx = tx.id;
  m.issuedBy = by || myName();
  m.issuedAt = d ? d + 'T08:20:00' : nowS();
  return tx;
}
function returnToStore(m, q, by) {
  var tx = S.txns.find(function (t) {
    return t.id === m.tx;
  });
  var avg = tx.cost / tx.qty;
  var t = receipt(m.p, m.w, q, avg, T, m.id, 'Field Return', {
    fd: tx.alloc[0].ld,
    by: by,
    site: m.site,
    note: 'Unused material returned from ' + m.job
  });
  m.ret = r6((m.ret || 0) + q);
  return t;
}
function mkHarvest(o) {
  var u = unit(o.unit),
    pr = prodByName(PRODUCE_OF[u.crop] || u.crop);
  var h = _extends({
    id: 'HV-' + pad(S.harvests.length + 1, 4),
    crop: u.crop,
    p: pr.id,
    st: 'Pending',
    w: siteStore(u.site)
  }, o);
  h.rej = r6(h.qty - h.acc);
  S.harvests.unshift(h);
  return h;
}
function receiveHarvest(h, acc, by, d) {
  h.acc = +acc;
  h.rej = r6(h.qty - h.acc);
  h.st = 'Received';
  h.recvBy = by || myName();
  h.recvD = d || T;
  if (h.acc > 0) {
    var t = receipt(h.p, h.w, h.acc, 0, d || T, h.id, 'Production Receipt', {
      note: where(h.site, h.unit),
      by: h.recvBy,
      site: h.site
    });
    h.tx = t.id;
  }
}
function poStage(o) {
  if (o.rej) return 'Rejected';
  if (!o.approved) return 'Awaiting owner';
  if (o.paid) return 'Paid';
  if (o.inv) return 'Invoiced';
  var r = sum(o.lines, function (l) {
      return l.recv;
    }),
    q = sum(o.lines, function (l) {
      return l.qty;
    });
  return r === 0 ? 'Ordered' : r < q ? 'Part received' : 'Received';
}
var poVal = function poVal(o) {
  return sum(o.lines, function (l) {
    return l.qty * l.rate;
  });
};
function compliance(sids, from, to) {
  var os = S.ops.filter(function (o) {
    return sids.has(o.site) && o.d >= from && o.d <= to && !o.hist && !o.skip;
  });
  var done = os.filter(function (o) {
      return opState(o) === 'Done';
    }).length,
    over = os.filter(function (o) {
      return opState(o) === 'Overdue';
    }).length;
  return {
    due: os.length,
    done: done,
    over: over,
    pct: pct(done, os.length)
  };
}
function labourCost(sids, from, to) {
  var L = {};
  S.labour.forEach(function (l) {
    return L[l.id] = l.site;
  });
  return sum(S.att.filter(function (a) {
    return a.d >= from && a.d <= to && sids.has(L[a.w]);
  }), dayCost);
}
function inputCost(sids, from, to) {
  return sum(S.txns.filter(function (t) {
    return t.site && sids.has(t.site) && t.d >= from && t.d <= to && (t.type === 'Issue' || t.type === 'Field Return');
  }), function (t) {
    return t.type === 'Issue' ? t.cost : -t.cost;
  });
}
var harvestKg = function harvestKg(sids, from, to) {
  return sum(S.harvests.filter(function (h) {
    return sids.has(h.site) && h.d >= from && h.d <= to;
  }), function (h) {
    return h.acc;
  });
};
function seed() {
  S = {
    v: 1,
    seq: 1000,
    me: {
      owner: 'U01',
      program: 'U02',
      supervisor: 'U03',
      field: 'U05',
      store: 'U10'
    },
    theme: '',
    sites: [],
    units: [],
    users: [],
    labour: [],
    att: [],
    alloc: [],
    templates: [],
    programs: [],
    ops: [],
    jobs: [],
    mrs: [],
    acts: [],
    products: [],
    whs: [],
    layers: [],
    txns: [],
    suppliers: [],
    pos: [],
    indents: [],
    harvests: [],
    customers: [],
    sos: [],
    advisories: [],
    audit: []
  };
  var r = rng(20261031),
    ri = function ri(a, b) {
      return Math.floor(a + r() * (b - a + 1));
    },
    pick = function pick(a) {
      return a[Math.floor(r() * a.length)];
    };
  var SV = 'Sravani G.',
    PMN = 'Dr. Lakshmi Prasad',
    OWN = 'Ramesh Kumar';
  S.users = [{
    id: 'U01',
    name: OWN,
    role: 'owner',
    sites: '*',
    title: 'Owner · Super Admin'
  }, {
    id: 'U02',
    name: PMN,
    role: 'program',
    sites: '*',
    title: 'Program Manager · Agronomy'
  }, {
    id: 'U03',
    name: 'K. Srinivas Rao',
    role: 'supervisor',
    sites: ['S01', 'S02'],
    title: 'Field Supervisor · Kondapur, Chevella'
  }, {
    id: 'U04',
    name: 'B. Swathi',
    role: 'supervisor',
    sites: ['S03', 'S15'],
    title: 'Field Supervisor · Shamshabad, Ashwaraopet'
  }, {
    id: 'U05',
    name: 'Mahesh R.',
    role: 'field',
    sites: ['S01'],
    title: 'Field Associate · Kondapur A'
  }, {
    id: 'U06',
    name: 'Sandhya A.',
    role: 'field',
    sites: ['S01'],
    title: 'Field Associate · Kondapur B & C'
  }, {
    id: 'U07',
    name: 'Kiran D.',
    role: 'field',
    sites: ['S02'],
    title: 'Field Associate · Chevella'
  }, {
    id: 'U08',
    name: 'Ravali J.',
    role: 'field',
    sites: ['S03'],
    title: 'Field Associate · Shamshabad'
  }, {
    id: 'U09',
    name: 'Narender Ch.',
    role: 'field',
    sites: ['S15'],
    title: 'Field Associate · Ashwaraopet'
  }, {
    id: 'U10',
    name: SV,
    role: 'store',
    sites: '*',
    title: 'Purchase & Store Manager'
  }];
  var SN = [['Kondapur Estate', 'Kondapur, Rangareddy'], ['Chevella Farm', 'Chevella, Rangareddy'], ['Shamshabad Fields', 'Shamshabad, Rangareddy'], ['Moinabad Grove', 'Moinabad, Rangareddy'], ['Vikarabad Palms', 'Vikarabad'], ['Medak Greens', 'Medak'], ['Siddipet Agro', 'Siddipet'], ['Zaheerabad Farm', 'Zaheerabad'], ['Sangareddy Plots', 'Sangareddy'], ['Bhongir Orchards', 'Bhongir, Yadadri'], ['Jangaon Farm', 'Jangaon'], ['Warangal Estate', 'Warangal'], ['Khammam Palms', 'Khammam'], ['Kothagudem Grove', 'Kothagudem'], ['Ashwaraopet Oil Palm', 'Ashwaraopet, Bhadradri'], ['Dammapeta Estate', 'Dammapeta, Bhadradri'], ['Nalgonda Fields', 'Nalgonda'], ['Suryapet Farm', 'Suryapet'], ['Miryalaguda Agro', 'Miryalaguda'], ['Mahbubnagar Plots', 'Mahbubnagar']];
  var PALM = [4, 12, 13, 14, 15],
    VEG = ['Tomato', 'Green Chilli', 'Okra', 'Brinjal', 'Cucumber'];
  var VAR = {
    Tomato: 'Arka Rakshak',
    'Green Chilli': 'Teja',
    Okra: 'Arka Anamika',
    Brinjal: 'Bhagyamati',
    Cucumber: 'Malini',
    'Oil Palm': 'Tenera hybrid'
  };
  var PPA = {
    Tomato: 6500,
    'Green Chilli': 12000,
    Okra: 20000,
    Brinjal: 4500,
    Cucumber: 7000,
    'Oil Palm': 57
  };
  var mkU = function mkU(sid, code, crop, area, planted, o) {
    if (o === void 0) {
      o = {};
    }
    var u = {
      id: 'U' + ++S.seq,
      site: sid,
      code: code,
      lvl: o.parent ? 'Sub-block' : 'Block',
      parent: o.parent || null,
      area: area,
      crop: crop,
      variety: VAR[crop],
      planted: planted,
      plants: Math.round(area * PPA[crop]),
      from: o.from || '2024-04-01',
      to: o.to || null,
      fa: o.fa || null,
      splitFrom: o.splitFrom || null
    };
    S.units.push(u);
    return u;
  };
  var FIX = {
    S01: {
      acres: 60,
      crops: ['Tomato', 'Green Chilli', 'Okra'],
      ll: [17.4652, 78.3502]
    },
    S02: {
      acres: 45,
      crops: ['Tomato', 'Green Chilli', 'Brinjal'],
      ll: [17.3067, 78.1352]
    },
    S03: {
      acres: 36,
      crops: ['Okra', 'Cucumber'],
      ll: [17.2403, 78.4294]
    },
    S15: {
      acres: 60,
      crops: ['Oil Palm'],
      ll: [17.2833, 81.0167]
    }
  };
  SN.forEach(function (_ref, i) {
    var n = _ref[0],
      loc = _ref[1];
    var id = 'S' + pad(i + 1),
      fx = FIX[id],
      palm = PALM.includes(i),
      east = palm || i >= 10;
    var crops = fx ? fx.crops : palm ? ['Oil Palm'] : [].concat(new Set([VEG[i % 5], pick(VEG), pick(VEG)]));
    var s = {
      id: id,
      name: n,
      loc: loc,
      lat: fx ? fx.ll[0] : +(16.9 + r() * 1.3).toFixed(5),
      lng: fx ? fx.ll[1] : +((east ? 79.7 : 77.9) + r() * 1.1).toFixed(5),
      acres: fx ? fx.acres : palm ? ri(90, 240) : ri(20, 90),
      crops: crops,
      status: i === 18 ? 'Fallow' : i === 19 ? 'Setup' : 'Active',
      radius: 600
    };
    S.sites.push(s);
    if (fx) return;
    var nb = ri(2, 4);
    for (var b = 0; b < nb; b++) {
      var crop = crops[b % crops.length],
        area = +(s.acres / nb).toFixed(1);
      var u = mkU(id, 'ABCD'[b], crop, area, crop === 'Oil Palm' ? '2021-07-15' : dAdd(T, -ri(30, 90)));
      if (b === 0) {
        mkU(id, 'A-1', crop, +(area / 2).toFixed(1), u.planted, {
          parent: u.id
        });
        mkU(id, 'A-2', crop, +(area / 2).toFixed(1), u.planted, {
          parent: u.id
        });
      }
    }
  });
  var A = mkU('S01', 'A', 'Tomato', 20, dAdd(T, -75));
  mkU('S01', 'A-1', 'Tomato', 10, dAdd(T, -75), {
    parent: A.id,
    fa: 'U05'
  });
  mkU('S01', 'A-2', 'Tomato', 10, dAdd(T, -75), {
    parent: A.id,
    fa: 'U05'
  });
  var B = mkU('S01', 'B', 'Green Chilli', 20, '2025-11-10', {
    to: '2026-06-30'
  });
  mkU('S01', 'B1', 'Green Chilli', 10, dAdd(T, -95), {
    from: '2026-07-01',
    splitFrom: B.id,
    fa: 'U06'
  });
  mkU('S01', 'B2', 'Green Chilli', 10, dAdd(T, -95), {
    from: '2026-07-01',
    splitFrom: B.id,
    fa: 'U06'
  });
  mkU('S01', 'C', 'Okra', 20, dAdd(T, -55), {
    fa: 'U06'
  });
  mkU('S02', 'A', 'Tomato', 15, dAdd(T, -70), {
    fa: 'U07'
  });
  mkU('S02', 'B', 'Green Chilli', 15, dAdd(T, -90), {
    fa: 'U07'
  });
  mkU('S02', 'C', 'Brinjal', 15, dAdd(T, -60), {
    fa: 'U07'
  });
  mkU('S03', 'A', 'Okra', 18, dAdd(T, -50), {
    fa: 'U08'
  });
  mkU('S03', 'B', 'Cucumber', 18, dAdd(T, -40), {
    fa: 'U08'
  });
  ['A', 'B', 'C'].forEach(function (c) {
    return mkU('S15', c, 'Oil Palm', 20, '2021-07-15', {
      fa: 'U09'
    });
  });
  var PR = [['Urea', 'Fertilizers', 'kg', 40, 150, 'SP1', 0], ['DAP', 'Fertilizers', 'kg', 27, 120, 'SP2', 500], ['MOP (Potash)', 'Fertilizers', 'kg', 34, 150, 'SP2', 900], ['19:19:19 WSF', 'Fertilizers', 'kg', 118, 60, 'SP2', 400], ['Calcium Nitrate', 'Fertilizers', 'kg', 74, 60, 'SP2', 300], ['Imidacloprid 17.8% SL', 'Pesticides', 'L', 1450, 3, 'SP3', 14], ['Mancozeb 75% WP', 'Pesticides', 'kg', 470, 10, 'SP3', 60], ['Emamectin Benzoate 5% SG', 'Pesticides', 'kg', 2400, 2, 'SP3', 6], ['NAA 4.5% SL', 'PGR', 'L', 890, 1, 'SP3', 4], ['Trichoderma viride', 'Biological', 'kg', 180, 20, 'SP4', 90], ['Pseudomonas fluorescens', 'Biological', 'L', 220, 15, 'SP4', 60], ['Tomato seedlings (Arka Rakshak)', 'Seeds', 'nos', 1.2, 5000, 'SP5', 20000], ['Oil palm seedlings (Tenera)', 'Seeds', 'nos', 193, 20, 'SP5', 150], ['FYM / Farmyard manure', 'Manure', 'kg', 3, 4000, 'SP4', 40000], ['Mulch film 30µ', 'Consumables', 'roll', 3150, 4, 'SP6', 40], ['Tomato', 'Produce', 'kg', 0, 0], ['Green Chilli', 'Produce', 'kg', 0, 0], ['Okra', 'Produce', 'kg', 0, 0], ['Brinjal', 'Produce', 'kg', 0, 0], ['Cucumber', 'Produce', 'kg', 0, 0], ['Oil Palm FFB', 'Produce', 'kg', 0, 0]];
  PR.forEach(function (x, i) {
    return S.products.push({
      id: 'P' + pad(i + 1),
      name: x[0],
      cat: x[1],
      uom: x[2],
      std: x[3],
      reorder: x[4],
      sup: x[5] || null,
      q1: x[6] || 0
    });
  });
  S.whs = [{
    id: 'W0',
    name: 'Central Warehouse',
    site: null,
    loc: 'Shamshabad'
  }, {
    id: 'W1',
    name: 'Kondapur Store',
    site: 'S01'
  }, {
    id: 'W2',
    name: 'Chevella Store',
    site: 'S02'
  }, {
    id: 'W3',
    name: 'Shamshabad Store',
    site: 'S03'
  }, {
    id: 'W4',
    name: 'Ashwaraopet Store',
    site: 'S15'
  }];
  S.suppliers = [{
    id: 'SP1',
    name: 'Nagarjuna Agri Inputs',
    contact: 'Ravi Teja · 98480 12345',
    city: 'Hyderabad',
    cats: 'Urea, straight fertilizers',
    terms: '30 days'
  }, {
    id: 'SP2',
    name: 'Coromandel Dealer – Shamshabad',
    contact: 'S. Manohar · 99490 22311',
    city: 'Shamshabad',
    cats: 'Complex fertilizers, WSF',
    terms: '15 days'
  }, {
    id: 'SP3',
    name: 'Dhanuka Crop Care Distributor',
    contact: 'K. Ajay · 90000 41872',
    city: 'Hyderabad',
    cats: 'Pesticides, PGR',
    terms: '45 days'
  }, {
    id: 'SP4',
    name: 'BioStar Organics',
    contact: 'Meena · 98665 77120',
    city: 'Medchal',
    cats: 'Biologicals, FYM',
    terms: 'Advance'
  }, {
    id: 'SP5',
    name: 'Godavari Nurseries',
    contact: 'P. Rambabu · 94401 30988',
    city: 'Rajahmundry',
    cats: 'Seedlings',
    terms: '30 days'
  }, {
    id: 'SP6',
    name: 'Sri Lakshmi Plastics',
    contact: 'Vamsi · 91000 66543',
    city: 'Kukatpally',
    cats: 'Mulch, drip consumables',
    terms: '30 days'
  }];
  S.customers = [{
    id: 'C1',
    name: 'Reliance Fresh – Hyderabad DC',
    contact: 'Procurement desk · 040 4455 1200',
    terms: '15 days'
  }, {
    id: 'C2',
    name: 'Ratnadeep Supermarkets',
    contact: 'Sunil · 98490 44521',
    terms: '7 days'
  }, {
    id: 'C3',
    name: 'Bowenpally Wholesale Market',
    contact: 'Agent Mallaiah · 98851 20034',
    terms: 'Cash'
  }, {
    id: 'C4',
    name: 'More Retail – Telangana',
    contact: 'Category buyer · 080 6712 0000',
    terms: '21 days'
  }, {
    id: 'C5',
    name: '3F Oil Palm Mill – Ashwaraopet',
    contact: 'Mill gate · 08743 220 110',
    terms: '7 days'
  }];
  var LN = ['Ramulu', 'Yadamma', 'Narsimha', 'Sailu', 'Mallesh', 'Lakshmi', 'Balraj', 'Pochamma', 'Srisailam', 'Renuka', 'Anjaiah', 'Kistamma', 'Venkanna', 'Saroja', 'Bhaskar', 'Padma', 'Raju', 'Sunitha', 'Yellaiah', 'Manjula', 'Komuraiah', 'Bharathi', 'Ramesh', 'Vijaya', 'Chandraiah', 'Jyothi', 'Shankar', 'Rajitha', 'Mogulaiah', 'Swapna', 'Narayana', 'Shobha', 'Lingaiah', 'Kalpana', 'Prabhakar'];
  var k = 0;
  [['U05', 'S01', 7], ['U06', 'S01', 7], ['U07', 'S02', 7], ['U08', 'S03', 6], ['U09', 'S15', 8]].forEach(function (_ref2) {
    var fa = _ref2[0],
      sid = _ref2[1],
      n = _ref2[2];
    for (var j = 0; j < n; j++) {
      var type = j === 1 ? 'Monthly' : j === n - 1 ? 'Contract' : 'Daily';
      S.labour.push({
        id: 'L' + pad(k + 1),
        name: LN[k],
        site: sid,
        fa: fa,
        type: type,
        rate: type === 'Monthly' ? ri(15, 20) * 1000 : type === 'Contract' ? 550 : ri(9, 12) * 50,
        contractor: type === 'Contract' ? 'Sri Sai Labour Services' : null
      });
      k++;
    }
  });
  var _loop = function _loop(i) {
    var d = dAdd(T, -i);
    S.labour.forEach(function (l) {
      if (i === 0 && l.fa === 'U05') return;
      var x = r();
      S.att.push({
        d: d,
        w: l.id,
        st: x < .85 ? 'P' : x < .91 ? 'H' : 'A',
        by: usr(l.fa).name
      });
    });
  };
  for (var i = 21; i >= 0; i--) {
    _loop(i);
  }
  var TP = function TP(id, name, crop, src, steps) {
    return S.templates.push({
      id: id,
      name: name,
      crop: crop,
      variety: VAR[crop],
      src: src,
      by: PMN,
      at: dAdd(T, -120),
      steps: steps.map(function (_ref3) {
        var d = _ref3[0],
          act = _ref3[1],
          title = _ref3[2],
          p = _ref3[3],
          rate = _ref3[4],
          every = _ref3[5],
          until = _ref3[6],
          note = _ref3[7];
        return {
          d: d,
          act: act,
          title: title,
          p: p || null,
          rate: rate || 0,
          every: every || 0,
          until: until || 0,
          note: note || ''
        };
      })
    });
  };
  TP('TP1', 'Tomato · 120-day drip protocol', 'Tomato', 'Station trials 2025, reviewed with crop scientists', [[-7, 'Manure', 'Basal FYM · broadcast and incorporate', 'P14', 2000], [-3, 'Other', 'Raise beds, lay drip and 30µ mulch', 'P15', 3], [0, 'Planting', 'Transplant 25-day seedlings · 60 × 45 cm', 'P12', 6500], [2, 'Watering', 'Drip irrigation · 1.5 h per set', null, 0, 3, 113], [5, 'Fertigation', 'Trichoderma viride via drip · soil health', 'P10', 1], [10, 'Fertigation', '19:19:19 WSF · vegetative', 'P04', 3], [15, 'Weeding', 'Manual weeding · bed edges and paths'], [18, 'Foliar Spray', 'Imidacloprid 0.3 ml/L · thrips & whitefly', 'P06', 0.1], [20, 'Fertigation', 'Urea · split dose 1', 'P01', 10], [30, 'Fertigation', '19:19:19 WSF', 'P04', 5], [32, 'Foliar Spray', 'Mancozeb 2.5 g/L · early blight', 'P07', 0.5], [35, 'Weeding', 'Manual weeding'], [40, 'Foliar Spray', 'NAA 0.25 ml/L · flower retention', 'P09', 0.05], [45, 'Fertigation', 'MOP · fruit set', 'P03', 8], [48, 'Foliar Spray', 'Emamectin benzoate 0.4 g/L · fruit borer', 'P08', 0.08], [60, 'Fertigation', 'Calcium nitrate · prevents blossom-end rot', 'P05', 5], [65, 'Harvest', 'Picking · grade A/B at field', null, 0, 4, 117], [75, 'Fertigation', 'MOP · fruit fill', 'P03', 8], [90, 'Foliar Spray', 'Pseudomonas fluorescens 5 ml/L', 'P11', 1]]);
  TP('TP2', 'Green Chilli · 150-day protocol', 'Green Chilli', 'Station trials 2025', [[-7, 'Manure', 'Basal FYM', 'P14', 2000], [0, 'Planting', 'Transplant 40-day seedlings · 75 × 45 cm'], [2, 'Watering', 'Drip irrigation · 1 h per set', null, 0, 3, 146], [10, 'Fertigation', '19:19:19 WSF', 'P04', 3], [15, 'Weeding', 'Manual weeding'], [20, 'Foliar Spray', 'Imidacloprid 0.3 ml/L · thrips', 'P06', 0.1], [25, 'Fertigation', 'Urea', 'P01', 12], [35, 'Foliar Spray', 'Emamectin 0.4 g/L · fruit borer', 'P08', 0.08], [38, 'Weeding', 'Manual weeding'], [40, 'Fertigation', 'MOP', 'P03', 8], [50, 'Foliar Spray', 'Mancozeb 2.5 g/L · leaf spot', 'P07', 0.5], [55, 'Fertigation', '19:19:19 WSF', 'P04', 5], [70, 'Fertigation', 'Calcium nitrate', 'P05', 4], [75, 'Harvest', 'Green chilli picking', null, 0, 6, 147], [85, 'Fertigation', 'MOP · second dose', 'P03', 6], [100, 'Foliar Spray', 'Pseudomonas 5 ml/L · dieback', 'P11', 1], [110, 'Fertigation', '19:19:19 WSF · late', 'P04', 4]]);
  TP('TP3', 'Okra · 100-day protocol', 'Okra', 'Station trials 2025', [[-5, 'Manure', 'Basal FYM', 'P14', 1500], [0, 'Planting', 'Direct sowing · 45 × 30 cm'], [2, 'Watering', 'Drip irrigation · 1 h per set', null, 0, 3, 95], [15, 'Fertigation', 'Urea', 'P01', 10], [20, 'Weeding', 'Manual weeding'], [25, 'Foliar Spray', 'Imidacloprid 0.3 ml/L · jassids', 'P06', 0.08], [30, 'Fertigation', '19:19:19 WSF', 'P04', 4], [40, 'Foliar Spray', 'Mancozeb 2.5 g/L', 'P07', 0.4], [45, 'Harvest', 'Pod picking', null, 0, 3, 96], [50, 'Fertigation', 'MOP', 'P03', 6], [65, 'Fertigation', '19:19:19 WSF', 'P04', 3]]);
  TP('TP4', 'Oil Palm · mature-palm annual cycle', 'Oil Palm', 'Oil palm advisory schedule, adapted', [[0, 'Watering', 'Drip · 2 h per set', null, 0, 4, 360], [0, 'Fertigation', 'Urea · 1 kg per palm, ring application', 'P01', 57, 90, 300], [15, 'Fertigation', 'MOP · 1.5 kg per palm', 'P03', 85, 90, 315], [10, 'Weeding', 'Circle weeding · 2 m radius', null, 0, 45, 360], [30, 'Manure', 'FYM · 25 kg per palm', 'P14', 1400, 180, 300], [3, 'Other', 'Pest scouting · rhinoceros beetle, bunch rot', null, 0, 30, 363], [5, 'Harvest', 'FFB harvest round · ripe bunches', null, 0, 10, 355]]);
  var TPL_OF = {
    Tomato: 'TP1',
    'Green Chilli': 'TP2',
    Okra: 'TP3',
    'Oil Palm': 'TP4'
  };
  S.units.filter(function (u) {
    return u.fa && TPL_OF[u.crop];
  }).forEach(function (u) {
    var _S$ops2;
    var start = u.crop === 'Oil Palm' ? dAdd(T, -100) : u.planted;
    var pg = {
      id: 'PG' + ++S.seq,
      tpl: TPL_OF[u.crop],
      unit: u.id,
      site: u.site,
      start: start,
      status: 'Active',
      by: PMN,
      at: dAdd(start, -12) + 'T11:00:00'
    };
    S.programs.push(pg);
    (_S$ops2 = S.ops).push.apply(_S$ops2, genOps(pg));
  });
  sortOps();
  var pn = 0,
    gn = 0;
  var mkPO = function mkPO(sp, d, w, lines, o) {
    if (o === void 0) {
      o = {};
    }
    var po = {
      id: 'PO-' + pad(++pn, 4),
      sup: sp,
      d: d,
      w: w,
      lines: lines.map(function (_ref4) {
        var p = _ref4[0],
          q = _ref4[1],
          rate = _ref4[2];
        return {
          p: p,
          qty: q,
          rate: rate,
          recv: 0
        };
      }),
      approved: o.approved !== false,
      grns: [],
      inv: null,
      paid: null,
      ret: [],
      by: SV,
      ind: o.ind || null
    };
    if (po.approved && poVal(po) > PO_LIMIT) po.apprBy = OWN;
    S.pos.push(po);
    return po;
  };
  var grn = function grn(po, d, qs) {
    var no = 'GRN-' + pad(++gn, 4);
    po.lines.forEach(function (l, i) {
      var q = qs ? qs[i] : l.qty - l.recv;
      if (q > 0) {
        receipt(l.p, po.w, q, l.rate, d, po.id + ' / ' + no, 'Receipt', {
          exp: expFor(l.p, d),
          by: SV
        });
        l.recv += q;
      }
    });
    po.grns.push({
      no: no,
      d: d
    });
  };
  var inv = function inv(po, d) {
    po.inv = {
      no: 'INV/' + po.sup + '/' + ri(1000, 9999),
      amt: sum(po.lines, function (l) {
        return l.recv * l.rate;
      }),
      d: d,
      file: 'supplier-invoice.pdf'
    };
  };
  var pay = function pay(po, d) {
    po.paid = {
      d: d,
      ref: 'UTR' + ri(100000, 999999),
      by: OWN
    };
  };
  var o = mkPO('SP1', dAdd(T, -42), 'W0', [['P01', 100, 40]]);
  grn(o, dAdd(T, -40));
  inv(o, dAdd(T, -39));
  pay(o, dAdd(T, -12));
  o = mkPO('SP1', dAdd(T, -22), 'W0', [['P01', 100, 45]]);
  grn(o, dAdd(T, -20));
  inv(o, dAdd(T, -19));
  [['W1', 300, 42], ['W2', 300, 42], ['W3', 300, 42], ['W4', 4000, 41]].forEach(function (_ref5, i) {
    var w = _ref5[0],
      q = _ref5[1],
      c = _ref5[2];
    o = mkPO('SP1', dAdd(T, -30 + i), w, [['P01', q, c]]);
    grn(o, dAdd(T, -28 + i));
    inv(o, dAdd(T, -27 + i));
    pay(o, dAdd(T, -6 + i));
  });
  var others = S.products.filter(function (p) {
    return p.q1 > 0 && p.id !== 'P01';
  });
  ['SP2', 'SP3', 'SP4', 'SP5', 'SP6'].forEach(function (sp) {
    var ps = others.filter(function (p) {
      return p.sup === sp;
    });
    if (!ps.length) return;
    var a = mkPO(sp, dAdd(T, -48), 'W0', ps.map(function (p) {
      return [p.id, p.q1, p.std];
    }));
    grn(a, dAdd(T, -46));
    inv(a, dAdd(T, -45));
    pay(a, dAdd(T, -15));
    var q2 = ps.filter(function (p) {
      return p.q1 >= 10;
    });
    if (q2.length) {
      a = mkPO(sp, dAdd(T, -25), 'W0', q2.map(function (p) {
        return [p.id, Math.round(p.q1 * .5), Math.round(p.std * 1.06 * 100) / 100];
      }));
      grn(a, dAdd(T, -23));
      if (sp !== 'SP4') inv(a, dAdd(T, -22));
      if (sp === 'SP2') pay(a, dAdd(T, -4));
    }
  });
  others.forEach(function (p) {
    return [['W1', .25], ['W2', .12], ['W3', .1], ['W4', .12]].forEach(function (_ref6) {
      var w = _ref6[0],
        f = _ref6[1];
      var q = p.q1 * f;
      q = ['nos', 'roll'].includes(p.uom) ? Math.floor(q) : Math.round(q * 10) / 10;
      if (q >= 1) transfer(p.id, 'W0', w, q, dAdd(T, -22), 'TRF-' + ++S.seq, 'Opening site stock', SV);
    });
  });
  var ensure = function ensure(p, w, q, d) {
    var have = onHand(p, w);
    if (have >= q) return true;
    if (p === 'P01') return false;
    var need = r6(q - have),
      c = onHand(p, 'W0');
    var amt = Math.min(c, Math.ceil(need * 1.6));
    if (amt < need) return false;
    transfer(p, 'W0', w, amt, dAdd(d, -1), 'TRF-' + ++S.seq, 'Top-up for scheduled work', SV);
    return true;
  };
  var REM = {};
  S.att.forEach(function (a) {
    return REM[a.d + '|' + a.w] = availH(a);
  });
  var D0 = dAdd(T, -21),
    YLD = {
      Tomato: [700, 1100],
      'Green Chilli': [250, 420],
      Okra: [160, 280],
      'Oil Palm': [90, 140]
    };
  var kA1 = S.units.find(function (x) {
    return x.site === 'S01' && x.code === 'A-1';
  }).id;
  var _loop2 = function _loop2() {
      var op = _step2.value;
      if (op.d < D0) {
        op.hist = true;
        return 0;
      }
      if (op.d > dAdd(T, 2)) return 1;
      var u = unit(op.unit),
        faId = u.fa,
        faN = usr(faId).name,
        svN = supervisorOf(op.site).name,
        back = dDiff(op.d, T);
      var st;
      if (back >= 3) st = r() < .88 ? 'Approved' : null;else if (back >= 1) st = pick(['Approved', 'Approved', 'Submitted', 'Submitted', 'In Progress', null]);else if (back === 0) st = pick(['Assigned', 'Accepted', 'In Progress', 'Submitted', null]);else st = r() < .4 ? 'Assigned' : null;
      if (back === 0 && faId === 'U05') st = op.unit === kA1 ? 'Accepted' : 'Assigned';
      if (!st) return 0;
      var j = mkJob({
        op: op.id,
        site: op.site,
        unit: op.unit,
        act: op.act,
        title: op.title,
        inst: op.note,
        fa: faId,
        sv: svN,
        d: op.d,
        crew: op.act === 'Watering' ? 2 : op.act === 'Harvest' ? 5 : 3,
        prio: op.act === 'Foliar Spray' || op.act === 'Harvest' ? 'High' : 'Normal',
        mat: op.p ? {
          p: op.p,
          qty: op.qty
        } : null,
        at: dAdd(op.d, -1) + 'T17:30:00'
      });
      var ord = JST.indexOf(st);
      if (ord >= 1) jobStep(j, 'Accepted', faN, '', op.d + 'T07:05:00');
      if (j.mat && ord >= 1) {
        if (ord === 1) requestMR(j, j.mat.qty, faN, op.d + 'T07:10:00');else if (ensure(j.mat.p, siteStore(op.site), j.mat.qty, op.d)) {
          var m = requestMR(j, j.mat.qty, faN, op.d + 'T07:10:00');
          issueMR(m, m.w, m.qty, op.d, SV);
        }
      }
      if (ord >= 2) jobStep(j, 'In Progress', faN, '', op.d + 'T08:30:00');
      if (ord >= 3) {
        var crewL = S.labour.filter(function (l) {
            return l.fa === faId && (REM[op.d + '|' + l.id] || 0) >= 2;
          }).sort(function () {
            return r() - .5;
          }).slice(0, j.crew),
          crew = [];
        crewL.forEach(function (l) {
          var h = Math.min(REM[op.d + '|' + l.id], pick([2, 3, 3, 4]));
          REM[op.d + '|' + l.id] -= h;
          crew.push({
            w: l.id,
            h: h
          });
          S.alloc.push({
            id: 'AL' + ++S.seq,
            d: op.d,
            w: l.id,
            job: j.id,
            act: op.act,
            unit: op.unit,
            hrs: h
          });
        });
        var s = site(op.site),
          inside = r() < .9,
          ang = r() * 6.283,
          rad = inside ? r() * 320 : 900 + r() * 1800;
        var det = {};
        if (op.act === 'Watering') Object.assign(det, {
          method: 'Drip',
          water: Math.round(u.area * ri(8, 14)) * 100,
          dur: pick([1, 1.5, 2])
        });
        if (op.act === 'Weeding') det.area = u.area;
        if (op.act === 'Foliar Spray') det.vol = Math.round(u.area * ri(150, 200));
        if (op.act === 'Other') det.other = 'Done as per protocol';
        var _m = j.mr && mrOf(j.mr);
        if (_m && _m.st === 'Issued') det.used = _m.iss;
        var a = {
          id: 'AC' + ++S.seq,
          job: j.id,
          d: op.d,
          at: op.d + 'T' + pad(ri(10, 13)) + ':' + pad(ri(0, 59)) + ':00',
          site: op.site,
          unit: op.unit,
          act: op.act,
          det: det,
          crew: crew,
          gps: {
            lat: +(s.lat + rad * Math.cos(ang) / 111320).toFixed(6),
            lng: +(s.lng + rad * Math.sin(ang) / (111320 * Math.cos(s.lat * Math.PI / 180))).toFixed(6),
            acc: ri(4, 22),
            src: 'Device GPS'
          },
          dist: Math.round(rad),
          inside: inside,
          exc: inside ? null : pick(['Weak GPS signal', 'Working on adjoining plot', null]),
          ok: !inside && back > 4,
          by: faN,
          photo: null,
          notes: ''
        };
        S.acts.unshift(a);
        j.log = a.id;
        if (op.act === 'Harvest') {
          var y = YLD[u.crop],
            q = Math.round(u.area * ri(y[0], y[1]) / 10) * 10,
            acc = Math.round(q * (.9 + r() * .07) / 10) * 10;
          var h = mkHarvest({
            d: op.d,
            site: op.site,
            unit: op.unit,
            qty: q,
            acc: acc,
            grade: pick(['A', 'A', 'B']),
            crates: Math.round(q / 25),
            by: faN,
            job: j.id
          });
          det.hv = h.id;
          if (back >= 2) receiveHarvest(h, acc, SV, op.d);
        }
        jobStep(j, 'Submitted', faN, '', op.d + 'T13:40:00');
      }
      if (ord >= 4) jobStep(j, 'Approved', svN, '', op.d + 'T17:10:00');
    },
    _ret;
  for (var _iterator2 = _createForOfIteratorHelperLoose(S.ops), _step2; !(_step2 = _iterator2()).done;) {
    _ret = _loop2();
    if (_ret === 0) continue;
    if (_ret === 1) break;
  }
  {
    var w1 = onHand('P03', 'W1');
    if (w1 < 100 && onHand('P03', 'W0') >= 100 - w1) transfer('P03', 'W0', 'W1', Math.ceil(100 - w1), dAdd(T, -3), 'TRF-' + ++S.seq, 'Top-up for scheduled work', SV);
  }
  var PRICE = {
    Tomato: 18,
    'Green Chilli': 32,
    Okra: 26,
    Brinjal: 22,
    Cucumber: 15,
    'Oil Palm FFB': 21
  };
  var cands = [];
  S.products.filter(function (p) {
    return p.cat === 'Produce';
  }).forEach(function (p) {
    return S.whs.forEach(function (w) {
      if (onHand(p.id, w.id) > 400) cands.push([p, w.id]);
    });
  });
  cands.sort(function (a, b) {
    return onHand(b[0].id, b[1]) - onHand(a[0].id, a[1]);
  });
  ['Invoiced', 'Delivered', 'Dispatched', 'Allocated', 'Order', 'Order', 'Invoiced', 'Delivered'].forEach(function (stg, j) {
    var c = cands[j % Math.max(1, cands.length)];
    if (!c) return;
    var p = c[0],
      w = c[1];
    var free = onHand(p.id, w) - reserved(p.id, w);
    var qty = Math.max(100, Math.floor(free * .35 / 50) * 50);
    if (free < qty) return;
    var palm = p.name === 'Oil Palm FFB',
      d = dAdd(T, -(13 - j * 1.5 | 0));
    var so = {
      id: 'SO-' + (201 + j),
      cust: palm ? 'C5' : pick(['C1', 'C2', 'C3', 'C4']),
      d: d,
      p: p.id,
      w: w,
      qty: qty,
      price: PRICE[p.name],
      chg: palm ? 0 : ri(6, 15) * 100,
      stage: 'Order',
      h: [{
        st: 'Order',
        at: d + 'T11:00:00',
        by: OWN
      }],
      ret: 0,
      by: OWN
    };
    var si = SOST.indexOf(stg);
    if (si >= 1) {
      so.stage = 'Allocated';
      so.h.push({
        st: 'Allocated',
        at: d + 'T12:00:00',
        by: SV
      });
    }
    if (si >= 2) {
      var tx = issue(p.id, w, qty, dAdd(d, 1), so.id, 'Dispatch to ' + cust(so.cust).name, 'Dispatch', SV);
      so.tx = tx.id;
      so.dc = 'DC-' + (301 + j);
      so.veh = 'TS 0' + ri(7, 9) + ' UB ' + ri(1000, 9999);
      so.stage = 'Dispatched';
      so.h.push({
        st: 'Dispatched',
        at: dAdd(d, 1) + 'T06:30:00',
        by: SV
      });
    }
    if (si >= 3) {
      so.del = qty;
      so.stage = 'Delivered';
      so.h.push({
        st: 'Delivered',
        at: dAdd(d, 1) + 'T14:00:00',
        by: SV
      });
    }
    if (si >= 4) {
      so.inv = 'SI/26-27/0' + ri(400, 499);
      so.stage = 'Invoiced';
      so.h.push({
        st: 'Invoiced',
        at: dAdd(d, 2) + 'T10:00:00',
        by: OWN
      });
    }
    S.sos.push(so);
  });
  S.indents.push({
    id: 'IND-0001',
    d: dAdd(T, -3),
    by: PMN,
    site: 'S15',
    w: 'W4',
    lines: [{
      p: 'P03',
      qty: 5100
    }],
    note: 'MOP quarter dose (day 105) for 3 palm blocks · 85 kg/ac',
    st: 'PO raised',
    po: null
  });
  o = mkPO('SP2', dAdd(T, -2), 'W4', [['P03', 5100, 34]], {
    approved: false,
    ind: 'IND-0001'
  });
  S.indents[0].po = o.id;
  o = mkPO('SP3', dAdd(T, -6), 'W0', [['P07', 50, 470]]);
  grn(o, dAdd(T, -4), [20]);
  mkPO('SP2', dAdd(T, -1), 'W0', [['P02', 500, 27.5]]);
  S.indents.push({
    id: 'IND-0002',
    d: dAdd(T, -1),
    by: PMN,
    site: 'S01',
    w: 'W1',
    lines: [{
      p: 'P05',
      qty: 100
    }, {
      p: 'P11',
      qty: 20
    }],
    note: 'Next 30 days per protocol · calcium nitrate and Pseudomonas',
    st: 'Open',
    po: null
  });
  S.advisories = [{
    id: 'AD-02',
    d: dAdd(T, -1),
    by: PMN,
    sev: 'High',
    title: 'Thrips pressure rising on tomato and chilli',
    body: 'Scout 20 plants per block every morning. Report leaf curl or silvering with a photo before 11 am. Do not skip the scheduled Imidacloprid round.',
    sites: ['S01', 'S02']
  }, {
    id: 'AD-01',
    d: dAdd(T, -4),
    by: PMN,
    sev: 'Normal',
    title: 'Rain expected this weekend',
    body: 'If rain exceeds 10 mm, hold drip irrigation the next day and move foliar sprays by 24 hours. Fertigation can continue.',
    sites: ['S01', 'S02', 'S03', 'S15']
  }];
  [['Block split', 'S01 · B → B1, B2', 'Effective 01 Jul 2026; history kept on B', '2026-06-28T10:00:00', 'Estate HQ', OWN], ['Protocol published', 'TP1 Tomato', '19 steps · reviewed with scientists', dAdd(T, -120) + 'T11:00:00', 'Crop Program', PMN], ['PO approved', 'PO-0006', '₹1,64,000 above owner limit', dAdd(T, -27) + 'T09:30:00', 'Estate HQ', OWN], ['Indent sent', 'IND-0001', 'MOP 5,100 kg for Ashwaraopet', dAdd(T, -3) + 'T16:00:00', 'Crop Program', PMN], ['Stock adjustment', 'W2 · MOP', '−2 kg damaged bag', dAdd(T, -6) + 'T12:00:00', 'Store & Purchase', SV]].forEach(function (_ref7) {
    var action = _ref7[0],
      ref = _ref7[1],
      detail = _ref7[2],
      t = _ref7[3],
      app = _ref7[4],
      user = _ref7[5];
    return S.audit.push({
      t: t,
      app: app,
      user: user,
      action: action,
      ref: ref,
      detail: detail
    });
  });
  S.audit.sort(function (a, b) {
    return a.t < b.t ? 1 : -1;
  });
}
var U = {
  o_q: '',
  o_asof: T,
  o_rp: '30',
  o_rt: 'A',
  o_rs: 'all',
  o_ap: 'po',
  o_so: 'all',
  o_sotab: 'orders',
  o_team: 'people',
  o_aq: '',
  o_flt: 'all',
  p_wk: 0,
  p_site: 'all',
  p_water: false,
  p_fh: '30',
  p_view: '',
  s_site: 'all',
  s_fa: 'all',
  s_d: T,
  s_mt: 'req',
  s_col: 'Assigned',
  f_gps: null,
  f_photo: null,
  f_done: null,
  st_rq: 'pending',
  st_wh: 'all',
  st_tab: 'stock',
  st_cat: 'all',
  st_cons: false,
  st_pt: 'orders',
  st_ps: 'all',
  st_q: ''
};
var TONE = {
  Approved: 'ok',
  Paid: 'ok',
  Invoiced: 'ok',
  Delivered: 'ok',
  Active: 'ok',
  Done: 'ok',
  Received: 'ok',
  Issued: 'ok',
  Verified: 'ok',
  'In Progress': 'info',
  Accepted: 'info',
  Allocated: 'info',
  Dispatched: 'info',
  Ordered: 'info',
  'In work': 'info',
  Submitted: 'warn',
  Pending: 'warn',
  'Part received': 'warn',
  Requested: 'warn',
  'Due today': 'warn',
  'Awaiting owner': 'warn',
  Setup: 'warn',
  Open: 'warn',
  High: 'warn',
  Order: 'mute',
  Assigned: 'mute',
  Planned: 'mute',
  Fallow: 'mute',
  Closed: 'mute',
  Skipped: 'mute',
  Replaced: 'mute',
  Normal: 'mute',
  Low: 'mute',
  Rejected: 'bad',
  Overdue: 'bad',
  Urgent: 'bad',
  Daily: 'info',
  Monthly: 'ok',
  Contract: 'warn',
  Issue: 'warn',
  Receipt: 'ok',
  Transfer: 'info',
  'Production Receipt': 'ok',
  Dispatch: 'info',
  Adjustment: 'bad',
  'Purchase Return': 'bad',
  'Sales Return': 'warn',
  'Field Return': 'ok',
  'PO raised': 'info'
};
var badge = function badge(t, tone) {
  return "<span class=\"b b-" + (tone || TONE[t] || 'mute') + "\">" + esc(t) + "</span>";
};
var kpi = function kpi(l, v, s, tone, extra) {
  return "<div class=\"kpi " + (tone || '') + "\"><div class=\"kl\">" + l + "</div><div class=\"kv\">" + v + "</div>" + (s ? "<div class=\"ks\">" + s + "</div>" : '') + (extra || '') + "</div>";
};
var chips = function chips(key, opts) {
  return "<div class=\"chips\">" + opts.map(function (_ref8) {
    var v = _ref8[0],
      l = _ref8[1];
    return "<button class=\"chip " + (String(U[key]) === String(v) ? 'on' : '') + "\" data-act=\"setU\" data-k=\"" + key + "\" data-v=\"" + esc(v) + "\">" + l + "</button>";
  }).join('') + "</div>";
};
var seg = function seg(key, opts) {
  return "<div class=\"seg\">" + opts.map(function (_ref9) {
    var v = _ref9[0],
      l = _ref9[1];
    return "<button class=\"" + (U[key] === v ? 'on' : '') + "\" data-act=\"setU\" data-k=\"" + key + "\" data-v=\"" + v + "\">" + l + "</button>";
  }).join('') + "</div>";
};
var opt = function opt(v, l, sel) {
  return "<option value=\"" + esc(v) + "\" " + (String(v) === String(sel) ? 'selected' : '') + ">" + esc(l) + "</option>";
};
var search = function search(key, on, ph) {
  return "<div class=\"srch\">" + svg('search') + "<input type=\"search\" placeholder=\"" + esc(ph) + "\" value=\"" + esc(U[key]) + "\" data-on=\"" + on + "\" aria-label=\"" + esc(ph) + "\"></div>";
};
function bars(rows, fmt) {
  if (fmt === void 0) {
    fmt = num;
  }
  rows = rows.filter(function (r) {
    return r.v > 0;
  });
  if (!rows.length) return '<div class="empty">No data for this filter</div>';
  var m = Math.max.apply(Math, rows.map(function (r) {
    return r.v;
  }));
  return "<div class=\"bars\">" + rows.map(function (r) {
    return "<div class=\"br\"><div class=\"bl\" title=\"" + esc(r.l) + "\">" + esc(r.l) + "</div><div class=\"bt\"><i style=\"width:" + (r.v / m * 100).toFixed(1) + "%\"></i></div><div class=\"bv\">" + fmt(r.v) + "</div></div>";
  }).join('') + "</div>";
}
function trend(vals) {
  var m = Math.max.apply(Math, [1].concat(vals.map(function (v) {
    return v.v;
  })));
  return "<div class=\"trend\" aria-hidden=\"true\">" + vals.map(function (v, i) {
    return "<i class=\"" + (v.cls || '') + (i === vals.length - 1 ? ' today' : '') + "\" style=\"height:" + Math.max(8, v.v / m * 100) + "%\" title=\"" + esc(v.t || '') + "\"></i>";
  }).join('') + "</div>";
}
function group(arr, kf, vf) {
  var m = {};
  arr.forEach(function (x) {
    var k = kf(x);
    m[k] = (m[k] || 0) + (vf ? vf(x) : 1);
  });
  return Object.entries(m).map(function (_ref0) {
    var l = _ref0[0],
      v = _ref0[1];
    return {
      l: l,
      v: v
    };
  }).sort(function (a, b) {
    return b.v - a.v;
  });
}
function stepper(steps, cur, rej) {
  var ci = steps.indexOf(cur);
  return "<div class=\"steps\">" + steps.map(function (s, i) {
    return "<div class=\"st " + (i < ci ? 'done' : i === ci ? 'cur' + (rej ? ' rej' : '') : '') + "\"><i></i>" + s + "</div>";
  }).join('') + "</div>";
}
var emptyState = function emptyState(ic, title, sub, btn) {
  return "<div class=\"empty act\"><div class=\"big-ic\">" + svg(ic) + "</div><div><b>" + title + "</b>" + (sub ? "<div class=\"mini mt\" style=\"margin-top:4px\">" + sub + "</div>" : '') + "</div>" + (btn || '') + "</div>";
};
function toast(m, t) {
  var e = $('#toast');
  e.textContent = m;
  e.className = 'on ' + (t || '');
  clearTimeout(e._t);
  e._t = setTimeout(function () {
    return e.className = '';
  }, 2800);
}
var CUR = {};
function sheet(title, body, o) {
  if (o === void 0) {
    o = {};
  }
  $('#shT').textContent = title;
  $('#shB').innerHTML = o.form ? "<form id=\"sf\" class=\"f\" novalidate>" + body + "</form>" : body;
  $('#shF').innerHTML = o.foot || (o.form ? "<button class=\"btn sec\" type=\"button\" data-act=\"closeSheet\">Cancel</button><button class=\"btn\" form=\"sf\" type=\"submit\">" + (o.submit || 'Save') + "</button>" : '');
  CUR = o;
  $('#scrim').classList.add('on');
  $('#sheet').classList.add('on');
  $('#shB').scrollTop = 0;
  o.mount && o.mount();
}
function closeSheet() {
  $('#scrim').classList.remove('on');
  var s = $('#sheet');
  s.classList.remove('on');
  s.style.transform = '';
  CUR = {};
}
var fbtns = function fbtns(B) {
  return B.map(function (_ref1) {
    var l = _ref1[0],
      a = _ref1[1],
      c = _ref1[2],
      id = _ref1[3];
    return "<button class=\"btn " + (c || '') + "\" data-act=\"" + a + "\" data-id=\"" + esc(id || '') + "\">" + l + "</button>";
  }).join('');
};
var unitOpts = function unitOpts(sid, sel, f) {
  return leafAt(sid, T).filter(f || function () {
    return true;
  }).map(function (u) {
    return opt(u.id, u.code + " \xB7 " + u.crop + " \xB7 " + u.area + " ac", sel);
  }).join('');
};
function fifoTable(p, w, q, mode) {
  if (!p || !w || !(q > 0)) return '';
  var pr = prod(p),
    pl = plan(p, w, q);
  return "<div class=\"card flat mb0\"><div class=\"mini\" style=\"margin-bottom:4px\"><b>FIFO " + (mode || 'issue') + " preview</b> \xB7 oldest layer first</div><div class=\"tw\"><table class=\"tbl\"><tr><th>Layer</th><th class=\"n\">Qty</th><th class=\"n\">Rate</th><th class=\"n\">Cost</th></tr>" + pl.rows.map(function (r) {
    return "<tr><td>" + fd(r.l.d) + "<div class=\"mini\">" + esc(r.l.ref || '') + "</div></td><td class=\"n\">" + fq(r.q, pr) + "</td><td class=\"n\">" + inr(r.c) + "</td><td class=\"n\">" + inr(r.q * r.c) + "</td></tr>";
  }).join('') + "<tr class=\"tot\"><td>Total</td><td class=\"n\">" + fq(q - pl.short, pr) + "</td><td class=\"n\">" + (q - pl.short > 0 ? inr(pl.cost / (q - pl.short)) : '') + "</td><td class=\"n\">" + inr(pl.cost) + "</td></tr></table></div>\n " + (pl.short ? "<div class=\"note bad mt mb0\">Short by " + fq(pl.short, pr) + " in " + esc(whs(w).name) + "</div>" : "<div class=\"mini mt\">Left in " + esc(whs(w).name) + " afterwards: " + fq(Math.max(onHand(p, w) - q, 0), pr) + "</div>") + "</div>";
}
var ICON = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/>',
  map: '<path d="M12 21s-7-6.2-7-12a7 7 0 0114 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  check: '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 01-2 2H6a2 2 0 01-2-2V5a2 2 0 012-2h9"/>',
  truck: '<path d="M2 6h13v11H2zM15 10h4l3 3v4h-7"/><circle cx="6" cy="18" r="1.8"/><circle cx="18" cy="18" r="1.8"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0M16 4.5a3.5 3.5 0 010 7M18 14a6 6 0 013.5 6"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  flask: '<path d="M9 3h6M10 3v6l-5.5 9.5A2 2 0 006.2 21h11.6a2 2 0 001.7-2.5L14 9V3"/><path d="M7.5 15h9"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  box: '<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8M12 13v8"/>',
  bell: '<path d="M6 16V11a6 6 0 0112 0v5l2 2H4z"/><path d="M10 21h4"/>',
  clip: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>',
  list: '<rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="10" rx="1.5"/><rect x="17" y="4" width="4" height="13" rx="1.5"/>',
  inbox: '<path d="M3 13l3-8h12l3 8v6a1 1 0 01-1 1H4a1 1 0 01-1-1z"/><path d="M3 13h5l1 3h6l1-3h5"/>',
  cart: '<path d="M6 6h15l-1.5 9h-12z"/><path d="M6 6L5 3H2"/><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/>',
  basket: '<path d="M3 10h18l-2 10H5z"/><path d="M8 10l4-6 4 6M9 14v3M15 14v3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  apps: '<circle cx="6" cy="6" r="2"/><circle cx="12" cy="6" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="6" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="18" cy="12" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="12" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
  leaf: '<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19l8-8"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  warn: '<path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17h.01"/>'
};
var svg = function svg(k) {
  return "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\">" + (ICON[k] || '') + "</svg>";
};
var APPS = {},
  ACT = {},
  ON = {},
  SUB = {};
var STANDALONE = typeof window.PLANTOPS_STANDALONE !== 'undefined';
var VIEW = null,
  ARG = null;
var NAVDEPTH = 0;
var APP_INFO = [['owner', 'Estate HQ', 'Owner · Super Admin', 'home', 'All 20 sites at a glance, purchase and payment approvals, sales, reports, team access and audit trail.'], ['program', 'Crop Program', 'Program Manager', 'flask', 'Uploads crop protocols and schedules: what to do, on which day, with which input and dose per acre.'], ['supervisor', 'Field Control', 'Field Supervisor', 'clip', 'Turns the schedule into jobs, assigns field associates, watches crews and material, verifies the work.'], ['field', 'Field Mate', 'Field Associate', 'leaf', 'Runs the work on the ground: crew attendance, material from the store, GPS and photo evidence.'], ['store', 'Store & Purchase', 'Purchase & Store Manager', 'box', 'Issues material at FIFO cost, buys from suppliers, receives harvest and dispatches sales.']];
var A = function A() {
  return APPS[APP];
};
function parseHash() {
  var h = function () {
    try {
      return decodeURIComponent(location.hash.slice(1));
    } catch (e) {
      return '';
    }
  }();
  if (!h) return [A().home, null];
  var i = h.indexOf('-');
  var v = i < 0 ? h : h.slice(0, i),
    arg = i < 0 ? null : h.slice(i + 1);
  return A().views[v] ? [v, arg] : [A().home, null];
}
function _go(v, arg) {
  closeSheet();
  var h = '#' + v + (arg != null ? '-' + arg : '');
  if (location.hash === h) {
    render();
    return;
  }
  NAVDEPTH++;
  location.hash = h;
}
function goBack() {
  closeSheet();
  if (NAVDEPTH > 0) {
    NAVDEPTH--;
    history.back();
  } else {
    var p = A().parent && A().parent[VIEW] || A().home;
    location.replace('#' + p);
  }
}
function rerender() {
  var y = scrollY;
  render();
  scrollTo(0, y);
}
function render() {
  var root = $('#root'),
    Ap = A();
  var _parseHash = parseHash();
  VIEW = _parseHash[0];
  ARG = _parseHash[1];
  var navOn = Ap.parent && Ap.parent[VIEW] || VIEW,
    isSub = !!(Ap.parent && Ap.parent[VIEW]);
  var title = Ap.titleOf && Ap.titleOf(VIEW, ARG) || (Ap.nav.find(function (n) {
    return n[0] === navOn;
  }) || [])[1] || '';
  var body;
  try {
    body = Ap.views[VIEW](ARG);
  } catch (e) {
    console.error(e);
    body = "<div class=\"note bad\">This screen could not load: " + esc(e.message) + "</div>";
  }
  var f = Ap.fab && Ap.fab(VIEW),
    ab = Ap.actionbar && Ap.actionbar(VIEW, ARG);
  document.body.classList.toggle('has-actionbar', !!ab);
  root.innerHTML = "<header class=\"top\">" + (isSub ? '<button class="hb" data-act="back" aria-label="Back">‹</button>' : '') + "<div class=\"brand\"><small>" + esc(Ap.name) + "</small><b>" + (/^<span/.test(title) ? title : esc(title)) + "</b>" + (!isSub && Ap.sub ? "<span class=\"sub\">" + Ap.sub() + "</span>" : '') + "</div>" + (Ap.headExtra ? Ap.headExtra() : '') + "<button class=\"hbtn\" data-act=\"pickMe\" title=\"Account\">" + esc(first(me().name)) + " \u25BE</button>" + (STANDALONE ? '' : "<a class=\"hbtn\" href=\"index.html\" aria-label=\"All apps\" title=\"All apps\">" + svg('apps') + "</a>") + "</header>\n <div class=\"layout\"><nav class=\"tabs\" aria-label=\"" + esc(Ap.name) + "\">" + Ap.nav.map(function (_ref10) {
    var v = _ref10[0],
      l = _ref10[1],
      ic = _ref10[2],
      c = _ref10[3];
    var n = c ? c() : 0;
    return "<a class=\"tab " + (v === navOn ? 'on' : '') + "\" href=\"#" + v + "\" data-act=\"nav\" data-v=\"" + v + "\">" + svg(ic) + "<span>" + l + "</span>" + (n ? "<i class=\"cnt\">" + n + "</i>" : '') + "</a>";
  }).join('') + "</nav><main id=\"main\">" + body + "</main></div>" + (f && !ab ? "<button class=\"fab\" data-act=\"" + f[1] + "\">" + f[0] + "</button>" : '') + (ab ? "<div class=\"actionbar\">" + ab + "</div>" : '');
}
Object.assign(ACT, {
  setU: function setU(d) {
    U[d.k] = d.v;
    rerender();
  },
  nav: function nav(d) {
    closeSheet();
    NAVDEPTH = 0;
    if (location.hash === '#' + d.v) rerender();else location.hash = '#' + d.v;
  },
  go: function go(d) {
    return _go(d.v, d.arg);
  },
  back: goBack,
  closeSheet: closeSheet,
  pickMe: function pickMe() {
    var role = A().role,
      us = S.users.filter(function (u) {
        return u.role === role;
      });
    sheet('Account', us.map(function (u) {
      return "<div class=\"li\" data-act=\"setMe\" data-id=\"" + u.id + "\"><div class=\"ic\">" + svg('users') + "</div><div class=\"mid\"><div class=\"t\">" + esc(u.name) + " " + (u.id === S.me[APP] ? badge('Signed in', 'ok') : '') + "</div><div class=\"s\">" + esc(u.title) + "</div></div></div>";
    }).join('') + "\n  <div class=\"h\">Settings</div><label class=\"lbl\" for=\"thm\">Appearance</label><select id=\"thm\" data-on=\"theme\">" + opt('', 'Follow phone setting', S.theme) + opt('light', 'Light', S.theme) + opt('dark', 'Dark', S.theme) + "</select>\n  " + (APP === 'field' ? "<label class=\"lbl\" for=\"lng\">Language \xB7 \u0C2D\u0C3E\u0C37</label><select id=\"lng\" data-on=\"lang\">" + opt('en', 'English', S.lang) + opt('te', 'తెలుగు (Telugu)', S.lang) + "</select>" : '') + "\n  <div class=\"row mt\" style=\"margin-top:16px\">" + (STANDALONE ? '' : '<a class="btn sec" href="index.html">All apps</a>') + "<button class=\"btn bad\" data-act=\"reset\">Reset demo data</button></div><div class=\"mini mt\">" + (STANDALONE ? 'Demo data is stored only in this browser. Other PlantOps apps opened from the same folder or site share it.' : 'Demo data is stored only in this browser and shared by all five apps.') + "</div>");
  },
  setMe: function setMe(d) {
    S.me[APP] = d.id;
    U.s_site = 'all';
    U.s_fa = 'all';
    save();
    closeSheet();
    toast('Signed in as ' + usr(d.id).name);
    NAVDEPTH = 0;
    location.hash = '#' + A().home;
    render();
  },
  reset: function reset() {
    return sheet('Reset demo data?', '<p>Everything changed in all five apps will be discarded and the original demo data restored.</p>', {
      foot: '<button class="btn sec" data-act="closeSheet">Cancel</button><button class="btn bad" data-act="doReset">Reset</button>'
    });
  },
  doReset: function doReset() {
    var th = S.theme,
      lg = S.lang;
    seed();
    S.theme = th;
    S.lang = lg;
    save();
    closeSheet();
    toast('Demo data restored');
    render();
  }
});
Object.assign(ON, {
  theme: function theme(el, t) {
    if (t === 'change') {
      S.theme = el.value;
      applyTheme();
      save();
    }
  },
  lang: function lang(el, t) {
    if (t === 'change') {
      S.lang = el.value;
      applyLang();
      save();
      rerender();
    }
  }
});
function applyTheme() {
  if (S.theme) document.documentElement.dataset.theme = S.theme;else delete document.documentElement.dataset.theme;
}
function applyLang() {
  document.body.dataset.lang = S.lang || 'en';
}
document.addEventListener('click', function (e) {
  var el = e.target.closest('[data-act]');
  if (!el) return;
  var fn = ACT[el.dataset.act];
  if (fn) {
    if (el.dataset.act !== 'nav') e.preventDefault();else e.preventDefault();
    fn(el.dataset, el);
  }
});
var onIn = function onIn(e) {
  var el = e.target;
  if (el.dataset && el.dataset.on && ON[el.dataset.on]) ON[el.dataset.on](el, e.type);else if (el.closest && el.closest('#sheet') && CUR.inp) CUR.inp(el, e.type);
};
document.addEventListener('input', onIn);
document.addEventListener('change', onIn);
document.addEventListener('submit', function (e) {
  e.preventDefault();
  var f = e.target;
  if (f.id === 'sf' && CUR.sub) CUR.sub(new FormData(f), f);else if (f.dataset.sub && SUB[f.dataset.sub]) SUB[f.dataset.sub](f);
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') closeSheet();
});
window.addEventListener('hashchange', function () {
  closeSheet();
  render();
  scrollTo(0, 0);
});
(function () {
  var sh = document.getElementById('sheet');
  if (!sh) return;
  var y0 = null,
    dy = 0;
  sh.addEventListener('touchstart', function (e) {
    if ($('#shB').scrollTop > 0 && e.target.closest('#shB')) return;
    y0 = e.touches[0].clientY;
    dy = 0;
    sh.classList.add('drag');
  }, {
    passive: true
  });
  sh.addEventListener('touchmove', function (e) {
    if (y0 == null) return;
    dy = Math.max(0, e.touches[0].clientY - y0);
    sh.style.transform = "translate(-50%," + dy + "px)";
  }, {
    passive: true
  });
  sh.addEventListener('touchend', function () {
    sh.classList.remove('drag');
    if (dy > 90) closeSheet();else sh.style.transform = '';
    y0 = null;
  });
})();
function boot(app) {
  APP = app;
  load();
  if (!S.lang) S.lang = 'en';
  applyTheme();
  applyLang();
  document.body.dataset.app = app;
  if (!location.hash) location.replace('#' + A().home);
  render();
}
var tl = function tl(en, te) {
  return "<span class=\"en\">" + en + "</span><span class=\"te\">" + te + "</span>";
};
var L = {
  today: tl('Today', 'ఈరోజు'),
  crew: tl('Crew', 'కూలీలు'),
  harvest: tl('Harvest', 'కోత'),
  history: tl('History', 'చరిత్ర')
};
APPS.field = {
  name: 'Field Mate',
  role: 'field',
  home: 'today',
  parent: {
    job: 'today',
    done: 'today'
  },
  nav: [['today', L.today, 'home', function () {
    return fJobs().filter(function (j) {
      return j.d <= T && ['Assigned', 'Rejected'].includes(j.st);
    }).length;
  }], ['crew', L.crew, 'users'], ['harvest', L.harvest, 'basket'], ['history', L.history, 'clock']],
  titleOf: function titleOf(v, a) {
    return v === 'job' ? (job(a) || {}).act : v === 'done' ? 'Submitted' : null;
  },
  sub: function sub() {
    return esc(me().sites.map(sName).join(', '));
  },
  headExtra: function headExtra() {
    return "<div class=\"lang\" role=\"group\" aria-label=\"Language\"><button class=\"" + (S.lang !== 'te' ? 'on' : '') + "\" data-act=\"setLang\" data-l=\"en\">EN</button><button class=\"" + (S.lang === 'te' ? 'on' : '') + "\" data-act=\"setLang\" data-l=\"te\">\u0C24\u0C46</button></div>";
  },
  actionbar: function actionbar(v, a) {
    if (v !== 'job') return null;
    var j = job(a);
    if (!j) return null;
    var m = j.mr && mrOf(j.mr),
      matOk = !j.mat || m && m.st === 'Issued';
    if (j.st === 'Assigned') return "<div class=\"mid\">" + tl('Step 1 of 4', 'దశ 1 / 4') + "</div><button class=\"btn lg\" data-act=\"fAccept\" data-id=\"" + j.id + "\">" + tl('Accept job', 'అంగీకరించు') + "</button>";
    if (j.st === 'Accepted' && j.mat && (!m || m.st === 'Rejected')) return "<div class=\"mid\">" + tl('Step 2 of 4', 'దశ 2 / 4') + "</div><button class=\"btn lg\" data-act=\"fReqMat\" data-id=\"" + j.id + "\">" + tl('Request material', 'సామగ్రి అడుగు') + "</button>";
    if (j.st === 'Accepted' && !matOk) return "<div class=\"mid\">" + tl('Waiting for the store to issue material', 'స్టోర్ కోసం వేచి ఉంది') + "</div><button class=\"btn lg sec\" data-act=\"nav\" data-v=\"today\">" + L.today + "</button>";
    if (j.st === 'Accepted') return "<div class=\"mid\">" + tl('Step 3 of 4', 'దశ 3 / 4') + "</div><button class=\"btn lg\" data-act=\"fStart\" data-id=\"" + j.id + "\">" + tl('Start work', 'పని మొదలు') + "</button>";
    if (['In Progress', 'Rejected'].includes(j.st)) return "<div class=\"mid\">" + tl('Step 4 of 4 · fill the form', 'దశ 4 / 4') + "</div><button class=\"btn lg\" type=\"submit\" form=\"jf\">" + tl('Submit', 'సమర్పించు') + "</button>";
    return "<div class=\"mid\">" + (j.st === 'Submitted' ? tl('Sent to supervisor', 'సూపర్‌వైజర్‌కు పంపబడింది') : tl('Approved', 'ఆమోదించబడింది')) + "</div><button class=\"btn lg sec\" data-act=\"nav\" data-v=\"today\">" + L.today + "</button>";
  },
  views: {}
};
var fJobs = function fJobs() {
  return S.jobs.filter(function (j) {
    return j.fa === me().id;
  });
};
(function () {
  var V = APPS.field.views;
  var crew = function crew() {
    return S.labour.filter(function (l) {
      return l.fa === me().id;
    });
  };
  var P = {
      Urgent: 0,
      High: 1,
      Normal: 2,
      Low: 3
    },
    ORD = {
      Rejected: 0,
      'In Progress': 1,
      Accepted: 2,
      Assigned: 3
    };
  var stT = {
    Assigned: tl('New', 'కొత్త'),
    Accepted: tl('Accepted', 'అంగీకరించారు'),
    'In Progress': tl('In progress', 'జరుగుతోంది'),
    Submitted: tl('Submitted', 'సమర్పించారు'),
    Approved: tl('Approved', 'ఆమోదం'),
    Rejected: tl('Sent back', 'తిరిగి పంపారు')
  };
  var sb = function sb(st) {
    return "<span class=\"b b-" + (TONE[st] || 'mute') + "\">" + (stT[st] || esc(st)) + "</span>";
  };
  var CTA = {
    Assigned: [tl('Accept job', 'అంగీకరించు'), 'fAccept'],
    Accepted: [tl('Open job', 'పని చూడు'), 'fOpen'],
    'In Progress': [tl('Record the work', 'పని నమోదు'), 'fOpen'],
    Rejected: [tl('Fix and resubmit', 'సరిచేసి పంపు'), 'fOpen']
  };
  V.today = function () {
    var u = me(),
      js = fJobs(),
      cr = crew(),
      att = cr.map(function (l) {
        return attOf(T, l.id);
      }),
      marked = att.filter(Boolean).length,
      pres = att.filter(function (a) {
        return a && a.st !== 'A';
      }).length;
    var now = js.filter(function (j) {
        return j.d <= T && ORD[j.st] != null;
      }).sort(function (a, b) {
        return ORD[a.st] - ORD[b.st] || P[a.prio] - P[b.prio];
      }),
      wait = js.filter(function (j) {
        return j.st === 'Submitted';
      }),
      next = js.filter(function (j) {
        return j.d > T && j.st === 'Assigned';
      }).sort(function (a, b) {
        return a.d < b.d ? -1 : 1;
      });
    var adv = S.advisories.find(function (a) {
      return a.sites.some(function (s) {
        return u.sites.includes(s);
      }) && a.d >= dAdd(T, -7);
    });
    var h = "<div class=\"hello\"><div class=\"mini\">" + fdw(T) + "</div><h2>" + tl('Namaste, ' + esc(first(u.name)), 'నమస్తే, ' + esc(first(u.name))) + "</h2><div class=\"s\">" + esc(u.title) + "</div></div>\n <div class=\"jobc\" style=\"" + (marked < cr.length ? 'border-color:var(--warn)' : '') + "\"><div class=\"top\"><div class=\"ic\">" + svg('users') + "</div><div class=\"mid\"><div class=\"t\">" + tl('Crew attendance', 'కూలీల హాజరు') + "</div><div class=\"s\">" + (marked < cr.length ? tl(marked + " of " + cr.length + " marked. Mark everyone before recording work.", cr.length + " \u0C32\u0C4B " + marked + " \u0C2E\u0C02\u0C26\u0C3F \u0C39\u0C3E\u0C1C\u0C30\u0C41 \u0C35\u0C47\u0C36\u0C3E\u0C30\u0C41. \u0C2A\u0C28\u0C3F \u0C28\u0C2E\u0C4B\u0C26\u0C41 \u0C1A\u0C47\u0C38\u0C47 \u0C2E\u0C41\u0C02\u0C26\u0C41 \u0C05\u0C02\u0C26\u0C30\u0C3F\u0C28\u0C40 \u0C35\u0C47\u0C2F\u0C02\u0C21\u0C3F.") : tl(pres + " of " + cr.length + " present today", "\u0C08\u0C30\u0C4B\u0C1C\u0C41 " + cr.length + " \u0C32\u0C4B " + pres + " \u0C2E\u0C02\u0C26\u0C3F \u0C39\u0C3E\u0C1C\u0C30\u0C41")) + "</div></div></div><button class=\"btn " + (marked < cr.length ? '' : 'sec') + " block lg\" data-act=\"nav\" data-v=\"crew\">" + (marked < cr.length ? tl('Mark attendance', 'హాజరు వేయి') : tl('View crew', 'కూలీలను చూడు')) + "</button></div>\n " + (adv ? "<div class=\"note " + (adv.sev === 'High' ? 'warn' : 'info') + "\"><b>" + esc(adv.title) + "</b><div style=\"margin-top:4px\">" + esc(adv.body) + "</div><div class=\"mini\" style=\"margin-top:4px\">" + esc(adv.by) + " \xB7 " + fd(adv.d) + "</div></div>" : '') + "\n <div class=\"h\">" + tl('Jobs for today', 'ఈరోజు పనులు') + " <span class=\"b b-acc\">" + now.length + "</span></div>" + (now.map(card).join('') || "<div class=\"card\">" + emptyState('check', tl('No jobs for today', 'ఈరోజు పనులు లేవు'), tl('Your supervisor assigns jobs from the crop schedule.', 'సూపర్‌వైజర్ పనులు కేటాయిస్తారు.')) + "</div>");
    if (wait.length) h += "<div class=\"h\">" + tl('Waiting for supervisor', 'సూపర్‌వైజర్ పరిశీలనలో') + "</div><div class=\"card\">" + wait.map(function (j) {
      return "<div class=\"li\" data-act=\"fOpen\" data-id=\"" + j.id + "\"><div class=\"ic\">" + AICON[j.act] + "</div><div class=\"mid\"><div class=\"t\">" + tl(esc(j.act), TE[j.act]) + " \xB7 " + esc(where(j.site, j.unit)) + "</div><div class=\"s\">" + tl('Submitted', 'సమర్పించారు') + " " + ft(j.h[j.h.length - 1].at) + "</div></div>" + sb('Submitted') + "</div>";
    }).join('') + "</div>";
    if (next.length) h += "<div class=\"h\">" + tl('Coming up', 'రాబోయే పనులు') + "</div><div class=\"card\">" + next.map(function (j) {
      return "<div class=\"li\" data-act=\"fOpen\" data-id=\"" + j.id + "\"><div class=\"ic\">" + AICON[j.act] + "</div><div class=\"mid\"><div class=\"t\">" + tl(esc(j.act), TE[j.act]) + " \xB7 " + esc(where(j.site, j.unit)) + "</div><div class=\"s\">" + rel(j.d) + " \xB7 " + esc(j.title) + "</div></div><span class=\"mini\">\u203A</span></div>";
    }).join('') + "</div>";
    return h;
  };
  function card(j) {
    var m = j.mr && mrOf(j.mr),
      c = CTA[j.st];
    return "<div class=\"jobc\"><div class=\"top\" data-act=\"fOpen\" data-id=\"" + j.id + "\" style=\"cursor:pointer\"><div class=\"ic\">" + AICON[j.act] + "</div><div class=\"mid\"><div class=\"t\">" + tl(esc(j.act), TE[j.act]) + "</div><div class=\"s\">" + esc(where(j.site, j.unit)) + " \xB7 " + esc(j.title) + "</div>" + (j.mat ? "<div class=\"s\">" + fq(j.mat.qty, j.mat.p) + " " + esc(prod(j.mat.p).name) + (m ? ' · ' + (m.st === 'Issued' ? tl('received from store', 'స్టోర్ నుండి వచ్చింది') : tl('requested from store', 'స్టోర్‌కు అడిగారు')) : '') + "</div>" : '') + (j.st === 'Rejected' ? "<div class=\"note bad mt mb0\">" + esc(j.h[j.h.length - 1].note) + "</div>" : '') + "</div><div class=\"end\">" + sb(j.st) + (j.prio !== 'Normal' ? badge(j.prio) : '') + (j.d < T ? badge(rel(j.d), 'bad') : '') + "</div></div><button class=\"btn big block\" data-act=\"" + c[1] + "\" data-id=\"" + j.id + "\">" + c[0] + "</button></div>";
  }
  V.job = function (id) {
    var j = job(id);
    if (!j) return '<div class="empty">Job not found</div>';
    var m = j.mr && mrOf(j.mr),
      a = j.log && S.acts.find(function (x) {
        return x.id === j.log;
      }),
      st = j.st,
      o = j.op && opOf(j.op);
    var accepted = st !== 'Assigned',
      started = ['In Progress', 'Submitted', 'Approved', 'Rejected'].includes(st),
      matOk = !j.mat || m && m.st === 'Issued';
    var h = "<div class=\"jobc\"><div class=\"top\"><div class=\"ic\">" + AICON[j.act] + "</div><div class=\"mid\"><div class=\"t\">" + tl(esc(j.act), TE[j.act]) + "</div><div class=\"s\">" + esc(where(j.site, j.unit)) + " \xB7 " + unit(j.unit).area + " ac \xB7 " + esc(unit(j.unit).crop) + "</div></div>" + sb(st) + "</div>\n <div style=\"font-size:17px;font-weight:600\">" + esc(j.title) + "</div>" + (j.inst ? "<div class=\"note info mb0\">" + esc(j.inst) + "</div>" : '') + "\n <div class=\"kv2 tight\"><div>" + tl('Date', 'తేదీ') + "</div><div>" + fdw(j.d) + "</div><div>" + tl('Crew', 'కూలీలు') + "</div><div>" + j.crew + " " + tl('workers', 'మంది') + "</div><div>" + tl('Supervisor', 'సూపర్‌వైజర్') + "</div><div>" + esc(j.sv) + "</div>" + (o ? "<div>" + tl('Crop day', 'పంట రోజు') + "</div><div>" + tl('Day', 'రోజు') + " " + o.day + "</div>" : '') + "</div></div>\n " + (st === 'Rejected' ? "<div class=\"note bad\"><b>" + tl('Sent back by', 'తిరిగి పంపారు') + " " + esc(j.h[j.h.length - 1].by) + ":</b> " + esc(j.h[j.h.length - 1].note) + "</div>" : '') + "\n <div class=\"card\">";
    h += fstep(1, tl('Accept the job', 'పనిని అంగీకరించు'), accepted, !accepted, accepted ? tl('Accepted', 'అంగీకరించారు') + ' ' + ft(j.h.find(function (x) {
      return x.st === 'Accepted';
    }).at) : tl('Tell your supervisor you will do this job.', 'ఈ పని చేస్తానని సూపర్‌వైజర్‌కు చెప్పండి.'));
    h += fstep(2, tl('Material from store', 'స్టోర్ నుండి సామగ్రి'), j.mat ? m && m.st === 'Issued' : accepted, accepted && !matOk, !j.mat ? tl('No material needed for this job.', 'ఈ పనికి సామగ్రి అవసరం లేదు.') : !m ? tl("Planned: <b>" + fq(j.mat.qty, j.mat.p) + "</b> " + esc(prod(j.mat.p).name), "\u0C15\u0C3E\u0C35\u0C3E\u0C32\u0C4D\u0C38\u0C3F\u0C28\u0C26\u0C3F: <b>" + fq(j.mat.qty, j.mat.p) + "</b> " + esc(prod(j.mat.p).name)) : m.st === 'Requested' ? tl("Requested " + fq(m.qty, m.p) + " at " + ft(m.at) + ". Waiting for " + esc(whs(m.w).name) + ".", fq(m.qty, m.p) + " \u0C05\u0C21\u0C3F\u0C17\u0C3E\u0C30\u0C41 (" + ft(m.at) + "). \u0C38\u0C4D\u0C1F\u0C4B\u0C30\u0C4D \u0C15\u0C4B\u0C38\u0C02 \u0C35\u0C47\u0C1A\u0C3F \u0C09\u0C02\u0C26\u0C3F.") : m.st === 'Rejected' ? tl("Store could not issue: " + esc(m.note || ''), "\u0C38\u0C4D\u0C1F\u0C4B\u0C30\u0C4D \u0C07\u0C35\u0C4D\u0C35\u0C32\u0C47\u0C15\u0C2A\u0C4B\u0C2F\u0C3F\u0C02\u0C26\u0C3F: " + esc(m.note || '')) : tl("Received <b>" + fq(m.iss, m.p) + "</b> from " + esc(whs(m.w).name) + " \xB7 " + ft(m.issuedAt), "<b>" + fq(m.iss, m.p) + "</b> \u0C38\u0C4D\u0C1F\u0C4B\u0C30\u0C4D \u0C28\u0C41\u0C02\u0C21\u0C3F \u0C35\u0C1A\u0C4D\u0C1A\u0C3F\u0C02\u0C26\u0C3F \xB7 " + ft(m.issuedAt)));
    h += fstep(3, tl('Start work', 'పని మొదలు పెట్టు'), started, accepted && matOk && !started, started ? tl('Work started', 'పని మొదలైంది') : tl('Start when the crew is at the block.', 'కూలీలు పొలంలో ఉన్నప్పుడు మొదలు పెట్టండి.'));
    h += fstep(4, tl('Record and submit', 'నమోదు చేసి సమర్పించు'), ['Submitted', 'Approved'].includes(st), ['In Progress', 'Rejected'].includes(st), st === 'Submitted' ? tl('Sent to your supervisor for checking.', 'సూపర్‌వైజర్ పరిశీలనకు పంపారు.') : st === 'Approved' ? tl('Approved by', 'ఆమోదించారు') + ' ' + esc(j.h[j.h.length - 1].by) : tl('Crew hours, material used, photo and location.', 'కూలీ గంటలు, వాడిన సామగ్రి, ఫోటో, స్థానం.'));
    h += '</div>';
    if (['In Progress', 'Rejected'].includes(st)) h += workForm(j, m);
    if (a && ['Submitted', 'Approved'].includes(st)) h += "<div class=\"card\"><div class=\"mini\"><b>" + tl('What you submitted', 'మీరు సమర్పించినది') + "</b></div><div class=\"s mt\">" + a.crew.map(function (c) {
      return esc(lab(c.w).name) + ' ' + c.h + ' h';
    }).join(' · ') + "</div>" + (a.det.used != null ? "<div class=\"s\">" + tl('Used', 'వాడినది') + " " + fq(a.det.used, j.mat.p) + "</div>" : '') + "<div class=\"s\">" + (a.inside ? tl('Inside site boundary', 'పొలం లోపల') : tl('Outside site boundary', 'పొలం బయట') + ' · ' + esc(a.exc || '')) + "</div>" + (a.photo ? "<img src=\"" + a.photo + "\" alt=\"\" style=\"max-width:100%;border-radius:12px;margin-top:8px\">" : '') + "</div>";
    return h;
  };
  function fstep(n, title, done, cur, txt) {
    return "<div class=\"fstep " + (done ? 'done' : cur ? 'cur' : '') + "\"><div class=\"fnum\">" + (done ? '✓' : n) + "</div><div class=\"mid\"><div class=\"t\">" + title + "</div><div class=\"s\" style=\"margin-top:2px\">" + txt + "</div></div></div>";
  }
  function workForm(j, m) {
    var cr = crew().map(function (l) {
        var a = attOf(T, l.id);
        return {
          l: l,
          a: a,
          rem: availH(a) - hrsUsed(T, l.id)
        };
      }),
      pres = cr.filter(function (x) {
        return x.a && x.a.st !== 'A';
      });
    var det = {
      Watering: "<div class=\"row\"><div><label for=\"wm\">" + tl('Method', 'పద్ధతి') + "</label><select id=\"wm\" name=\"method\">" + ['Drip', 'Sprinkler', 'Flood', 'Hose'].map(function (x) {
        return opt(x, x);
      }).join('') + "</select></div><div><label for=\"ww\">" + tl('Water (litres)', 'నీరు (లీటర్లు)') + "</label><input id=\"ww\" name=\"water\" type=\"number\" value=\"" + Math.round(unit(j.unit).area * 1100 / 100) * 100 + "\" inputmode=\"numeric\"></div></div>",
      'Foliar Spray': "<label for=\"wv\">" + tl('Spray volume (litres)', 'పిచికారీ ద్రావణం (లీటర్లు)') + "</label><input id=\"wv\" name=\"vol\" type=\"number\" value=\"" + Math.round(unit(j.unit).area * 170) + "\" inputmode=\"numeric\">",
      Weeding: "<label for=\"wa\">" + tl('Area covered (acres)', 'చేసిన విస్తీర్ణం (ఎకరాలు)') + "</label><input id=\"wa\" name=\"area\" type=\"number\" step=\"0.1\" value=\"" + unit(j.unit).area + "\" inputmode=\"decimal\">",
      Planting: "<label for=\"wp\">" + tl('Plants planted or replaced', 'నాటిన మొక్కలు') + "</label><input id=\"wp\" name=\"plants\" type=\"number\" inputmode=\"numeric\">",
      Harvest: "<div class=\"row\"><div><label for=\"hq\">" + tl('Harvested kg', 'కోత కిలోలు') + "</label><input id=\"hq\" name=\"hq\" type=\"number\" step=\"any\" inputmode=\"decimal\"></div><div><label for=\"ha\">" + tl('Accepted kg', 'మంచివి కిలోలు') + "</label><input id=\"ha\" name=\"ha\" type=\"number\" step=\"any\" inputmode=\"decimal\"></div></div><div class=\"row\"><div><label for=\"hg\">" + tl('Grade', 'గ్రేడ్') + "</label><select id=\"hg\" name=\"grade\">" + ['A', 'B', 'C'].map(function (g) {
        return opt(g, 'Grade ' + g);
      }).join('') + "</select></div><div><label for=\"hc\">" + tl('Crates', 'క్రేట్లు') + "</label><input id=\"hc\" name=\"crates\" type=\"number\" inputmode=\"numeric\"></div></div><div class=\"mini mt\">" + tl('The store confirms the weight on arrival.', 'స్టోర్‌లో తూకం నిర్ధారిస్తారు.') + "</div>"
    }[j.act] || '';
    return "<form class=\"card f\" id=\"jf\" data-sub=\"fSubmit\" data-id=\"" + j.id + "\" novalidate><div class=\"t\" style=\"font-size:18px\">" + tl('Record the work', 'పని నమోదు') + "</div>\n <div class=\"lbl\">" + tl('Crew on this job · hours each', 'ఈ పనిలో కూలీలు · గంటలు') + "</div>" + (pres.length ? pres.map(function (_ref11, i) {
      var l = _ref11.l,
        a = _ref11.a,
        rem = _ref11.rem;
      return "<div class=\"crow\"><input type=\"checkbox\" name=\"c\" value=\"" + l.id + "\" id=\"c_" + l.id + "\" " + (rem <= 0 ? 'disabled' : i < j.crew ? 'checked' : '') + "><label for=\"c_" + l.id + "\" style=\"margin:0;color:var(--ink);font-size:16px;font-weight:600\">" + esc(l.name) + "<div class=\"mini\">" + (a.st === 'H' ? tl('Half day · ', 'సగం రోజు · ') : '') + rem + " h " + tl('free', 'ఖాళీ') + "</div></label><input type=\"number\" name=\"h_" + l.id + "\" value=\"" + Math.min(rem, j.act === 'Watering' ? 2 : 4) + "\" min=\"0.5\" max=\"" + rem + "\" step=\"0.5\" aria-label=\"Hours for " + esc(l.name) + "\" inputmode=\"decimal\" " + (rem <= 0 ? 'disabled' : '') + "></div>";
    }).join('') : "<div class=\"note warn\">" + tl('Nobody is marked present today.', 'ఈరోజు ఎవరూ హాజరు వేయలేదు.') + " <button type=\"button\" class=\"lnk\" data-act=\"nav\" data-v=\"crew\">" + tl('Mark attendance', 'హాజరు వేయి') + "</button></div>") + "\n <div class=\"mini\">" + tl('Tick only the people who worked on this job. Hours cannot exceed their attendance.', 'ఈ పని చేసిన వారిని మాత్రమే టిక్ చేయండి.') + "</div>\n " + (m && m.st === 'Issued' ? "<label for=\"wu\">" + esc(prod(m.p).name) + " " + tl('used', 'వాడినది') + " (" + prod(m.p).uom + ")</label><input id=\"wu\" name=\"used\" type=\"number\" step=\"any\" value=\"" + (m.iss - (m.ret || 0)) + "\" max=\"" + (m.iss - (m.ret || 0)) + "\" inputmode=\"decimal\"><div class=\"mini\">" + tl('Anything not used goes back to the store automatically.', 'వాడనిది స్టోర్‌కు తిరిగి వెళుతుంది.') + "</div>" : '') + "\n " + det + "\n <label>" + tl('Photo', 'ఫోటో') + "</label><div class=\"photo\"><input type=\"file\" accept=\"image/*\" capture=\"environment\" data-on=\"fPhoto\" aria-label=\"Take photo\"><div id=\"ph\">" + (U.f_photo ? "<img src=\"" + U.f_photo + "\" alt=\"\">" : '📷 ' + tl('Tap to take a photo', 'ఫోటో తీయడానికి నొక్కండి')) + "</div></div>\n <label>" + tl('Location', 'స్థానం') + "</label><div id=\"gpsBox\">" + gpsBox(j.site) + "</div>\n <label for=\"wn\">" + tl('Notes', 'గమనికలు') + "</label><textarea id=\"wn\" name=\"notes\" rows=\"2\"></textarea></form>";
  }
  function gpsBox(sid) {
    var g = U.f_gps,
      s = site(sid);
    if (!g) return "<div class=\"gps\"><div class=\"mini\" style=\"margin-bottom:8px\">" + tl('Site boundary', 'పొలం హద్దు') + ": " + s.radius + " m \xB7 " + esc(s.name) + "</div><div class=\"wrap\"><button type=\"button\" class=\"btn sm\" data-act=\"fGps\" data-m=\"device\">" + tl('Use my location', 'నా స్థానం') + "</button><button type=\"button\" class=\"btn sm sec\" data-act=\"fGps\" data-m=\"in\">Demo: on site</button><button type=\"button\" class=\"btn sm sec\" data-act=\"fGps\" data-m=\"out\">Demo: off site</button></div></div>";
    var ex = "<label for=\"wexc\">" + tl('Reason (required)', 'కారణం (తప్పనిసరి)') + "</label><select id=\"wexc\" name=\"exc\"><option value=\"\">\u2026</option>" + ['Weak GPS signal', 'Phone location turned off', 'Working on adjoining plot', 'Recording later from office', 'Other · supervisor informed'].map(function (x) {
      return opt(x, x);
    }).join('') + "</select>";
    if (g.src === 'unavailable') return "<div class=\"gps\"><div>" + badge('Location not available', 'bad') + " " + tl('The phone did not give a position.', 'ఫోన్ స్థానం ఇవ్వలేదు.') + "</div>" + ex + "<div class=\"mt\"><button type=\"button\" class=\"lnk\" data-act=\"fGpsReset\">" + tl('Try again', 'మళ్ళీ ప్రయత్నించు') + "</button></div></div>";
    return "<div class=\"gps\"><div class=\"row\" style=\"align-items:center\"><div class=\"mid\"><b>" + g.lat.toFixed(5) + ", " + g.lng.toFixed(5) + "</b><div class=\"mini\">\xB1" + g.acc + " m \xB7 " + num(g.dist) + " m " + tl('from site centre', 'పొలం మధ్య నుండి') + "</div></div>" + (g.inside ? badge('Inside site', 'ok') : badge('Outside site', 'bad')) + "</div>" + (g.inside ? '' : ex) + "<div class=\"mt\"><button type=\"button\" class=\"lnk\" data-act=\"fGpsReset\">" + tl('Capture again', 'మళ్ళీ తీసుకో') + "</button></div></div>";
  }
  V.done = function (id) {
    var j = job(id),
      a = j && j.log && S.acts.find(function (x) {
        return x.id === j.log;
      });
    if (!j || !a) return '<div class="empty">—</div>';
    return "<div class=\"success\"><div class=\"ring\">\u2713</div><h2>" + tl('Submitted', 'సమర్పించారు') + "</h2><p>" + tl(esc(j.act) + " on " + esc(where(j.site, j.unit)) + " is with " + esc(j.sv) + " for checking.", esc(where(j.site, j.unit)) + " \u0C2A\u0C28\u0C3F " + esc(j.sv) + " \u0C2A\u0C30\u0C3F\u0C36\u0C40\u0C32\u0C28\u0C15\u0C41 \u0C35\u0C46\u0C33\u0C4D\u0C33\u0C3F\u0C02\u0C26\u0C3F.") + "</p></div>\n <div class=\"card\"><div class=\"kv2 tight\"><div>" + tl('Crew', 'కూలీలు') + "</div><div>" + a.crew.length + " " + tl('workers', 'మంది') + " \xB7 " + sum(a.crew, function (c) {
      return c.h;
    }) + " h</div>" + (a.det.used != null ? "<div>" + tl('Used', 'వాడినది') + "</div><div>" + fq(a.det.used, j.mat.p) + " " + esc(prod(j.mat.p).name) + "</div>" : '') + "<div>" + tl('Location', 'స్థానం') + "</div><div>" + (a.inside ? tl('Inside site', 'పొలం లోపల') : tl('Outside site', 'పొలం బయట') + ' · ' + esc(a.exc || '')) + "</div><div>" + tl('Photo', 'ఫోటో') + "</div><div>" + (a.photo ? tl('Attached', 'జత చేశారు') : tl('None', 'లేదు')) + "</div></div></div>\n <button class=\"btn block lg\" data-act=\"nav\" data-v=\"today\">" + tl('Back to today', 'ఈరోజు పనులకు') + "</button>";
  };
  V.crew = function () {
    var cr = crew(),
      att = cr.map(function (l) {
        return attOf(T, l.id);
      }),
      c = function c(k) {
        return att.filter(function (a) {
          return a && a.st === k;
        }).length;
      };
    return "<div class=\"hello\"><div class=\"mini\">" + fdw(T) + "</div><h2>" + tl('Crew attendance', 'కూలీల హాజరు') + "</h2></div>\n <div class=\"kpis k4\">" + kpi(tl('Present', 'హాజరు'), '<span class="ok-ink">' + c('P') + '</span>') + kpi(tl('Half day', 'సగం రోజు'), c('H')) + kpi(tl('Absent', 'గైర్హాజరు'), c('A')) + kpi(tl('Not marked', 'వేయలేదు'), att.filter(function (a) {
      return !a;
    }).length, '', att.some(function (a) {
      return !a;
    }) ? 'warn' : '') + "</div>\n " + (att.some(function (a) {
      return !a;
    }) ? "<button class=\"btn block lg\" data-act=\"fAllPresent\" style=\"margin-bottom:12px\">" + tl('Everyone not yet marked is present', 'మిగతా అందరూ హాజరు') + "</button>" : '') + "\n <div class=\"card\">" + cr.map(function (l) {
      var a = attOf(T, l.id);
      return "<div class=\"att\"><div class=\"mid\"><div class=\"t\" style=\"font-size:17px\">" + esc(l.name) + "</div><div class=\"s\">" + l.type + (l.contractor ? ' · ' + esc(l.contractor) : '') + (hrsUsed(T, l.id) ? ' · ' + hrsUsed(T, l.id) + ' h ' + tl('on jobs', 'పనిలో') : '') + "</div></div><div class=\"pp\">" + [['P', 'Present'], ['H', 'Half day'], ['A', 'Absent']].map(function (_ref12) {
        var k = _ref12[0],
          n = _ref12[1];
        return "<button class=\"" + (a && a.st === k ? 'on ' + k : '') + "\" data-act=\"fAtt\" data-w=\"" + l.id + "\" data-s=\"" + k + "\" aria-label=\"" + n + "\">" + k + "</button>";
      }).join('') + "</div></div>";
    }).join('') + "</div>\n <div class=\"mini\">" + tl('P present · H half day · A absent', 'P హాజరు · H సగం రోజు · A గైర్హాజరు') + "</div>";
  };
  V.harvest = function () {
    var hs = S.harvests.filter(function (h) {
      return h.by === me().name;
    }).slice(0, 25);
    return "<div class=\"hello\"><h2>" + tl('Harvest', 'కోత') + "</h2><div class=\"s\">" + tl('Harvest jobs are recorded inside the job. Use this for an unplanned picking.', 'కోత పనులు పనిలోనే నమోదు అవుతాయి. అదనపు కోతకు ఇది వాడండి.') + "</div></div><button class=\"btn big block\" data-act=\"fHarvest\" style=\"margin-bottom:14px\">" + tl('Record a harvest', 'కోత నమోదు చేయి') + "</button>\n <div class=\"card\">" + (hs.map(function (h) {
      return "<div class=\"li\"><div class=\"ic\">" + AICON.Harvest + "</div><div class=\"mid\"><div class=\"t\">" + num(h.qty) + " kg " + esc(h.crop) + "</div><div class=\"s\">" + esc(where(h.site, h.unit)) + " \xB7 " + fd(h.d) + " \xB7 " + tl('grade', 'గ్రేడ్') + " " + h.grade + " \xB7 " + num(h.acc) + " kg " + tl('accepted', 'మంచివి') + "</div></div>" + (h.st === 'Received' ? badge('Received', 'ok') : badge('Pending', 'warn')) + "</div>";
    }).join('') || "<div class=\"empty\">" + tl('No harvests yet', 'ఇంకా కోతలు లేవు') + "</div>") + "</div><div class=\"mini\">" + tl('Pending means the store has not weighed it in yet.', 'Pending అంటే స్టోర్‌లో ఇంకా తూకం వేయలేదు.') + "</div>";
  };
  V.history = function () {
    var js = fJobs().filter(function (j) {
      return ['Submitted', 'Approved', 'Rejected'].includes(j.st);
    }).sort(function (a, b) {
      return a.d < b.d ? 1 : -1;
    }).slice(0, 40);
    return "<div class=\"card\">" + (js.map(function (j) {
      return "<div class=\"li\" data-act=\"fOpen\" data-id=\"" + j.id + "\"><div class=\"ic\">" + AICON[j.act] + "</div><div class=\"mid\"><div class=\"t\">" + tl(esc(j.act), TE[j.act]) + " \xB7 " + esc(where(j.site, j.unit)) + "</div><div class=\"s\">" + fd(j.d) + " \xB7 " + esc(j.title) + "</div></div>" + sb(j.st) + "</div>";
    }).join('') || "<div class=\"empty\">" + tl('Nothing yet', 'ఇంకా ఏమీ లేదు') + "</div>") + "</div>";
  };
  SUB.fSubmit = function (f) {
    var j = job(f.dataset.id),
      fdt = new FormData(f),
      g = U.f_gps,
      m = j.mr && mrOf(j.mr);
    if (!g) return toast('Capture your location first · ముందు స్థానం తీసుకోండి', 'bad');
    var needExc = g.src === 'unavailable' || !g.inside,
      exc = fdt.get('exc');
    if (needExc && !exc) return toast('Choose a reason for being outside the site', 'bad');
    var crewSel = fdt.getAll('c').map(function (w) {
      return {
        w: w,
        h: +fdt.get('h_' + w) || 0
      };
    });
    if (!crewSel.length) return toast('Tick the crew who did this job', 'bad');
    for (var _iterator3 = _createForOfIteratorHelperLoose(crewSel), _step3; !(_step3 = _iterator3()).done;) {
      var c = _step3.value;
      var rem = availH(attOf(T, c.w)) - hrsUsed(T, c.w);
      if (c.h <= 0 || c.h > rem) return toast(lab(c.w).name + " has only " + rem + " h free today", 'bad');
    }
    var used = null;
    if (m && m.st === 'Issued') {
      used = +fdt.get('used');
      var max = m.iss - (m.ret || 0);
      if (!(used >= 0) || used > max) return toast("Used quantity must be between 0 and " + fq(max, m.p), 'bad');
    }
    if (j.act === 'Harvest') {
      var q = +fdt.get('hq'),
        _a = fdt.get('ha') === '' ? q : +fdt.get('ha');
      if (!(q > 0)) return toast('Enter the harvested kilograms', 'bad');
      if (_a > q) return toast('Accepted cannot be more than harvested', 'bad');
    }
    var det = {};
    ['method', 'water', 'vol', 'area', 'plants'].forEach(function (k) {
      var v = fdt.get(k);
      if (v) det[k] = isNaN(+v) ? v : +v;
    });
    if (used != null) det.used = used;
    var a = {
      id: 'AC' + ++S.seq,
      job: j.id,
      d: T,
      at: nowS(),
      site: j.site,
      unit: j.unit,
      act: j.act,
      det: det,
      crew: crewSel,
      gps: g.src === 'unavailable' ? null : {
        lat: +g.lat.toFixed(6),
        lng: +g.lng.toFixed(6),
        acc: g.acc,
        src: g.src
      },
      dist: g.src === 'unavailable' ? null : Math.round(g.dist),
      inside: g.src !== 'unavailable' && g.inside,
      exc: needExc ? exc : null,
      ok: false,
      by: myName(),
      photo: U.f_photo,
      notes: fdt.get('notes')
    };
    crewSel.forEach(function (c) {
      return S.alloc.push({
        id: 'AL' + ++S.seq,
        d: T,
        w: c.w,
        job: j.id,
        act: j.act,
        unit: j.unit,
        hrs: c.h
      });
    });
    if (m && used != null) {
      var left = r6(m.iss - (m.ret || 0) - used);
      if (left > 0) returnToStore(m, left, myName());
    }
    if (j.act === 'Harvest') {
      var _q = +fdt.get('hq'),
        acc = fdt.get('ha') === '' ? _q : +fdt.get('ha');
      var h = mkHarvest({
        d: T,
        site: j.site,
        unit: j.unit,
        qty: _q,
        acc: acc,
        grade: fdt.get('grade'),
        crates: +fdt.get('crates') || 0,
        by: myName(),
        job: j.id
      });
      det.hv = h.id;
    }
    S.acts.unshift(a);
    j.log = a.id;
    jobStep(j, 'Submitted', myName(), a.inside ? '' : 'Outside site: ' + a.exc);
    audit('Work submitted', j.id, j.act + " \xB7 " + where(j.site, j.unit) + " \xB7 " + crewSel.length + " crew" + (a.inside ? '' : ' · OUTSIDE SITE'));
    U.f_gps = null;
    U.f_photo = null;
    save();
    NAVDEPTH = 0;
    location.replace('#done-' + j.id);
    render();
    scrollTo(0, 0);
  };
  Object.assign(ON, {
    fPhoto: function fPhoto(el, t) {
      if (t !== 'change' || !el.files[0]) return;
      var fr = new FileReader();
      fr.onload = function () {
        var img = new Image();
        img.onload = function () {
          var c = document.createElement('canvas'),
            k = Math.min(1, 520 / Math.max(img.width, img.height));
          c.width = img.width * k;
          c.height = img.height * k;
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          U.f_photo = c.toDataURL('image/jpeg', .6);
          $('#ph').innerHTML = "<img src=\"" + U.f_photo + "\" alt=\"\">";
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(el.files[0]);
    }
  });
  Object.assign(ACT, {
    setLang: function setLang(d) {
      S.lang = d.l;
      applyLang();
      save();
      rerender();
    },
    fOpen: function fOpen(d) {
      U.f_gps = null;
      U.f_photo = null;
      _go('job', d.id);
    },
    fAccept: function fAccept(d) {
      var j = job(d.id);
      jobStep(j, 'Accepted', myName());
      audit('Job accepted', j.id, j.act + ' · ' + where(j.site, j.unit));
      save();
      toast('Job accepted · అంగీకరించారు');
      if (VIEW === 'job') rerender();else _go('job', j.id);
    },
    fStart: function fStart(d) {
      var j = job(d.id);
      var cr = crew().filter(function (l) {
        return attOf(T, l.id);
      });
      if (!cr.length) return toast('Mark crew attendance first · ముందు హాజరు వేయండి', 'bad');
      jobStep(j, 'In Progress', myName());
      audit('Work started', j.id, '');
      save();
      rerender();
    },
    fReqMat: function fReqMat(d) {
      var j = job(d.id),
        w = siteStore(j.site),
        have = onHand(j.mat.p, w);
      sheet('Request material · సామగ్రి', "<div class=\"row\" style=\"align-items:center\"><div class=\"big-ic\">" + svg('box') + "</div><div class=\"mid\"><div class=\"t\">" + esc(prod(j.mat.p).name) + "</div><div class=\"s\">" + esc(where(j.site, j.unit)) + " \xB7 " + tl('planned', 'కావాల్సినది') + " " + fq(j.mat.qty, j.mat.p) + "</div></div></div><label for=\"rq\">" + tl('Quantity', 'పరిమాణం') + " (" + prod(j.mat.p).uom + ")</label><input id=\"rq\" name=\"q\" type=\"number\" step=\"any\" value=\"" + j.mat.qty + "\" inputmode=\"decimal\"><div class=\"mini mt\">" + tl("Goes to " + esc(whs(w).name) + " (" + fq(have, j.mat.p) + " in stock).", esc(whs(w).name) + " \u0C15\u0C41 \u0C35\u0C46\u0C33\u0C41\u0C24\u0C41\u0C02\u0C26\u0C3F (" + fq(have, j.mat.p) + " \u0C28\u0C3F\u0C32\u0C4D\u0C35).") + "</div>", {
        form: 1,
        submit: tl('Send request', 'అభ్యర్థన పంపు'),
        sub: function sub(f) {
          var q = +f.get('q');
          if (!(q > 0)) return toast('Enter a quantity', 'bad');
          var old = j.mr && mrOf(j.mr);
          if (old && old.st === 'Rejected') old.st = 'Replaced';
          var m = requestMR(j, q, myName());
          audit('Material requested', m.id, fq(q, j.mat.p) + ' ' + prod(j.mat.p).name + ' · ' + j.id);
          save();
          closeSheet();
          toast('Request sent to store · స్టోర్‌కు పంపారు');
          rerender();
        }
      });
    },
    fGps: function fGps(d) {
      var j = job(ARG),
        s = site(j.site),
        done = function done(lat, lng, acc, src) {
          var dist = hav(lat, lng, s.lat, s.lng);
          U.f_gps = {
            lat: lat,
            lng: lng,
            acc: acc,
            src: src,
            dist: dist,
            inside: dist <= s.radius
          };
          $('#gpsBox').innerHTML = gpsBox(j.site);
        };
      if (d.m === 'device') {
        if (!navigator.geolocation) {
          U.f_gps = {
            src: 'unavailable'
          };
          $('#gpsBox').innerHTML = gpsBox(j.site);
          return;
        }
        $('#gpsBox').innerHTML = '<div class="gps mini">Getting your location…</div>';
        navigator.geolocation.getCurrentPosition(function (p) {
          return done(p.coords.latitude, p.coords.longitude, Math.round(p.coords.accuracy), 'Device GPS');
        }, function () {
          U.f_gps = {
            src: 'unavailable'
          };
          $('#gpsBox').innerHTML = gpsBox(j.site);
        }, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        });
      } else {
        var far = d.m === 'out',
          ang = Math.random() * 6.283,
          r = far ? 1200 + Math.random() * 2500 : Math.random() * 260;
        done(s.lat + r * Math.cos(ang) / 111320, s.lng + r * Math.sin(ang) / (111320 * Math.cos(s.lat * Math.PI / 180)), Math.round(4 + Math.random() * 14), 'Demo position');
      }
    },
    fGpsReset: function fGpsReset() {
      U.f_gps = null;
      $('#gpsBox').innerHTML = gpsBox(job(ARG).site);
    },
    fAtt: function fAtt(d) {
      var a = attOf(T, d.w);
      var used = hrsUsed(T, d.w),
        cap = d.s === 'P' ? 8 : d.s === 'H' ? 4 : 0;
      if (used > cap) return toast(lab(d.w).name + " already has " + used + " h on jobs today", 'bad');
      if (!a) {
        a = {
          d: T,
          w: d.w,
          st: d.s,
          by: myName()
        };
        S.att.push(a);
      } else {
        a.st = d.s;
        a.by = myName();
      }
      audit('Attendance', lab(d.w).name, fd(T) + ' → ' + d.s);
      save();
      rerender();
    },
    fAllPresent: function fAllPresent() {
      var n = 0;
      crew().forEach(function (l) {
        if (!attOf(T, l.id)) {
          S.att.push({
            d: T,
            w: l.id,
            st: 'P',
            by: myName()
          });
          n++;
        }
      });
      if (n) audit('Attendance', n + ' workers', 'Marked present');
      save();
      toast(n ? n + ' marked present' : 'Everyone is already marked');
      rerender();
    },
    fHarvest: function fHarvest() {
      var us = S.units.filter(function (u) {
        return u.fa === me().id && !u.to;
      });
      if (!us.length) return toast('No blocks assigned to you', 'bad');
      sheet('Record harvest · కోత', "<label for=\"hu\">" + tl('Block', 'బ్లాక్') + "</label><select id=\"hu\" name=\"unit\">" + us.map(function (u) {
        return opt(u.id, where(u.site, u.id) + " \xB7 " + u.crop);
      }).join('') + "</select><div class=\"row\"><div><label for=\"hq2\">" + tl('Harvested kg', 'కోత కిలోలు') + "</label><input id=\"hq2\" name=\"q\" type=\"number\" step=\"any\" inputmode=\"decimal\"></div><div><label for=\"ha2\">" + tl('Accepted kg', 'మంచివి కిలోలు') + "</label><input id=\"ha2\" name=\"a\" type=\"number\" step=\"any\" inputmode=\"decimal\"></div></div><div class=\"row\"><div><label for=\"hg2\">" + tl('Grade', 'గ్రేడ్') + "</label><select id=\"hg2\" name=\"g\">" + ['A', 'B', 'C'].map(function (g) {
        return opt(g, 'Grade ' + g);
      }).join('') + "</select></div><div><label for=\"hc2\">" + tl('Crates', 'క్రేట్లు') + "</label><input id=\"hc2\" name=\"c\" type=\"number\" inputmode=\"numeric\"></div></div>", {
        form: 1,
        submit: tl('Send to store', 'స్టోర్‌కు పంపు'),
        sub: function sub(f) {
          var q = +f.get('q'),
            a = f.get('a') === '' ? q : +f.get('a');
          if (!(q > 0) || a > q) return toast('Check harvested and accepted kilograms', 'bad');
          var u = unit(f.get('unit'));
          var h = mkHarvest({
            d: T,
            site: u.site,
            unit: u.id,
            qty: q,
            acc: a,
            grade: f.get('g'),
            crates: +f.get('c') || 0,
            by: myName()
          });
          audit('Harvest recorded', h.id, num(q) + ' kg ' + u.crop + ' · ' + where(u.site, u.id));
          save();
          closeSheet();
          toast('Harvest sent to ' + whs(h.w).name + ' for weighing');
          rerender();
        }
      });
    }
  });
})();
boot('field');
