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
APPS.owner = {
  name: 'Estate HQ',
  role: 'owner',
  home: 'overview',
  parent: {
    site: 'sites'
  },
  sub: function sub() {
    return S.sites.filter(function (s) {
      return s.status === 'Active';
    }).length + " active sites \xB7 " + num(sum(S.sites, function (s) {
      return s.acres;
    })) + " acres";
  },
  nav: [['overview', 'Overview', 'home'], ['sites', 'Sites', 'map'], ['approvals', 'Approvals', 'check', function () {
    return S.pos.filter(function (o) {
      return ['Awaiting owner', 'Invoiced'].includes(poStage(o));
    }).length;
  }], ['sales', 'Sales', 'truck'], ['reports', 'Reports', 'chart'], ['team', 'Team', 'users']],
  titleOf: function titleOf(v, a) {
    return v === 'site' ? sName(a) : null;
  },
  fab: function fab(v) {
    return v === 'sales' && U.o_sotab === 'orders' ? ['+ Sales order', 'oNewSO'] : null;
  },
  views: {}
};
(function () {
  var V = APPS.owner.views;
  var ALL = function ALL() {
    return new Set(S.sites.map(function (s) {
      return s.id;
    }));
  };
  var greet = function greet() {
    var h = new Date().getHours();
    return h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
  };
  var teamSites = function teamSites() {
    return S.sites.filter(function (s) {
      return supervisorOf(s.id) || S.programs.some(function (p) {
        return p.site === s.id && p.status === 'Active';
      });
    });
  };
  V.overview = function () {
    var A = ALL(),
      c = compliance(A, dAdd(T, -14), dAdd(T, -1)),
      m0 = T.slice(0, 8) + '01',
      act = S.sites.filter(function (s) {
        return s.status === 'Active';
      });
    var appr = S.pos.filter(function (o) {
        return poStage(o) === 'Awaiting owner';
      }),
      payd = S.pos.filter(function (o) {
        return poStage(o) === 'Invoiced';
      }),
      s30 = S.sos.filter(function (o) {
        return o.d >= dAdd(T, -29) && ['Dispatched', 'Delivered', 'Invoiced'].includes(o.stage);
      });
    var h = "<div class=\"hello\"><div class=\"mini\">" + fdw(T) + "</div><h2 class=\"disp\">Good " + greet() + ", " + esc(first(me().name)) + "</h2></div>\n <div class=\"kpis k4\">" + kpi('Active sites', act.length + "<small> / " + S.sites.length + "</small>", num(sum(S.sites, function (s) {
      return s.acres;
    })) + ' acres under management') + "\n " + kpi('Schedule compliance', c.pct + '%', c.done + " of " + c.due + " operations \xB7 last 14 days", c.pct < 85 ? 'warn' : 'ok', trend(Array.from({
      length: 14
    }, function (_, i) {
      var d = dAdd(T, i - 14),
        cc = compliance(A, d, d);
      return {
        v: cc.due ? cc.pct : 0,
        cls: cc.due ? cc.pct >= 85 ? 'ok' : cc.pct >= 60 ? 'warn' : 'bad' : '',
        t: fd(d) + ' · ' + cc.pct + '%'
      };
    }))) + "\n " + kpi('Labour cost · this month', inrS(labourCost(A, m0, T)), 'each worker-day counted once') + "\n " + kpi('Inputs used · this month', inrS(inputCost(A, m0, T)), 'issued to field at FIFO cost') + "\n " + kpi('Stock value', inrS(stockVal()), S.whs.length + ' stores · FIFO') + "\n " + kpi('Harvest · 30 days', num(harvestKg(A, dAdd(T, -29), T) / 1000, 1) + ' t', 'accepted quantity') + "\n " + kpi('Sales · 30 days', inrS(sum(s30, function (o) {
      return o.qty * o.price + o.chg;
    })), s30.length + ' orders dispatched') + "\n " + kpi('Waiting for you', appr.length + payd.length, appr.length + " purchase approval" + (appr.length === 1 ? '' : 's') + " \xB7 " + payd.length + " payments", appr.length + payd.length ? 'warn' : '') + "</div>";
    var AT = [];
    appr.forEach(function (o) {
      return AT.push(row('check', o.id + " \xB7 " + inrS(poVal(o)) + " needs approval", esc(supp(o.sup).name) + " \xB7 " + o.lines.map(function (l) {
        return esc(prod(l.p).name);
      }).join(', '), null, null, null, "<div class=\"rowbtn\"><button class=\"btn sm sec\" data-act=\"oAp\" data-v=\"po\">View</button><button class=\"btn sm\" data-act=\"oPoOk\" data-id=\"" + o.id + "\">Approve</button></div>"));
    });
    if (payd.length) AT.push(row('check', payd.length + " supplier invoice" + (payd.length > 1 ? 's' : '') + " ready for payment", inrS(sum(payd, function (o) {
      return o.inv.amt;
    })) + ' in total', null, null, null, "<button class=\"btn sm sec\" data-act=\"oAp\" data-v=\"pay\">Pay</button>"));
    teamSites().forEach(function (s) {
      var n = compliance(new Set([s.id]), dAdd(T, -21), dAdd(T, -1)).over;
      if (n) AT.push(row('cal', s.name + ": " + n + " scheduled operations missed", 'Not assigned or not done in the last 3 weeks', 'go', 'site', s.id));
    });
    var off = S.acts.filter(function (a) {
      return !a.inside && !a.ok;
    });
    if (off.length) AT.push(row('map', off.length + " activity logs submitted outside the site boundary", 'Supervisors have not authorized these yet'));
    var low = lowStock();
    if (low.length) AT.push(row('box', low.length + " inputs below reorder level", low.slice(0, 3).map(function (p) {
      return esc(p.name);
    }).join(', ')));
    var noP = S.units.filter(function (u) {
      return u.fa && !u.to && !progOf(u.id);
    });
    if (noP.length) AT.push(row('flask', noP.length + " blocks have no crop protocol", noP.map(function (u) {
      return esc(where(u.site, u.id)) + ' (' + esc(u.crop) + ')';
    }).join(', ')));
    var noSv = S.sites.filter(function (s) {
      return s.status === 'Active' && !supervisorOf(s.id);
    }).length;
    if (noSv) AT.push(row('users', noSv + " active sites have no supervisor yet", 'Assign one from Sites'));
    var rows = teamSites().map(function (s) {
      var id = new Set([s.id]),
        cc = compliance(id, dAdd(T, -14), dAdd(T, -1));
      return "<tr data-act=\"go\" data-v=\"site\" data-arg=\"" + s.id + "\"><td>" + esc(s.name) + "<div class=\"mini\">" + esc((supervisorOf(s.id) || {}).name || 'No supervisor') + "</div></td><td class=\"n\">" + (cc.due ? cc.pct + '%' : '—') + "</td><td class=\"n\">" + (cc.over || '—') + "</td><td class=\"n\">" + inrS(labourCost(id, dAdd(T, -13), T)) + "</td><td class=\"n\">" + inrS(inputCost(id, dAdd(T, -13), T)) + "</td><td class=\"n\">" + num(harvestKg(id, dAdd(T, -29), T)) + " kg</td></tr>";
    }).join('');
    h += "<div class=\"cols\"><div><div class=\"h\">Site performance</div><div class=\"card\"><div class=\"tw\"><table class=\"tbl league\"><tr><th>Site</th><th class=\"n\">On schedule</th><th class=\"n\">Missed</th><th class=\"n\">Labour 14d</th><th class=\"n\">Inputs 14d</th><th class=\"n\">Harvest 30d</th></tr>" + rows + "</table></div><div class=\"mini mt\">" + (S.sites.length - teamSites().length) + " other sites have no team or crop protocol yet.</div></div></div>\n <div><div class=\"h\">Needs your attention <span class=\"b b-" + (AT.length ? 'warn' : 'ok') + "\">" + AT.length + "</span></div><div class=\"card\">" + (AT.join('') || '<div class="empty">Nothing waiting</div>') + "</div></div></div>\n <div class=\"h\">Latest across all apps</div><div class=\"card\">" + S.audit.slice(0, 7).map(auditRow).join('') + "</div>";
    return h;
  };
  function row(ic, t, s, act, v, arg, btn) {
    return "<div class=\"li\" " + (act ? "data-act=\"" + act + "\" data-v=\"" + (v || '') + "\" data-arg=\"" + (arg || '') + "\"" : '') + "><div class=\"ic\">" + svg(ic) + "</div><div class=\"mid\"><div class=\"t\">" + t + "</div><div class=\"s\">" + s + "</div></div>" + (btn || (act ? '<span class="mini">›</span>' : '')) + "</div>";
  }
  var appName = function appName(a) {
    return APPS[a] && APPS[a].name || a || '';
  };
  function auditRow(a) {
    return "<div class=\"li\"><div class=\"mid\"><div class=\"t\" style=\"font-weight:600\">" + esc(a.action) + " \xB7 <span style=\"font-weight:500\">" + esc(a.ref) + "</span></div><div class=\"s\">" + esc(a.detail) + "</div><div class=\"s\">" + esc(a.user) + " \xB7 " + esc(appName(a.app)) + " \xB7 " + ft(a.t) + "</div></div></div>";
  }
  V.sites = function () {
    return "" + search('o_q', 'oSiteQ', 'Search sites, places, supervisors') + chips('o_flt', [['all', 'All ' + S.sites.length], ['team', 'With team'], ['palm', 'Oil palm'], ['veg', 'Vegetables'], ['idle', 'Not active']]) + "<div id=\"oSites\">" + siteList() + "</div>";
  };
  function siteList() {
    var q = U.o_q.toLowerCase(),
      f = U.o_flt;
    var ss = S.sites.filter(function (s) {
      var sv = supervisorOf(s.id);
      return (!q || (s.name + s.loc + (sv ? sv.name : '')).toLowerCase().includes(q)) && (f === 'all' || f === 'team' && sv || f === 'palm' && s.crops.includes('Oil Palm') || f === 'veg' && !s.crops.includes('Oil Palm') || f === 'idle' && s.status !== 'Active');
    });
    return "<div class=\"mini\" style=\"margin:0 2px 8px\">" + ss.length + " sites \xB7 " + num(sum(ss, function (s) {
      return s.acres;
    })) + " acres</div><div class=\"kpis\" style=\"grid-template-columns:repeat(auto-fill,minmax(260px,1fr))\">" + (ss.map(function (s) {
      var sv = supervisorOf(s.id),
        cc = compliance(new Set([s.id]), dAdd(T, -14), dAdd(T, -1));
      var tone = !cc.due ? '' : cc.pct >= 85 ? 'ok' : cc.pct >= 60 ? 'warn' : 'bad';
      return "<div class=\"card tap mb0 sitecard " + tone + "\" data-act=\"go\" data-v=\"site\" data-arg=\"" + s.id + "\"><i></i><div><div class=\"row\" style=\"align-items:center\"><div class=\"mid\"><div class=\"t\">" + esc(s.name) + "</div><div class=\"s\">" + s.id + " \xB7 " + esc(s.loc) + "</div></div>" + badge(s.status) + "</div><div class=\"mt\">" + s.crops.map(function (c) {
        return "<span class=\"tag\">" + esc(c) + "</span>";
      }).join('') + "</div><div class=\"s mt\">" + num(s.acres) + " ac \xB7 " + leafAt(s.id, T).length + " blocks \xB7 " + (sv ? esc(sv.name) : '<span class="warn-ink">No supervisor</span>') + (cc.due ? ' · <b>' + cc.pct + '%</b> on schedule' : '') + "</div></div></div>";
    }).join('') || '<div class="empty">No sites match</div>') + "</div>";
  }
  V.site = function (id) {
    var s = site(id);
    if (!s) return '<div class="empty">Site not found</div>';
    var d = U.o_asof,
      us = unitsAt(id, d),
      blocks = us.filter(function (u) {
        return u.lvl === 'Block';
      }),
      sv = supervisorOf(id),
      fas = fasOf(id),
      ids = new Set([id]),
      cc = compliance(ids, dAdd(T, -14), dAdd(T, -1));
    var h = "<div class=\"cols\"><div><div class=\"card\"><div class=\"row\" style=\"align-items:center\"><div class=\"mid\"><div class=\"t\" style=\"font-size:18px\">" + esc(s.name) + "</div><div class=\"s\">" + s.id + " \xB7 " + esc(s.loc) + "</div></div>" + badge(s.status) + "</div>\n <div class=\"kv2 mt\"><div>Acreage</div><div>" + num(s.acres) + " acres</div><div>Crops</div><div>" + s.crops.map(esc).join(', ') + "</div><div>Geofence</div><div>" + s.lat + ", " + s.lng + " \xB7 " + s.radius + " m radius</div><div>Site store</div><div>" + (S.whs.filter(function (w) {
      return w.site === id;
    }).map(function (w) {
      return esc(w.name);
    }).join(', ') || 'Served from Central Warehouse') + "</div>\n <div>Supervisor</div><div><select data-on=\"oSetSv\" data-site=\"" + id + "\" aria-label=\"Supervisor\">" + opt('', 'Not assigned', sv && sv.id) + S.users.filter(function (u) {
      return u.role === 'supervisor';
    }).map(function (u) {
      return opt(u.id, u.name, sv && sv.id);
    }).join('') + "</select></div>\n <div>Field associates</div><div>" + (fas.map(function (u) {
      return esc(u.name);
    }).join(', ') || 'None') + "</div></div></div></div>\n <div><div class=\"kpis\">" + kpi('On schedule · 14d', cc.due ? cc.pct + '%' : '—', cc.due ? cc.done + "/" + cc.due + " operations" : 'No protocol yet') + kpi('Labour · 14d', inrS(labourCost(ids, dAdd(T, -13), T))) + kpi('Inputs · 14d', inrS(inputCost(ids, dAdd(T, -13), T))) + kpi('Harvest · 30d', num(harvestKg(ids, dAdd(T, -29), T)) + ' kg') + "</div></div></div>\n <div class=\"h\">Blocks and sub-blocks <button class=\"btn sm sec\" data-act=\"oAddUnit\" data-site=\"" + id + "\">+ Add block</button></div>\n <div class=\"card\"><div class=\"row\" style=\"align-items:center\"><label class=\"mini\" for=\"oAsof\" style=\"flex:0 0 auto;margin:0\">Structure as of</label><input id=\"oAsof\" type=\"date\" value=\"" + d + "\" data-on=\"oAsof\" style=\"padding:7px 10px\"></div>\n " + (d !== T ? "<div class=\"note info mt mb0\">Showing the structure that applied on " + fd(d) + ". New work always uses today's structure.</div>" : '') + "\n <div class=\"mt\">" + (blocks.map(function (b) {
      return unitRow(b, d) + us.filter(function (c) {
        return c.parent === b.id;
      }).map(function (c) {
        return unitRow(c, d);
      }).join('');
    }).join('') || '<div class="empty">No blocks on this date</div>') + "</div></div>";
    var hist = S.units.filter(function (u) {
      return u.site === id && u.to && u.to < T;
    });
    if (hist.length) h += "<div class=\"h\">Closed units (kept for history)</div><div class=\"card\">" + hist.map(function (u) {
      var kids = S.units.filter(function (x) {
        return x.splitFrom === u.id;
      });
      return "<div class=\"li\"><div class=\"mid\"><div class=\"t\">" + u.code + " <span class=\"mini\">" + u.lvl + "</span></div><div class=\"s\">" + fd(u.from) + " \u2192 " + fd(u.to) + (kids.length ? ' · split into ' + kids.map(function (k) {
        return k.code;
      }).join(', ') : '') + "</div></div>" + badge('Closed') + "</div>";
    }).join('') + "</div><div class=\"note info\">Blocks are never renamed or deleted. A split closes the old block on a date and opens the new ones from the next day, so earlier reports keep the original structure.</div>";
    return h;
  };
  function unitRow(u, d) {
    var pg = progOf(u.id),
      kids = S.units.filter(function (x) {
        return x.parent === u.id && !x.to;
      }),
      fa = u.fa && usr(u.fa),
      editable = !u.to && d === T;
    return "<div class=\"li\" style=\"" + (u.lvl === 'Sub-block' ? 'padding-left:18px' : '') + "\"><div class=\"mid\"><div class=\"t\">" + u.code + " <span class=\"mini\">" + u.lvl + "</span></div><div class=\"s\">" + esc(u.crop) + " \xB7 " + esc(u.variety) + " \xB7 " + u.area + " ac \xB7 " + num(u.plants) + " plants</div><div class=\"s\">Valid " + fd(u.from) + " \u2192 " + (u.to ? fd(u.to) : 'open') + (fa ? ' · ' + esc(fa.name) : '') + (pg ? ' · ' + esc(tpl(pg.tpl).name) : '') + "</div>\n " + (editable ? "<div class=\"wrap mt\"><button class=\"btn sm sec\" data-act=\"oSplit\" data-id=\"" + u.id + "\">Split</button>" + (u.lvl === 'Block' && !kids.length ? "<button class=\"btn sm sec\" data-act=\"oAddUnit\" data-site=\"" + u.site + "\" data-parent=\"" + u.id + "\">+ Sub-block</button>" : '') + "<button class=\"btn sm sec\" data-act=\"oEditUnit\" data-id=\"" + u.id + "\">Plants & crop</button><button class=\"btn sm bad\" data-act=\"oCloseUnit\" data-id=\"" + u.id + "\">Deactivate</button></div>" : '') + "</div>" + (u.to ? badge('Ends ' + fd(u.to), 'warn') : badge('Active')) + "</div>";
  }
  V.approvals = function () {
    var a = S.pos.filter(function (o) {
        return poStage(o) === 'Awaiting owner';
      }),
      p = S.pos.filter(function (o) {
        return poStage(o) === 'Invoiced';
      });
    var h = seg('o_ap', [['po', "Purchases (" + a.length + ")"], ['pay', "Payments (" + p.length + ")"]]);
    if (U.o_ap === 'po') h += "<div class=\"note acc\">Purchase orders above " + inr(PO_LIMIT) + " need your approval before the store can place them. Smaller orders go straight through.</div>" + (a.map(function (o) {
      var ind = o.ind && S.indents.find(function (i) {
        return i.id === o.ind;
      });
      return "<div class=\"card\"><div class=\"row\" style=\"align-items:center\"><div class=\"mid\"><div class=\"t\">" + o.id + " \xB7 " + esc(supp(o.sup).name) + "</div><div class=\"s\">Raised by " + esc(o.by) + " \xB7 " + fd(o.d) + " \xB7 deliver to " + esc(whs(o.w).name) + "</div></div><div class=\"disp\" style=\"font-size:20px;font-weight:600\">" + inrS(poVal(o)) + "</div></div>\n <div class=\"tw mt\"><table class=\"tbl\"><tr><th>Item</th><th class=\"n\">Qty</th><th class=\"n\">Rate</th><th class=\"n\">Value</th></tr>" + o.lines.map(function (l) {
        return "<tr><td>" + esc(prod(l.p).name) + "</td><td class=\"n\">" + fq(l.qty, l.p) + "</td><td class=\"n\">" + inr(l.rate) + "</td><td class=\"n\">" + inr(l.qty * l.rate) + "</td></tr>";
      }).join('') + "</table></div>\n " + (ind ? "<div class=\"note info mt\">Requested by " + esc(ind.by) + " (" + ind.id + "): " + esc(ind.note) + "</div>" : '') + "<div class=\"row mt\"><button class=\"btn bad\" data-act=\"oPoRej\" data-id=\"" + o.id + "\">Reject</button><button class=\"btn\" data-act=\"oPoOk\" data-id=\"" + o.id + "\">Approve order</button></div></div>";
    }).join('') || '<div class="card empty">No purchase orders waiting</div>');else h += p.map(function (o) {
      var rv = sum(o.lines, function (l) {
          return l.recv * l.rate;
        }),
        s = supp(o.sup),
        due = dAdd(o.inv.d, parseInt(s.terms) || 0);
      return "<div class=\"card\"><div class=\"row\" style=\"align-items:center\"><div class=\"mid\"><div class=\"t\">" + esc(s.name) + "</div><div class=\"s\">" + esc(o.inv.no) + " \xB7 " + o.id + " \xB7 invoice " + fd(o.inv.d) + " \xB7 terms " + esc(s.terms) + "</div></div><div class=\"disp\" style=\"font-size:20px;font-weight:600\">" + inr(o.inv.amt) + "</div></div>\n <div class=\"wrap mt\">" + (Math.abs(o.inv.amt - rv) < 1 ? badge('Matches goods received', 'ok') : badge('Differs from goods received by ' + inr(o.inv.amt - rv), 'warn')) + " " + (due < T ? badge('Due ' + fd(due) + ' · overdue', 'bad') : badge('Due ' + fd(due))) + "</div><div class=\"row mt\"><button class=\"btn\" data-act=\"oPay\" data-id=\"" + o.id + "\">Record payment</button></div></div>";
    }).join('') || '<div class="card empty">No invoices waiting for payment</div>';
    return h;
  };
  V.sales = function () {
    var h = seg('o_sotab', [['orders', 'Orders'], ['customers', 'Customers']]);
    if (U.o_sotab === 'customers') return h + S.customers.map(function (c) {
      var os = S.sos.filter(function (s) {
        return s.cust === c.id;
      });
      return "<div class=\"card\"><div class=\"t\">" + esc(c.name) + "</div><div class=\"s\">" + esc(c.contact) + " \xB7 Terms " + esc(c.terms) + "</div><div class=\"s mt\">" + os.length + " orders \xB7 " + inr(sum(os, function (s) {
        return s.qty * s.price + s.chg;
      })) + " \xB7 " + num(sum(os, function (s) {
        return s.qty;
      })) + " kg</div></div>";
    }).join('');
    var cnt = function cnt(s) {
      return S.sos.filter(function (o) {
        return o.stage === s;
      }).length;
    };
    h += chips('o_so', [['all', 'All ' + S.sos.length]].concat(SOST.map(function (s) {
      return [s, s + ' ' + cnt(s)];
    })));
    var os = S.sos.filter(function (o) {
      return U.o_so === 'all' || o.stage === U.o_so;
    }).slice().reverse();
    return h + ("<div class=\"card\">" + (os.map(function (o) {
      return "<div class=\"li\" data-act=\"oSO\" data-id=\"" + o.id + "\"><div class=\"ic\">" + svg('truck') + "</div><div class=\"mid\"><div class=\"t\">" + o.id + " \xB7 " + esc(cust(o.cust).name) + "</div><div class=\"s\">" + num(o.qty) + " kg " + esc(prod(o.p).name) + " @ " + inr(o.price) + " \xB7 from " + esc(whs(o.w).name) + "</div><div class=\"s\">" + fd(o.d) + (o.dc ? ' · ' + o.dc : '') + "</div></div><div class=\"end\">" + badge(o.stage) + "<span class=\"mini\">" + inr(o.qty * o.price + o.chg) + "</span></div></div>";
    }).join('') || '<div class="empty">None</div>') + "</div><div class=\"mini\">You create orders and record invoice numbers. Store & Purchase allocates stock, dispatches and confirms delivery.</div>");
  };
  function openSO(o) {
    var p = prod(o.p),
      free = onHand(o.p, o.w) - reserved(o.p, o.w, o.id);
    sheet(o.id, stepper(SOST, o.stage) + "<div class=\"kv2 mt\"><div>Customer</div><div>" + esc(cust(o.cust).name) + "</div><div>Product</div><div>" + esc(p.name) + "</div><div>Quantity</div><div>" + num(o.qty) + " kg @ " + inr(o.price) + "/kg</div><div>Charges</div><div>" + inr(o.chg) + " transport</div><div>Order value</div><div><b>" + inr(o.qty * o.price + o.chg) + "</b></div><div>Ship from</div><div>" + esc(whs(o.w).name) + " \xB7 " + num(free) + " kg free</div>" + (o.dc ? "<div>Dispatch</div><div>" + o.dc + " \xB7 " + esc(o.veh) + "</div>" : '') + (o.del != null ? "<div>Delivered</div><div>" + num(o.del) + " kg</div>" : '') + (o.inv ? "<div>Invoice ref</div><div>" + esc(o.inv) + "</div>" : '') + (o.ret ? "<div>Returned</div><div>" + num(o.ret) + " kg</div>" : '') + "</div>\n <div class=\"h\">History</div>" + o.h.slice().reverse().map(function (x) {
      return "<div class=\"s\" style=\"padding:3px 0\">" + badge(x.st) + " " + esc(x.by) + " \xB7 " + ft(x.at) + "</div>";
    }).join(''), {
      foot: fbtns([].concat(o.stage === 'Order' ? [['Cancel order', 'oSOCancel', 'bad', o.id]] : [], o.stage === 'Delivered' ? [['Record invoice', 'oSOInv', '', o.id]] : []))
    });
  }
  V.reports = function () {
    var fs = U.o_rs === 'all' ? ALL() : new Set([U.o_rs]),
      from = dAdd(T, -(+U.o_rp - 1)),
      inP = function inP(d) {
        return d >= from && d <= T;
      };
    var h = "<div class=\"note info\">These are the dashboards planned for Power BI, drawn from the same tables. Blocks keep their effective dates and stock keeps its FIFO layers, so the BI model does not depend on a licence tier.</div>\n " + chips('o_rp', [['7', '7 days'], ['30', '30 days'], ['90', '90 days']]) + "<select data-on=\"oRSite\" style=\"margin-bottom:12px\" aria-label=\"Site\">" + opt('all', 'All sites', U.o_rs) + S.sites.map(function (s) {
      return opt(s.id, s.name, U.o_rs);
    }).join('') + "</select>\n " + chips('o_rt', [['A', 'Plantation'], ['B', 'Field operations'], ['C', 'Manpower'], ['D', 'Purchase & stock'], ['E', 'Production'], ['F', 'Sales']]);
    var acts = S.acts.filter(function (a) {
        return fs.has(a.site) && inP(a.d);
      }),
      ops = S.ops.filter(function (o) {
        return fs.has(o.site) && inP(o.d) && !o.hist && o.d < T;
      });
    if (U.o_rt === 'A') {
      var ss = S.sites.filter(function (s) {
          return fs.has(s.id);
        }),
        us = S.units.filter(function (u) {
          return fs.has(u.site) && u.lvl === 'Block' && u.from <= T && (!u.to || u.to >= T);
        });
      h += "<div class=\"kpis\">" + kpi('Active sites', ss.filter(function (s) {
        return s.status === 'Active';
      }).length, ss.length + ' registered') + kpi('Area', num(sum(ss, function (s) {
        return s.acres;
      })) + ' ac') + kpi('Plants', num(sum(ss, function (s) {
        return sum(leafAt(s.id, T), function (u) {
          return u.plants;
        });
      }))) + kpi('Work logged', acts.length, 'activity records') + "</div>\n  <div class=\"cols even\"><div class=\"card\"><div class=\"mini\"><b>Area by crop (acres)</b></div>" + bars(group(us, function (u) {
        return u.crop;
      }, function (u) {
        return u.area;
      })) + "</div><div class=\"card\"><div class=\"mini\"><b>Work logged by activity</b></div>" + bars(group(acts, function (a) {
        return a.act;
      })) + "</div></div>";
    }
    if (U.o_rt === 'B') {
      var c = compliance(fs, from, dAdd(T, -1));
      h += "<div class=\"kpis\">" + kpi('On schedule', c.pct + '%', c.done + "/" + c.due + " operations", c.pct < 85 ? 'warn' : 'ok') + kpi('Missed', c.over, '', c.over ? 'bad' : '') + kpi('Water used', num(sum(acts, function (a) {
        return a.det.water || 0;
      }) / 1000, 1) + ' kL') + kpi('Inside geofence', acts.length ? pct(acts.filter(function (a) {
        return a.inside;
      }).length, acts.length) + '%' : '—') + "</div>\n  <div class=\"cols even\"><div class=\"card\"><div class=\"mini\"><b>Scheduled operations by status</b></div>" + bars(group(ops, function (o) {
        return opState(o);
      })) + "</div><div class=\"card\"><div class=\"mini\"><b>Input cost charged to field (FIFO)</b></div>" + bars(group(S.txns.filter(function (t) {
        return t.type === 'Issue' && t.site && fs.has(t.site) && inP(t.d);
      }), function (t) {
        return prod(t.p).name;
      }, function (t) {
        return t.cost;
      }), inrS) + "</div></div>";
    }
    if (U.o_rt === 'C') {
      var ls = S.labour.filter(function (l) {
          return fs.has(l.site);
        }),
        ids = new Set(ls.map(function (l) {
          return l.id;
        })),
        at = S.att.filter(function (a) {
          return ids.has(a.w) && inP(a.d);
        }),
        al = S.alloc.filter(function (a) {
          return ids.has(a.w) && inP(a.d);
        }),
        cost = sum(at, dayCost),
        days = [].concat(new Set(at.map(function (a) {
          return a.d;
        }))).sort();
      h += "<div class=\"kpis\">" + kpi('Attendance', at.length ? pct(sum(at, function (a) {
        return a.st === 'P' ? 1 : a.st === 'H' ? .5 : 0;
      }), at.length) + '%' : '—', ls.length + ' workers') + kpi('Labour cost', inrS(cost)) + kpi('Allocated to jobs', cost ? pct(sum(al, allocCost), cost) + '%' : '—', 'of attendance cost') + kpi('Worker-days', num(sum(at, function (a) {
        return a.st === 'P' ? 1 : a.st === 'H' ? .5 : 0;
      }), 1)) + "</div>\n  <div class=\"cols even\"><div class=\"card\"><div class=\"mini\"><b>Daily labour cost</b></div>" + bars(days.slice(-14).map(function (d) {
        return {
          l: fd(d),
          v: sum(at.filter(function (a) {
            return a.d === d;
          }), dayCost)
        };
      }), inr) + "</div><div class=\"card\"><div class=\"mini\"><b>Labour cost by activity</b></div>" + bars(group(al, function (a) {
        return a.act;
      }, allocCost), inr) + "</div></div>";
    }
    if (U.o_rt === 'D') {
      var ws = new Set(S.whs.filter(function (w) {
          return U.o_rs === 'all' || w.site === U.o_rs;
        }).map(function (w) {
          return w.id;
        })),
        rc = S.txns.filter(function (t) {
          return t.type === 'Receipt' && ws.has(t.to) && inP(t.d);
        }),
        _ls = S.layers.filter(function (l) {
          return ws.has(l.w) && l.rem > 1e-9 && prod(l.p).cat !== 'Produce';
        });
      var age = [['0–30 days', 0, 30], ['31–60 days', 31, 60], ['61–90 days', 61, 90], ['Over 90 days', 91, 1e9]].map(function (_ref11) {
        var l = _ref11[0],
          a = _ref11[1],
          b = _ref11[2];
        return {
          l: l,
          v: sum(_ls.filter(function (x) {
            var g = dDiff(x.d, T);
            return g >= a && g <= b;
          }), function (x) {
            return x.rem * x.c;
          })
        };
      });
      h += "<div class=\"kpis\">" + kpi('Purchases received', inrS(sum(rc, function (t) {
        return t.cost;
      })), rc.length + ' receipts') + kpi('Stock value', inrS(sum(_ls, function (l) {
        return l.rem * l.c;
      }))) + kpi('Below reorder', lowStock().length, '', lowStock().length ? 'warn' : '') + kpi('Expiring in 45 days', expiring().length, '', expiring().length ? 'warn' : '') + "</div>\n  <div class=\"cols even\"><div class=\"card\"><div class=\"mini\"><b>Stock value by store</b></div>" + bars(S.whs.filter(function (w) {
        return ws.has(w.id);
      }).map(function (w) {
        return {
          l: w.name,
          v: sum(_ls.filter(function (l) {
            return l.w === w.id;
          }), function (l) {
            return l.rem * l.c;
          })
        };
      }), inrS) + "</div><div class=\"card\"><div class=\"mini\"><b>Stock ageing by layer date</b></div>" + bars(age, inrS) + "</div></div>";
    }
    if (U.o_rt === 'E') {
      var hv = S.harvests.filter(function (x) {
        return fs.has(x.site) && inP(x.d);
      });
      h += "<div class=\"kpis\">" + kpi('Harvested', num(sum(hv, function (x) {
        return x.qty;
      })) + ' kg') + kpi('Accepted', num(sum(hv, function (x) {
        return x.acc;
      })) + ' kg', '', 'ok') + kpi('Rejected', num(sum(hv, function (x) {
        return x.rej;
      })) + ' kg', pct(sum(hv, function (x) {
        return x.rej;
      }), sum(hv, function (x) {
        return x.qty;
      })) + '%', 'warn') + kpi('Harvest rounds', hv.length) + "</div>\n  <div class=\"cols even\"><div class=\"card\"><div class=\"mini\"><b>Accepted by crop (kg)</b></div>" + bars(group(hv, function (x) {
        return x.crop;
      }, function (x) {
        return x.acc;
      })) + "</div><div class=\"card\"><div class=\"mini\"><b>Accepted by block (kg)</b></div>" + bars(group(hv, function (x) {
        return where(x.site, x.unit);
      }, function (x) {
        return x.acc;
      }).slice(0, 10)) + "</div></div>";
    }
    if (U.o_rt === 'F') {
      var os = S.sos.filter(function (o) {
          return inP(o.d);
        }),
        sent = os.filter(function (o) {
          return ['Dispatched', 'Delivered', 'Invoiced'].includes(o.stage);
        });
      h += "<div class=\"kpis\">" + kpi('Sales value', inrS(sum(sent, function (o) {
        return o.qty * o.price + o.chg;
      })), 'dispatched or later') + kpi('Quantity sold', num(sum(sent, function (o) {
        return o.qty;
      })) + ' kg') + kpi('Waiting to dispatch', os.filter(function (o) {
        return ['Order', 'Allocated'].includes(o.stage);
      }).length) + kpi('Returns', num(sum(os, function (o) {
        return o.ret || 0;
      })) + ' kg') + "</div>\n  <div class=\"cols even\"><div class=\"card\"><div class=\"mini\"><b>Sales by crop</b></div>" + bars(group(sent, function (o) {
        return prod(o.p).name;
      }, function (o) {
        return o.qty * o.price;
      }), inrS) + "</div><div class=\"card\"><div class=\"mini\"><b>Sales by customer</b></div>" + bars(group(sent, function (o) {
        return cust(o.cust).name;
      }, function (o) {
        return o.qty * o.price;
      }), inrS) + "</div></div>";
    }
    return h;
  };
  V.team = function () {
    var h = seg('o_team', [['people', 'People & access'], ['audit', 'Audit trail']]);
    if (U.o_team === 'audit') return h + (search('o_aq', 'oAudQ', 'Search action, reference, person') + "<div id=\"oAud\">" + audList() + "</div>");
    return h + Object.entries(ROLE_N).map(function (_ref12) {
      var r = _ref12[0],
        n = _ref12[1];
      return "<div class=\"h\">" + n + "</div><div class=\"card\">" + S.users.filter(function (u) {
        return u.role === r;
      }).map(function (u) {
        return "<div class=\"li\" data-act=\"oUser\" data-id=\"" + u.id + "\"><div class=\"ic\">" + svg('users') + "</div><div class=\"mid\"><div class=\"t\">" + esc(u.name) + "</div><div class=\"s\">" + esc(u.title) + "</div><div class=\"s\">" + (u.sites === '*' ? 'All sites' : u.sites.map(sShort).join(', ')) + "</div></div><span class=\"mini\">Edit \u203A</span></div>";
      }).join('') + "</div>";
    }).join('');
  };
  function audList() {
    var q = U.o_aq.toLowerCase();
    return "<div class=\"card\">" + (S.audit.filter(function (x) {
      return !q || (x.action + x.ref + x.user + x.detail).toLowerCase().includes(q);
    }).slice(0, 100).map(auditRow).join('') || '<div class="empty">No entries</div>') + "</div>";
  }
  Object.assign(ON, {
    oSiteQ: function oSiteQ(el) {
      U.o_q = el.value;
      $('#oSites').innerHTML = siteList();
    },
    oAudQ: function oAudQ(el) {
      U.o_aq = el.value;
      $('#oAud').innerHTML = audList();
    },
    oAsof: function oAsof(el, t) {
      if (t === 'change' && el.value) {
        U.o_asof = el.value;
        rerender();
      }
    },
    oRSite: function oRSite(el, t) {
      if (t === 'change') {
        U.o_rs = el.value;
        rerender();
      }
    },
    oSetSv: function oSetSv(el, t) {
      if (t !== 'change') return;
      var sid = el.dataset.site;
      S.users.filter(function (u) {
        return u.role === 'supervisor' && u.sites.includes(sid);
      }).forEach(function (u) {
        return u.sites = u.sites.filter(function (x) {
          return x !== sid;
        });
      });
      if (el.value) usr(el.value).sites.push(sid);
      audit('Supervisor assigned', sName(sid), el.value ? usr(el.value).name : 'Unassigned');
      save();
      toast(el.value ? usr(el.value).name + ' now supervises ' + sName(sid) : 'Supervisor removed');
      rerender();
    }
  });
  Object.assign(ACT, {
    oAp: function oAp(d) {
      U.o_ap = d.v;
      _go('approvals');
    },
    oSO: function oSO(d) {
      return openSO(S.sos.find(function (o) {
        return o.id === d.id;
      }));
    },
    oPoOk: function oPoOk(d) {
      var o = S.pos.find(function (x) {
        return x.id === d.id;
      });
      o.approved = true;
      o.apprBy = myName();
      if (o.ind) {
        var i = S.indents.find(function (x) {
          return x.id === o.ind;
        });
        if (i) i.st = 'PO raised';
      }
      audit('PO approved', o.id, inr(poVal(o)) + ' · ' + supp(o.sup).name);
      save();
      toast(o.id + ' approved · store can place the order');
      rerender();
    },
    oPoRej: function oPoRej(d) {
      var o = S.pos.find(function (x) {
        return x.id === d.id;
      });
      sheet('Reject ' + o.id, "<label for=\"rj\">Reason (the store will see this)</label><textarea id=\"rj\" name=\"r\" rows=\"3\"></textarea>", {
        form: 1,
        submit: 'Reject order',
        sub: function sub(f) {
          if (!f.get('r')) return toast('Add a reason', 'bad');
          o.rej = f.get('r');
          audit('PO rejected', o.id, f.get('r'));
          save();
          closeSheet();
          rerender();
        }
      });
    },
    oPay: function oPay(d) {
      var o = S.pos.find(function (x) {
        return x.id === d.id;
      });
      sheet('Payment · ' + o.id, "<div class=\"kv2\"><div>Supplier</div><div>" + esc(supp(o.sup).name) + "</div><div>Invoice</div><div>" + esc(o.inv.no) + " \xB7 " + inr(o.inv.amt) + "</div></div><label for=\"utr\">Bank reference (UTR)</label><input id=\"utr\" name=\"ref\" placeholder=\"e.g. UTR482910\"><label for=\"pd\">Payment date</label><input id=\"pd\" type=\"date\" name=\"d\" value=\"" + T + "\">", {
        form: 1,
        submit: 'Mark paid',
        sub: function sub(f) {
          if (!f.get('ref')) return toast('Enter the bank reference', 'bad');
          o.paid = {
            d: f.get('d'),
            ref: f.get('ref'),
            by: myName()
          };
          audit('Payment recorded', o.id, inr(o.inv.amt) + ' · ' + f.get('ref'));
          save();
          closeSheet();
          toast('Payment recorded');
          rerender();
        }
      });
    },
    oNewSO: function oNewSO() {
      var ps = S.products.filter(function (p) {
          return p.cat === 'Produce';
        }),
        avail = function avail(p) {
          return S.whs.map(function (w) {
            return opt(w.id, w.name + " \xB7 " + num(onHand(p, w.id) - reserved(p, w.id)) + " kg free");
          }).join('');
        },
        p0 = (ps.find(function (p) {
          return onHand(p.id) > 0;
        }) || ps[0]).id;
      sheet('New sales order', "<label for=\"sc\">Customer</label><select id=\"sc\" name=\"cust\">" + S.customers.map(function (c) {
        return opt(c.id, c.name);
      }).join('') + "</select><label for=\"sp\">Product</label><select id=\"sp\" name=\"p\">" + ps.map(function (p) {
        return opt(p.id, p.name, p0);
      }).join('') + "</select><label for=\"sw\">Ship from</label><select id=\"sw\" name=\"w\">" + avail(p0) + "</select><div class=\"row\"><div><label for=\"sq\">Quantity (kg)</label><input id=\"sq\" name=\"qty\" type=\"number\" step=\"any\" inputmode=\"decimal\"></div><div><label for=\"spr\">Price \u20B9/kg</label><input id=\"spr\" name=\"price\" type=\"number\" step=\"any\" value=\"20\" inputmode=\"decimal\"></div></div><label for=\"sch\">Transport and other charges (\u20B9)</label><input id=\"sch\" name=\"chg\" type=\"number\" value=\"0\" inputmode=\"numeric\">", {
        form: 1,
        submit: 'Create order',
        inp: function inp(el) {
          if (el.id === 'sp') $('#sw').innerHTML = avail(el.value);
        },
        sub: function sub(f) {
          var q = +f.get('qty');
          if (!(q > 0)) return toast('Enter a quantity', 'bad');
          var o = {
            id: 'SO-' + (201 + S.sos.length),
            cust: f.get('cust'),
            d: T,
            p: f.get('p'),
            w: f.get('w'),
            qty: q,
            price: +f.get('price'),
            chg: +f.get('chg') || 0,
            stage: 'Order',
            h: [{
              st: 'Order',
              at: nowS(),
              by: myName()
            }],
            ret: 0,
            by: myName()
          };
          S.sos.push(o);
          audit('Sales order', o.id, cust(o.cust).name + " \xB7 " + num(q) + " kg " + prod(o.p).name);
          save();
          closeSheet();
          toast(o.id + ' sent to Store for dispatch');
          U.o_so = 'all';
          rerender();
        }
      });
    },
    oSOCancel: function oSOCancel(d) {
      S.sos = S.sos.filter(function (o) {
        return o.id !== d.id;
      });
      audit('Sales order cancelled', d.id, '');
      save();
      closeSheet();
      rerender();
    },
    oSOInv: function oSOInv(d) {
      var _o$del;
      var o = S.sos.find(function (x) {
        return x.id === d.id;
      });
      sheet('Sales invoice · ' + o.id, "<label for=\"si\">Invoice number from your accounting system</label><input id=\"si\" name=\"inv\" placeholder=\"SI/26-27/0412\"><div class=\"mini mt\">Invoice value " + inr(((_o$del = o.del) != null ? _o$del : o.qty) * o.price + o.chg) + ". Only the reference is stored here.</div>", {
        form: 1,
        submit: 'Save',
        sub: function sub(f) {
          if (!f.get('inv')) return toast('Enter the invoice number', 'bad');
          o.inv = f.get('inv');
          o.stage = 'Invoiced';
          o.h.push({
            st: 'Invoiced',
            at: nowS(),
            by: myName()
          });
          audit('Sales invoice', o.id, o.inv);
          save();
          openSO(o);
          rerender();
        }
      });
    },
    oUser: function oUser(d) {
      var u = usr(d.id);
      if (u.sites === '*') return sheet(u.name, "<div class=\"kv2\"><div>Role</div><div>" + ROLE_N[u.role] + "</div><div>Access</div><div>All sites</div></div><div class=\"mini mt\">This role works across the whole organization.</div>");
      sheet(u.name, "<div class=\"mini\">" + ROLE_N[u.role] + " \xB7 choose the sites this person can see and work on.</div><div class=\"mt\">" + S.sites.map(function (s) {
        return "<label class=\"cbl\"><input type=\"checkbox\" name=\"s\" value=\"" + s.id + "\" " + (u.sites.includes(s.id) ? 'checked' : '') + "> " + esc(s.name) + "</label>";
      }).join('') + "</div>", {
        form: 1,
        submit: 'Save access',
        sub: function sub(f) {
          u.sites = f.getAll('s');
          audit('Access changed', u.name, u.sites.map(sShort).join(', ') || 'No sites');
          save();
          closeSheet();
          toast('Access updated');
          rerender();
        }
      });
    },
    oSplit: function oSplit(d) {
      var u = unit(d.id),
        nm = new Date();
      nm.setMonth(nm.getMonth() + 1, 1);
      var def = isoD(nm);
      sheet('Split ' + u.code, "<div class=\"note info\">" + u.code + " will end the day before the effective date. Its " + S.acts.filter(function (a) {
        return a.unit === u.id;
      }).length + " work logs and " + S.harvests.filter(function (h) {
        return h.unit === u.id;
      }).length + " harvests stay linked to " + u.code + ".</div><label for=\"eff\">Effective date</label><input id=\"eff\" type=\"date\" name=\"eff\" value=\"" + def + "\"><div class=\"row\"><div><label for=\"c1\">New code 1</label><input id=\"c1\" name=\"c1\" value=\"" + u.code + "1\"></div><div><label for=\"a1\">Area 1 (ac)</label><input id=\"a1\" name=\"a1\" type=\"number\" step=\"0.1\" value=\"" + (u.area / 2).toFixed(1) + "\" inputmode=\"decimal\"></div></div><div class=\"row\"><div><label for=\"c2\">New code 2</label><input id=\"c2\" name=\"c2\" value=\"" + u.code + "2\"></div><div><label for=\"a2\">Area 2 (ac)</label><input id=\"a2\" disabled value=\"" + (u.area / 2).toFixed(1) + "\"></div></div>", {
        form: 1,
        submit: 'Schedule split',
        inp: function inp(el) {
          if (el.name === 'a1') $('#a2').value = (u.area - (+el.value || 0)).toFixed(1);
        },
        sub: function sub(f) {
          var eff = f.get('eff'),
            a1 = +f.get('a1');
          if (!eff || eff <= u.from) return toast('Effective date must be after ' + fd(u.from), 'bad');
          if (!(a1 > 0 && a1 < u.area)) return toast('Area 1 must be between 0 and ' + u.area, 'bad');
          u.to = dAdd(eff, -1);
          S.units.filter(function (c) {
            return c.parent === u.id && !c.to;
          }).forEach(function (c) {
            return c.to = u.to;
          });
          [[f.get('c1'), a1], [f.get('c2'), +(u.area - a1).toFixed(2)]].forEach(function (_ref13) {
            var c = _ref13[0],
              a = _ref13[1];
            return S.units.push({
              id: 'U' + ++S.seq,
              site: u.site,
              code: c,
              lvl: u.lvl,
              parent: u.parent,
              area: a,
              crop: u.crop,
              variety: u.variety,
              planted: u.planted,
              plants: Math.round(u.plants * a / u.area),
              from: eff,
              to: null,
              fa: u.fa,
              splitFrom: u.id
            });
          });
          audit('Block split', sShort(u.site) + " \xB7 " + u.code + " \u2192 " + f.get('c1') + ", " + f.get('c2'), 'Effective ' + fd(eff));
          save();
          closeSheet();
          toast(eff > T ? "Split scheduled for " + fd(eff) + ". Work until then stays on " + u.code + "." : 'Split applied');
          rerender();
        }
      });
    },
    oAddUnit: function oAddUnit(d) {
      var par = d.parent && unit(d.parent),
        s = site(d.site);
      sheet(par ? 'Add sub-block to ' + par.code : 'Add block', "<div class=\"row\"><div><label for=\"uc\">Code</label><input id=\"uc\" name=\"code\" value=\"" + (par ? par.code + '-1' : '') + "\" placeholder=\"e.g. D\"></div><div><label for=\"ua\">Area (ac)</label><input id=\"ua\" name=\"area\" type=\"number\" step=\"0.1\" inputmode=\"decimal\"></div></div><div class=\"row\"><div><label for=\"ucr\">Crop</label><select id=\"ucr\" name=\"crop\">" + ['Oil Palm', 'Tomato', 'Green Chilli', 'Okra', 'Brinjal', 'Cucumber'].map(function (c) {
        return opt(c, c, par ? par.crop : s.crops[0]);
      }).join('') + "</select></div><div><label for=\"uv\">Variety</label><input id=\"uv\" name=\"variety\" value=\"" + esc(par ? par.variety : '') + "\"></div></div><div class=\"row\"><div><label for=\"up\">Plant count</label><input id=\"up\" name=\"plants\" type=\"number\" inputmode=\"numeric\"></div><div><label for=\"uf\">Effective from</label><input id=\"uf\" type=\"date\" name=\"from\" value=\"" + T + "\"></div></div><label for=\"upl\">Planting date</label><input id=\"upl\" type=\"date\" name=\"planted\" value=\"" + T + "\"><label for=\"ufa\">Field associate</label><select id=\"ufa\" name=\"fa\">" + opt('', 'Not assigned') + fasOf(s.id).map(function (u) {
        return opt(u.id, u.name);
      }).join('') + "</select>", {
        form: 1,
        submit: 'Add',
        sub: function sub(f) {
          if (!f.get('code') || !(+f.get('area') > 0)) return toast('Code and area are required', 'bad');
          if (unitsAt(s.id, f.get('from')).some(function (u) {
            return u.code === f.get('code');
          })) return toast('That code is already used on that date', 'bad');
          var u = {
            id: 'U' + ++S.seq,
            site: s.id,
            code: f.get('code'),
            lvl: par ? 'Sub-block' : 'Block',
            parent: par ? par.id : null,
            area: +f.get('area'),
            crop: f.get('crop'),
            variety: f.get('variety') || '—',
            planted: f.get('planted'),
            plants: +f.get('plants') || 0,
            from: f.get('from'),
            to: null,
            fa: f.get('fa') || null
          };
          S.units.push(u);
          if (!s.crops.includes(u.crop)) s.crops.push(u.crop);
          audit('Block added', sShort(s.id) + ' · ' + u.code, u.lvl + " \xB7 " + u.area + " ac " + u.crop);
          save();
          closeSheet();
          rerender();
        }
      });
    },
    oEditUnit: function oEditUnit(d) {
      var u = unit(d.id);
      sheet('Update ' + u.code, "<label for=\"ep\">Plant count</label><input id=\"ep\" name=\"plants\" type=\"number\" value=\"" + u.plants + "\" inputmode=\"numeric\"><label for=\"er\">Reason</label><select id=\"er\" name=\"r\">" + ['Planting', 'Replanting', 'Plant removal or mortality', 'Count correction'].map(function (x) {
        return opt(x, x);
      }).join('') + "</select><label for=\"ev\">Variety</label><input id=\"ev\" name=\"variety\" value=\"" + esc(u.variety) + "\"><label for=\"efa\">Field associate</label><select id=\"efa\" name=\"fa\">" + opt('', 'Not assigned', u.fa) + fasOf(u.site).map(function (x) {
        return opt(x.id, x.name, u.fa);
      }).join('') + "</select>", {
        form: 1,
        submit: 'Update',
        sub: function sub(f) {
          var old = u.plants;
          u.plants = +f.get('plants');
          u.variety = f.get('variety');
          u.fa = f.get('fa') || null;
          audit('Plant count updated', where(u.site, u.id), num(old) + " \u2192 " + num(u.plants) + " (" + f.get('r') + ")");
          save();
          closeSheet();
          rerender();
        }
      });
    },
    oCloseUnit: function oCloseUnit(d) {
      var u = unit(d.id);
      sheet('Deactivate ' + u.code + '?', "<p>" + u.code + " closes today (" + fd(T) + "). It stays in history and reports but cannot take new work.</p>", {
        foot: "<button class=\"btn sec\" data-act=\"closeSheet\">Cancel</button><button class=\"btn bad\" data-act=\"oDoClose\" data-id=\"" + u.id + "\">Deactivate</button>"
      });
    },
    oDoClose: function oDoClose(d) {
      var u = unit(d.id);
      u.to = T;
      S.units.filter(function (c) {
        return c.parent === u.id && !c.to;
      }).forEach(function (c) {
        return c.to = T;
      });
      audit('Block deactivated', where(u.site, u.id), '');
      save();
      closeSheet();
      rerender();
    }
  });
})();
boot('owner');
