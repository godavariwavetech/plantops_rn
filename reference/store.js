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
APPS.store = {
  name: 'Store & Purchase',
  role: 'store',
  home: 'requests',
  sub: function sub() {
    return S.whs.length + " stores \xB7 " + inrS(stockVal()) + " at FIFO";
  },
  nav: [['requests', 'Requests', 'inbox', function () {
    return S.mrs.filter(function (m) {
      return m.st === 'Requested';
    }).length;
  }], ['stock', 'Stock', 'box'], ['purchase', 'Purchase', 'cart', function () {
    return S.indents.filter(function (i) {
      return i.st === 'Open';
    }).length;
  }], ['receipts', 'Receipts', 'basket', function () {
    return S.harvests.filter(function (h) {
      return h.st === 'Pending';
    }).length;
  }], ['dispatch', 'Dispatch', 'truck', function () {
    return S.sos.filter(function (o) {
      return ['Order', 'Allocated', 'Dispatched'].includes(o.stage);
    }).length;
  }]],
  fab: function fab(v) {
    return v === 'purchase' && U.st_pt === 'orders' ? ['+ Purchase request', 'stNewPR'] : null;
  },
  views: {}
};
(function () {
  var V = APPS.store.views;
  var avail = function avail(p, w) {
    var a = onHand(p, w),
      c = onHand(p, 'W0');
    return {
      a: a,
      c: c
    };
  };
  V.requests = function () {
    var pend = S.mrs.filter(function (m) {
        return m.st === 'Requested';
      }),
      done = S.mrs.filter(function (m) {
        return m.st === 'Issued';
      }).slice(0, 30);
    var h = seg('st_rq', [['pending', "Waiting (" + pend.length + ")"], ['issued', 'Issued']]);
    if (U.st_rq === 'pending') {
      h += "<div class=\"note acc\">Field associates request material against a job. Issuing takes stock from the oldest cost layer first (FIFO) and charges it to that block.</div>" + (pend.map(function (m) {
        var j = job(m.job),
          p = prod(m.p),
          _avail = avail(m.p, m.w),
          a = _avail.a,
          c = _avail.c;
        return "<div class=\"card\"><div class=\"mr\"><div class=\"mid\"><div class=\"t\" style=\"font-size:16px\">" + fq(m.qty, p) + " \xB7 " + esc(p.name) + "</div><div class=\"s\">" + m.id + " \xB7 " + esc(m.by) + " \xB7 " + ft(m.at) + "</div><div class=\"s\">" + esc(j.act) + " \xB7 " + esc(where(m.site, j.unit)) + " \xB7 " + j.id + "</div></div>" + badge('Requested') + "</div>\n <div class=\"avail\"><span class=\"" + (a < m.qty ? 'short' : '') + "\">" + esc(whs(m.w).name) + ": " + fq(a, p) + "</span>" + (m.w !== 'W0' ? "<span class=\"" + (c < m.qty ? 'short' : '') + "\">Central: " + fq(c, p) + "</span>" : '') + "</div>" + (a < m.qty ? "<div class=\"note warn mt mb0\">Not enough at " + esc(whs(m.w).name) + ". Issue from Central, issue part, or transfer stock first.</div>" : '') + "\n <div class=\"row mt\"><button class=\"btn bad\" data-act=\"stMrRej\" data-id=\"" + m.id + "\">Can't issue</button>" + (a >= m.qty ? "<button class=\"btn\" data-act=\"stIssue\" data-id=\"" + m.id + "\" data-w=\"" + m.w + "\">Issue from " + esc(whs(m.w).name.replace(' Store', '')) + "</button>" : c >= m.qty ? "<button class=\"btn\" data-act=\"stIssue\" data-id=\"" + m.id + "\" data-w=\"W0\">Issue from Central</button>" : "<button class=\"btn\" data-act=\"stIssue\" data-id=\"" + m.id + "\">Issue part</button>") + "</div></div>";
      }).join('') || "<div class=\"card\">" + emptyState('inbox', 'No requests waiting', 'Field associates send requests from their jobs. They appear here the moment they are sent.') + "</div>");
    } else h += "<div class=\"card\">" + (done.map(function (m) {
      var t = S.txns.find(function (x) {
        return x.id === m.tx;
      });
      return "<div class=\"li\" data-act=\"stTx\" data-id=\"" + m.tx + "\"><div class=\"mid\"><div class=\"t\">" + fq(m.iss, m.p) + " " + esc(prod(m.p).name) + "</div><div class=\"s\">" + m.id + " \xB7 " + esc(where(m.site, job(m.job).unit)) + " \xB7 to " + esc(m.by) + "</div><div class=\"s\">" + esc(whs(m.w).name) + " \xB7 " + ft(m.issuedAt) + (m.ret ? ' · ' + fq(m.ret, m.p) + ' returned' : '') + "</div></div><div class=\"end qty\">" + inr(t ? t.cost : 0) + "</div></div>";
    }).join('') || '<div class="empty">None</div>') + "</div>";
    return h;
  };
  V.stock = function () {
    if (U.st_wh !== 'all' && !whs(U.st_wh)) U.st_wh = 'all';
    var h = chips('st_wh', [['all', 'All stores']].concat(S.whs.map(function (w) {
      return [w.id, w.name];
    }))) + seg('st_tab', [['stock', 'Stock'], ['layers', 'FIFO layers'], ['moves', 'Movements']]);
    if (U.st_tab === 'stock') {
      var cats = [].concat(new Set(S.products.map(function (p) {
          return p.cat;
        }))),
        low = lowStock();
      h += "<div class=\"kpis k3\">" + kpi('Stock value', inrS(stockVal(null, U.st_wh)), 'at FIFO cost') + kpi('Below reorder', low.length, 'all stores', low.length ? 'warn' : '') + kpi('Expiring · 45 days', expiring().length, 'layers', '') + "</div>";
      if (low.length) h += "<div class=\"note warn\" style=\"display:flex;gap:10px;align-items:center;flex-wrap:wrap\"><div class=\"mid\"><b>" + low.length + " items below reorder level</b><div class=\"mini\" style=\"color:inherit\">" + low.slice(0, 4).map(function (p) {
        return esc(p.name);
      }).join(', ') + (low.length > 4 ? '…' : '') + "</div></div><button class=\"btn sm\" data-act=\"stNewPR\" data-low=\"1\">Raise purchase request</button></div>";
      if (U.st_wh === 'all' || U.st_wh === 'W0') h += "<div class=\"note info\">FIFO check: open <b>Urea</b> and issue 120 kg from Central. Its layers are 100 kg at \u20B940 and 100 kg at \u20B945, so the cost is \u20B94,900.</div>";
      h += search('st_q', 'stQ', 'Search items');
      h += chips('st_cat', [['all', 'All']].concat(cats.map(function (c) {
        return [c, c];
      })));
      var q = U.st_q.toLowerCase();
      cats.filter(function (c) {
        return U.st_cat === 'all' || U.st_cat === c;
      }).forEach(function (c) {
        var ps = S.products.filter(function (p) {
          return p.cat === c && (!q || p.name.toLowerCase().includes(q)) && (onHand(p.id, U.st_wh) > 0 || p.reorder && U.st_wh === 'all');
        });
        if (!ps.length) return;
        h += "<div class=\"h\">" + c + "</div><div class=\"card\"><div class=\"tw\"><table class=\"tbl\"><tr><th>Item</th><th class=\"n\">On hand</th><th class=\"n\">Avg cost</th><th class=\"n\">Value</th></tr>" + ps.map(function (p) {
          var q = onHand(p.id, U.st_wh),
            v = stockVal(p.id, U.st_wh),
            lw = p.reorder && onHand(p.id) < p.reorder,
            ex = expiring().some(function (l) {
              return l.p === p.id && (U.st_wh === 'all' || l.w === U.st_wh);
            });
          return "<tr data-act=\"stProd\" data-id=\"" + p.id + "\"><td>" + esc(p.name) + " " + (lw ? badge('Low', 'warn') : '') + (ex ? badge('Expiring', 'bad') : '') + "</td><td class=\"n\">" + fq(q, p) + "</td><td class=\"n\">" + (c === 'Produce' ? '—' : q ? inr(v / q) : '—') + "</td><td class=\"n\">" + (c === 'Produce' ? '—' : inr(v)) + "</td></tr>";
        }).join('') + "</table></div></div>";
      });
    } else if (U.st_tab === 'layers') {
      var ls = S.layers.filter(function (l) {
        return (U.st_wh === 'all' || l.w === U.st_wh) && (U.st_cons || l.rem > 1e-9);
      }).sort(function (a, b) {
        return a.p < b.p ? -1 : a.p > b.p ? 1 : a.w < b.w ? -1 : a.w > b.w ? 1 : a.d < b.d ? -1 : a.d > b.d ? 1 : a.seq - b.seq;
      });
      h += "<label class=\"cbl\" style=\"margin-bottom:10px!important\"><input type=\"checkbox\" " + (U.st_cons ? 'checked' : '') + " data-on=\"stCons\"> Show used-up layers</label><div class=\"card\">";
      var last = '';
      ls.forEach(function (l) {
        var k = l.p + l.w;
        if (k !== last) {
          if (last) h += '</table></div>';
          h += "<div class=\"mini\" style=\"margin:" + (last ? 14 : 0) + "px 0 4px;font-weight:700;color:var(--ink)\">" + esc(prod(l.p).name) + " \xB7 " + esc(whs(l.w).name) + "</div><div class=\"tw\"><table class=\"tbl\"><tr><th>Layer date</th><th>Source</th><th class=\"n\">Left / in</th><th class=\"n\">Rate</th></tr>";
          last = k;
        }
        h += "<tr><td>" + fd(l.d) + (l.exp ? "<div class=\"mini\">expires " + fd(l.exp) + "</div>" : '') + "</td><td class=\"mini\">" + esc(l.ref) + "</td><td class=\"n\">" + fq(l.rem, l.p) + " / " + fq(l.q, l.p) + "</td><td class=\"n\">" + inr(l.c) + "</td></tr>";
      });
      h += (last ? '</table></div>' : '<div class="empty">No layers</div>') + '</div><div class="mini">Each receipt creates a cost layer. Transfers carry the original date and cost to the destination store, so FIFO order is kept.</div>';
    } else {
      var tx = S.txns.filter(function (t) {
        return U.st_wh === 'all' || t.from === U.st_wh || t.to === U.st_wh;
      }).slice(0, 80);
      h += "<div class=\"card\">" + (tx.map(function (t) {
        return "<div class=\"li\" data-act=\"stTx\" data-id=\"" + t.id + "\"><div class=\"mid\"><div class=\"t\">" + badge(t.type) + " " + esc(prod(t.p).name) + "</div><div class=\"s\">" + (t.from ? esc(whs(t.from).name) : '') + (t.from && t.to ? ' → ' : '') + (t.to ? esc(whs(t.to).name) : '') + (t.ref ? ' · ' + esc(t.ref) : '') + "</div><div class=\"s\">" + fd(t.d) + " \xB7 " + esc(t.by) + "</div></div><div class=\"end qty\">" + (t.to && !t.from ? '+' : t.from && !t.to ? '−' : '') + fq(t.qty, t.p) + "<span class=\"mini\">" + (prod(t.p).cat === 'Produce' ? '' : inr(t.cost)) + "</span></div></div>";
      }).join('') || '<div class="empty">No movements</div>') + "</div>";
    }
    return h;
  };
  function prodSheet(pid) {
    var p = prod(pid),
      ws = S.whs.filter(function (w) {
        return onHand(pid, w.id) > 0;
      });
    sheet(p.name, "<div class=\"kv2\"><div>Category</div><div>" + esc(p.cat) + "</div><div>Unit</div><div>" + p.uom + "</div>" + (p.reorder ? "<div>Reorder level</div><div>" + fq(p.reorder, p) + "</div>" : '') + "<div>On hand</div><div><b>" + fq(onHand(pid), p) + "</b>" + (p.cat === 'Produce' ? '' : ' · ' + inr(stockVal(pid))) + "</div>" + (p.sup ? "<div>Usual supplier</div><div>" + esc(supp(p.sup).name) + "</div>" : '') + "</div>\n " + (ws.map(function (w) {
      var ls = S.layers.filter(function (l) {
        return l.p === pid && l.w === w.id && l.rem > 1e-9;
      }).sort(function (a, b) {
        return a.d < b.d ? -1 : a.d > b.d ? 1 : a.seq - b.seq;
      });
      return "<div class=\"h\">" + esc(w.name) + " <span class=\"mini\">" + fq(onHand(pid, w.id), p) + "</span></div><div class=\"tw\"><table class=\"tbl\"><tr><th>Layer \xB7 FIFO order</th><th class=\"n\">Left</th><th class=\"n\">Rate</th></tr>" + ls.map(function (l, i) {
        return "<tr><td>" + (i === 0 ? '▶ ' : '') + fd(l.d) + "<div class=\"mini\">" + esc(l.ref) + "</div></td><td class=\"n\">" + fq(l.rem, p) + "</td><td class=\"n\">" + inr(l.c) + "</td></tr>";
      }).join('') + "</table></div>";
    }).join('') || '<div class="empty">Out of stock everywhere</div>') + "<div class=\"mini mt\">\u25B6 is the layer used next.</div>", {
      foot: fbtns([['Transfer', 'stTransfer', 'sec', pid], ['Adjust', 'stAdjust', 'sec', pid]].concat(p.cat !== 'Produce' ? [['Issue', 'stDirect', '', pid]] : []))
    });
  }
  var whOpts = function whOpts(pid, sel) {
    return S.whs.map(function (w) {
      return opt(w.id, w.name + " \xB7 " + fq(onHand(pid, w.id), pid), sel);
    }).join('');
  };
  V.purchase = function () {
    var h = seg('st_pt', [['orders', 'Orders'], ['indents', "Indents (" + S.indents.filter(function (i) {
      return i.st === 'Open';
    }).length + ")"], ['suppliers', 'Suppliers']]);
    if (U.st_pt === 'suppliers') return h + S.suppliers.map(function (s) {
      var ps = S.pos.filter(function (o) {
          return o.sup === s.id;
        }),
        out = ps.filter(function (o) {
          return o.inv && !o.paid;
        });
      return "<div class=\"card\"><div class=\"t\">" + esc(s.name) + "</div><div class=\"s\">" + esc(s.contact) + " \xB7 " + esc(s.city) + "</div><div class=\"kv2 mt\"><div>Supplies</div><div>" + esc(s.cats) + "</div><div>Terms</div><div>" + esc(s.terms) + "</div><div>Orders</div><div>" + ps.length + " \xB7 " + inr(sum(ps, poVal)) + "</div><div>Unpaid invoices</div><div>" + (out.length ? inr(sum(out, function (o) {
        return o.inv.amt;
      })) : 'None') + "</div></div></div>";
    }).join('');
    if (U.st_pt === 'indents') return h + "<div class=\"note acc\">Indents come from the program manager: inputs the crop protocols need that the site store does not hold.</div>" + S.indents.map(function (i) {
      return "<div class=\"card\"><div class=\"row\" style=\"align-items:center\"><div class=\"mid\"><div class=\"t\">" + i.id + " \xB7 " + esc(sName(i.site)) + "</div><div class=\"s\">" + esc(i.by) + " \xB7 " + fd(i.d) + " \xB7 deliver to " + esc(whs(i.w).name) + "</div></div>" + badge(i.st) + "</div><div class=\"s mt\">" + esc(i.note) + "</div><div class=\"tw mt\"><table class=\"tbl\"><tr><th>Item</th><th class=\"n\">Qty</th><th class=\"n\">In store</th></tr>" + i.lines.map(function (l) {
        return "<tr><td>" + esc(prod(l.p).name) + "</td><td class=\"n\">" + fq(l.qty, l.p) + "</td><td class=\"n\">" + fq(onHand(l.p, i.w), l.p) + "</td></tr>";
      }).join('') + "</table></div>" + (i.st === 'Open' ? "<div class=\"row mt\"><button class=\"btn\" data-act=\"stNewPR\" data-ind=\"" + i.id + "\">Create purchase request</button></div>" : i.po ? "<div class=\"mini mt\">" + i.po + " \xB7 " + poStage(S.pos.find(function (o) {
        return o.id === i.po;
      })) + "</div>" : '') + "</div>";
    }).join('');
    var st = ['Awaiting owner', 'Ordered', 'Part received', 'Received', 'Invoiced', 'Paid', 'Rejected'],
      cnt = function cnt(s) {
        return S.pos.filter(function (o) {
          return poStage(o) === s;
        }).length;
      };
    h += chips('st_ps', [['all', 'All ' + S.pos.length]].concat(st.filter(function (s) {
      return cnt(s);
    }).map(function (s) {
      return [s, s + ' ' + cnt(s)];
    })));
    return h + ("<div class=\"card\">" + S.pos.filter(function (o) {
      return U.st_ps === 'all' || poStage(o) === U.st_ps;
    }).slice().reverse().map(function (o) {
      return "<div class=\"li\" data-act=\"stPO\" data-id=\"" + o.id + "\"><div class=\"mid\"><div class=\"t\">" + o.id + " \xB7 " + esc(supp(o.sup).name) + "</div><div class=\"s\">" + o.lines.map(function (l) {
        return esc(prod(l.p).name);
      }).join(', ') + "</div><div class=\"s\">" + fd(o.d) + " \xB7 to " + esc(whs(o.w).name) + "</div></div><div class=\"end\">" + badge(poStage(o)) + "<span class=\"mini qty\">" + inr(poVal(o)) + "</span></div></div>";
    }).join('') + "</div><div class=\"mini\">Orders above " + inr(PO_LIMIT) + " wait for the owner's approval in Estate HQ. The owner also records supplier payments.</div>");
  };
  function openPO(o) {
    var s = poStage(o),
      rv = sum(o.lines, function (l) {
        return l.recv * l.rate;
      });
    sheet(o.id, "" + stepper(['Approval', 'Ordered', 'Received', 'Invoiced', 'Paid'], s === 'Awaiting owner' || s === 'Rejected' ? 'Approval' : s === 'Part received' ? 'Received' : s, s === 'Rejected') + (o.rej ? "<div class=\"note bad\">Rejected by owner: " + esc(o.rej) + "</div>" : '') + "\n <div class=\"kv2 mt\"><div>Supplier</div><div>" + esc(supp(o.sup).name) + "</div><div>Date</div><div>" + fd(o.d) + "</div><div>Deliver to</div><div>" + esc(whs(o.w).name) + "</div><div>Status</div><div>" + badge(s) + (o.apprBy ? ' · approved by ' + esc(o.apprBy) : '') + "</div>" + (o.ind ? "<div>Indent</div><div>" + o.ind + "</div>" : '') + "</div>\n <div class=\"h\">Lines</div><div class=\"tw\"><table class=\"tbl\"><tr><th>Item</th><th class=\"n\">Ordered</th><th class=\"n\">Received</th><th class=\"n\">Rate</th></tr>" + o.lines.map(function (l) {
      return "<tr><td>" + esc(prod(l.p).name) + "</td><td class=\"n\">" + fq(l.qty, l.p) + "</td><td class=\"n\">" + fq(l.recv, l.p) + "</td><td class=\"n\">" + inr(l.rate) + "</td></tr>";
    }).join('') + "<tr class=\"tot\"><td>Order value</td><td></td><td></td><td class=\"n\">" + inr(poVal(o)) + "</td></tr></table></div>\n " + (o.grns.length ? "<div class=\"h\">Goods receipts</div>" + o.grns.map(function (g) {
      return "<div class=\"s\">" + g.no + " \xB7 " + fd(g.d) + "</div>";
    }).join('') : '') + "\n " + (o.inv ? "<div class=\"h\">Supplier invoice</div><div class=\"kv2\"><div>Number</div><div>" + esc(o.inv.no) + "</div><div>Amount</div><div>" + inr(o.inv.amt) + "</div><div>File</div><div>" + esc(o.inv.file) + "</div><div>Match</div><div>" + (Math.abs(o.inv.amt - rv) < 1 ? badge('Matches goods received', 'ok') : badge('Differs by ' + inr(o.inv.amt - rv), 'warn')) + "</div></div>" : '') + "\n " + (o.paid ? "<div class=\"note ok mt\">Paid " + fd(o.paid.d) + " \xB7 " + esc(o.paid.ref) + "</div>" : '') + (o.ret || []).map(function (r) {
      return "<div class=\"note warn mt\">Returned " + fq(r.q, r.p) + " " + esc(prod(r.p).name) + " on " + fd(r.d) + " \xB7 " + esc(r.reason) + "</div>";
    }).join(''), {
      foot: fbtns([].concat(['Ordered', 'Part received'].includes(s) ? [['Receive goods', 'stGRN', '', o.id]] : [], ['Received', 'Part received'].includes(s) && !o.inv ? [['Add invoice', 'stInv', 'sec', o.id]] : [], o.grns.length && !o.paid ? [['Return', 'stRet', 'bad', o.id]] : []))
    });
  }
  V.receipts = function () {
    var pend = S.harvests.filter(function (h) {
        return h.st === 'Pending';
      }),
      rec = S.txns.filter(function (t) {
        return t.type === 'Production Receipt' || t.type === 'Receipt' || t.type === 'Field Return';
      }).slice(0, 25);
    return "<div class=\"note acc\">Harvest arrives from the field with the associate's count. Weigh it and confirm the accepted quantity to post it into stock. This is a production receipt, not a sale.</div>\n <div class=\"h\">Harvest waiting to be weighed \xB7 " + pend.length + "</div>" + (pend.map(function (h) {
      return "<div class=\"card\"><div class=\"mr\"><div class=\"mid\"><div class=\"t\" style=\"font-size:16px\">" + num(h.qty) + " kg " + esc(h.crop) + " \xB7 grade " + h.grade + "</div><div class=\"s\">" + h.id + " \xB7 " + esc(where(h.site, h.unit)) + " \xB7 " + esc(h.by) + " \xB7 " + fd(h.d) + "</div><div class=\"s\">Field count: " + num(h.acc) + " kg accepted \xB7 " + num(h.rej) + " kg rejected" + (h.crates ? ' · ' + h.crates + ' crates' : '') + "</div></div>" + badge('Pending') + "</div><div class=\"row mt\"><button class=\"btn\" data-act=\"stRecvHv\" data-id=\"" + h.id + "\">Weigh and receive</button></div></div>";
    }).join('') || '<div class="card empty">Nothing waiting</div>') + "\n <div class=\"h\">Recent receipts</div><div class=\"card\">" + rec.map(function (t) {
      return "<div class=\"li\" data-act=\"stTx\" data-id=\"" + t.id + "\"><div class=\"mid\"><div class=\"t\">" + badge(t.type) + " " + esc(prod(t.p).name) + "</div><div class=\"s\">" + esc(whs(t.to).name) + " \xB7 " + esc(t.ref || '') + " \xB7 " + fd(t.d) + "</div></div><div class=\"end qty\">+" + fq(t.qty, t.p) + "</div></div>";
    }).join('') + "</div>";
  };
  V.dispatch = function () {
    var os = S.sos.filter(function (o) {
      return o.stage !== 'Invoiced';
    }).slice().reverse();
    return "<div class=\"note acc\">Sales orders come from the owner. Allocate stock, dispatch with a vehicle number (stock leaves at that point, oldest lots first), then confirm delivery.</div>\n <div class=\"card\">" + (os.map(function (o) {
      return "<div class=\"li\" data-act=\"stSO\" data-id=\"" + o.id + "\"><div class=\"ic\">" + svg('truck') + "</div><div class=\"mid\"><div class=\"t\">" + o.id + " \xB7 " + esc(cust(o.cust).name) + "</div><div class=\"s\">" + num(o.qty) + " kg " + esc(prod(o.p).name) + " from " + esc(whs(o.w).name) + " \xB7 " + num(onHand(o.p, o.w)) + " kg on hand</div><div class=\"s\">" + fd(o.d) + (o.veh ? ' · ' + esc(o.veh) : '') + "</div></div>" + badge(o.stage) + "</div>";
    }).join('') || '<div class="empty">No open orders</div>') + "</div>";
  };
  function openSO(o) {
    var free = onHand(o.p, o.w) - reserved(o.p, o.w, o.id);
    sheet(o.id, stepper(SOST, o.stage) + "<div class=\"kv2 mt\"><div>Customer</div><div>" + esc(cust(o.cust).name) + "</div><div>Product</div><div>" + num(o.qty) + " kg " + esc(prod(o.p).name) + "</div><div>From</div><div>" + esc(whs(o.w).name) + " \xB7 " + num(free) + " kg free</div>" + (o.dc ? "<div>Dispatch</div><div>" + o.dc + " \xB7 " + esc(o.veh) + "</div>" : '') + (o.del != null ? "<div>Delivered</div><div>" + num(o.del) + " kg</div>" : '') + "</div>" + (o.stage === 'Order' && free < o.qty ? "<div class=\"note bad mt\">Only " + num(free) + " kg free in " + esc(whs(o.w).name) + ".</div>" : ''), {
      foot: fbtns([].concat(o.stage === 'Order' ? [['Allocate stock', 'stAlloc', '', o.id]] : [], o.stage === 'Allocated' ? [['Dispatch', 'stDispatch', '', o.id]] : [], o.stage === 'Dispatched' ? [['Confirm delivery', 'stDeliver', '', o.id]] : [], o.stage === 'Delivered' && (o.ret || 0) < o.qty ? [['Sales return', 'stSRet', 'sec', o.id]] : []))
    });
  }
  function issueSheet(m, pid, wPre) {
    var direct = !m;
    var p = prod(m ? m.p : pid),
      w0 = wPre || (m ? onHand(m.p, m.w) >= m.qty ? m.w : 'W0' : (S.whs.find(function (w) {
        return onHand(pid, w.id) > 0;
      }) || S.whs[0]).id);
    sheet(direct ? 'Issue · ' + p.name : 'Issue ' + m.id, (m ? "<div class=\"mini\">" + esc(m.by) + " \xB7 " + esc(job(m.job).act) + " \xB7 " + esc(where(m.site, job(m.job).unit)) + "</div>" : '<div class="mini">Direct issue without a field request, e.g. for a store-side job.</div>') + "<label for=\"iw\">From store</label><select id=\"iw\" name=\"w\">" + whOpts(p.id, w0) + "</select><label for=\"iq\">Quantity (" + p.uom + ")</label><input id=\"iq\" name=\"q\" type=\"number\" step=\"any\" value=\"" + (m ? m.qty : '') + "\" inputmode=\"decimal\">" + (direct ? "<label for=\"isite\">Charge to site</label><select id=\"isite\" name=\"site\">" + S.sites.filter(function (s) {
      return S.whs.some(function (w) {
        return w.site === s.id;
      });
    }).map(function (s) {
      return opt(s.id, s.name);
    }).join('') + "</select><label for=\"inote\">Purpose</label><input id=\"inote\" name=\"note\" placeholder=\"e.g. Nursery drench\">" : '') + "<div id=\"ip\" class=\"mt\">" + fifoTable(p.id, w0, m ? m.qty : 0) + "</div>", {
      form: 1,
      submit: 'Issue',
      inp: function inp() {
        var e = $('#sf').elements;
        $('#ip').innerHTML = fifoTable(p.id, e.w.value, +e.q.value);
      },
      sub: function sub(f) {
        var q = +f.get('q');
        if (!(q > 0)) return toast('Enter a quantity', 'bad');
        if (m && q > m.qty) return toast('Cannot issue more than requested', 'bad');
        try {
          var t;
          if (m) {
            t = issueMR(m, f.get('w'), q);
            audit('Material issued', m.id, fq(q, m.p) + " " + p.name + " from " + whs(m.w).name + " \xB7 " + inr(t.cost));
          } else {
            t = issue(p.id, f.get('w'), q, T, 'Direct', f.get('note') || 'Direct issue');
            t.site = f.get('site');
            audit('Stock issued', t.id, fq(q, p) + " " + p.name + " \xB7 " + inr(t.cost));
          }
          save();
          closeSheet();
          toast("Issued \xB7 FIFO cost " + inr(t.cost));
          rerender();
        } catch (e) {
          toast(e.message, 'bad');
        }
      }
    });
  }
  Object.assign(ON, {
    stCons: function stCons(el, t) {
      if (t === 'change') {
        U.st_cons = el.checked;
        rerender();
      }
    },
    stQ: function stQ(el) {
      U.st_q = el.value;
      var y = scrollY;
      var v = el.selectionStart;
      render();
      scrollTo(0, y);
      var n = $('.srch input');
      if (n) {
        n.focus();
        n.setSelectionRange(v, v);
      }
    }
  });
  Object.assign(ACT, {
    stIssue: function stIssue(d) {
      return issueSheet(mrOf(d.id), null, d.w);
    },
    stDirect: function stDirect(d) {
      return issueSheet(null, d.id);
    },
    stProd: function stProd(d) {
      return prodSheet(d.id);
    },
    stPO: function stPO(d) {
      return openPO(S.pos.find(function (o) {
        return o.id === d.id;
      }));
    },
    stSO: function stSO(d) {
      return openSO(S.sos.find(function (o) {
        return o.id === d.id;
      }));
    },
    stMrRej: function stMrRej(d) {
      var m = mrOf(d.id);
      sheet('Cannot issue ' + m.id, "<label for=\"mrr\">Reason (the associate sees this)</label><input id=\"mrr\" name=\"r\" placeholder=\"e.g. Out of stock, expected Friday\">", {
        form: 1,
        submit: 'Send back',
        sub: function sub(f) {
          if (!f.get('r')) return toast('Give a reason', 'bad');
          m.st = 'Rejected';
          m.note = f.get('r');
          audit('Material request declined', m.id, m.note);
          save();
          closeSheet();
          rerender();
        }
      });
    },
    stTx: function stTx(d) {
      var t = S.txns.find(function (x) {
        return x.id === d.id;
      });
      if (!t) return;
      var p = prod(t.p);
      sheet(t.id + ' · ' + t.type, "<div class=\"kv2\"><div>Item</div><div>" + esc(p.name) + "</div><div>Quantity</div><div>" + fq(t.qty, p) + "</div><div>Date</div><div>" + fd(t.d) + "</div>" + (t.from ? "<div>From</div><div>" + esc(whs(t.from).name) + "</div>" : '') + (t.to ? "<div>To</div><div>" + esc(whs(t.to).name) + "</div>" : '') + "<div>Value</div><div>" + (p.cat === 'Produce' ? 'Not costed yet' : inr(t.cost)) + "</div><div>By</div><div>" + esc(t.by) + "</div>" + (t.ref ? "<div>Reference</div><div>" + esc(t.ref) + "</div>" : '') + (t.note ? "<div>Note</div><div>" + esc(t.note) + "</div>" : '') + "</div>" + (t.alloc ? "<div class=\"h\">Cost layers used</div><div class=\"tw\"><table class=\"tbl\"><tr><th>Layer</th><th class=\"n\">Qty</th><th class=\"n\">Rate</th><th class=\"n\">Cost</th></tr>" + t.alloc.map(function (a) {
        return "<tr><td>" + fd(a.ld) + "</td><td class=\"n\">" + fq(a.q, p) + "</td><td class=\"n\">" + inr(a.c) + "</td><td class=\"n\">" + inr(a.q * a.c) + "</td></tr>";
      }).join('') + "</table></div>" : ''));
    },
    stTransfer: function stTransfer(d) {
      var p = prod(d.id),
        from = (S.whs.find(function (w) {
          return onHand(d.id, w.id) > 0;
        }) || S.whs[0]).id;
      sheet('Transfer · ' + p.name, "<label for=\"tf\">From</label><select id=\"tf\" name=\"from\">" + whOpts(d.id, from) + "</select><label for=\"tt\">To</label><select id=\"tt\" name=\"to\">" + S.whs.map(function (w) {
        return opt(w.id, w.name, S.whs.find(function (x) {
          return x.id !== from;
        }).id);
      }).join('') + "</select><label for=\"tq\">Quantity (" + p.uom + ")</label><input id=\"tq\" name=\"q\" type=\"number\" step=\"any\" inputmode=\"decimal\"><div id=\"tp\" class=\"mt\"></div><div class=\"mini mt\">Cost and original layer dates move with the stock.</div>", {
        form: 1,
        submit: 'Transfer',
        inp: function inp() {
          var e = $('#sf').elements;
          $('#tp').innerHTML = fifoTable(d.id, e.from.value, +e.q.value, 'transfer');
        },
        sub: function sub(f) {
          var q = +f.get('q');
          if (f.get('from') === f.get('to')) return toast('Choose a different destination', 'bad');
          if (!(q > 0)) return toast('Enter a quantity', 'bad');
          try {
            var t = transfer(d.id, f.get('from'), f.get('to'), q, T, 'TRF-' + ++S.seq);
            audit('Stock transferred', t.id, fq(q, p) + " " + p.name + " " + whs(t.from).name + " \u2192 " + whs(t.to).name + " \xB7 " + inr(t.cost));
            save();
            closeSheet();
            toast('Transferred at cost ' + inr(t.cost));
            rerender();
          } catch (e) {
            toast(e.message, 'bad');
          }
        }
      });
    },
    stAdjust: function stAdjust(d) {
      var p = prod(d.id);
      sheet('Adjust · ' + p.name, "<label for=\"aw\">Store</label><select id=\"aw\" name=\"w\">" + whOpts(d.id) + "</select><div class=\"row\"><div><label for=\"adir\">Direction</label><select id=\"adir\" name=\"dir\">" + opt('-', 'Decrease') + opt('+', 'Increase') + "</select></div><div><label for=\"aq\">Qty (" + p.uom + ")</label><input id=\"aq\" name=\"q\" type=\"number\" step=\"any\" inputmode=\"decimal\"></div></div><label for=\"ar\">Reason</label><select id=\"ar\" name=\"r\"><option value=\"\">Choose\u2026</option>" + ['Physical count difference', 'Damaged or spilled', 'Expired and disposed', 'Entry correction'].map(function (x) {
        return opt(x, x);
      }).join('') + "</select><div class=\"note warn mt mb0\">Policy still to agree: decreases use FIFO layers; increases are valued at the latest layer cost.</div>", {
        form: 1,
        submit: 'Post adjustment',
        sub: function sub(f) {
          var q = +f.get('q'),
            w = f.get('w');
          if (!(q > 0) || !f.get('r')) return toast('Quantity and reason are required', 'bad');
          try {
            var t;
            if (f.get('dir') === '-') t = issue(d.id, w, q, T, 'ADJ', f.get('r'), 'Adjustment');else {
              var last = S.layers.filter(function (l) {
                return l.p === d.id;
              }).sort(function (a, b) {
                return a.rd < b.rd ? 1 : -1;
              })[0];
              t = receipt(d.id, w, q, last ? last.c : p.std, T, 'ADJ+', 'Adjustment', {
                note: f.get('r')
              });
            }
            audit('Stock adjustment', t.id, "" + f.get('dir') + fq(q, p) + " " + p.name + " \xB7 " + whs(w).name + " \xB7 " + f.get('r'));
            save();
            closeSheet();
            toast('Adjustment posted');
            rerender();
          } catch (e) {
            toast(e.message, 'bad');
          }
        }
      });
    },
    stNewPR: function stNewPR(d) {
      var ind = d.ind && S.indents.find(function (i) {
          return i.id === d.ind;
        }),
        ins = S.products.filter(function (p) {
          return p.cat !== 'Produce';
        }),
        L = ind ? ind.lines : d.low ? lowStock().slice(0, 6).map(function (p) {
          return {
            p: p.id,
            qty: Math.ceil(p.reorder * 2 - onHand(p.id))
          };
        }) : [{
          p: ins[0].id,
          qty: ''
        }];
      var rows = [].concat(L, [{
        p: '',
        qty: ''
      }, {
        p: '',
        qty: ''
      }]).slice(0, Math.max(3, L.length + 1));
      sheet(ind ? 'Purchase request · ' + ind.id : 'Purchase request', "<label for=\"psup\">Supplier</label><select id=\"psup\" name=\"sup\">" + S.suppliers.map(function (s) {
        return opt(s.id, s.name, ind ? prod(ind.lines[0].p).sup : 'SP2');
      }).join('') + "</select><label for=\"pw\">Deliver to</label><select id=\"pw\" name=\"w\">" + S.whs.map(function (w) {
        return opt(w.id, w.name, ind ? ind.w : 'W0');
      }).join('') + "</select>\n  " + rows.map(function (l, i) {
        return "<div class=\"row\"><div style=\"flex:2\"><label for=\"pp" + i + "\">" + (i ? 'Item ' + (i + 1) : 'Item') + "</label><select id=\"pp" + i + "\" name=\"p" + i + "\">" + (i ? '<option value="">—</option>' : '') + ins.map(function (p) {
          return opt(p.id, p.name, l.p);
        }).join('') + "</select></div><div><label for=\"pq" + i + "\">Qty</label><input id=\"pq" + i + "\" name=\"q" + i + "\" type=\"number\" step=\"any\" value=\"" + l.qty + "\" inputmode=\"decimal\"></div><div><label for=\"pr" + i + "\">Rate \u20B9</label><input id=\"pr" + i + "\" name=\"r" + i + "\" type=\"number\" step=\"any\" value=\"" + (l.p ? prod(l.p).std : '') + "\" inputmode=\"decimal\"></div></div>";
      }).join('') + "<div id=\"pv\" class=\"note info mt mb0\"></div>", {
        form: 1,
        submit: 'Submit',
        mount: function mount() {
          return pv();
        },
        inp: function inp(el) {
          var m = /^p(\d)$/.exec(el.name);
          if (m && el.value) {
            var r = $('#sf').elements['r' + m[1]];
            r.value = prod(el.value).std;
          }
          pv();
        },
        sub: function sub(f) {
          var lines = rows.map(function (_, i) {
            return [f.get('p' + i), +f.get('q' + i), +f.get('r' + i)];
          }).filter(function (x) {
            return x[0] && x[1] > 0;
          });
          if (!lines.length) return toast('Add at least one item with a quantity', 'bad');
          var o = {
            id: 'PO-' + pad(S.pos.length + 1, 4),
            sup: f.get('sup'),
            d: T,
            w: f.get('w'),
            lines: lines.map(function (_ref11) {
              var p = _ref11[0],
                q = _ref11[1],
                r = _ref11[2];
              return {
                p: p,
                qty: q,
                rate: r || prod(p).std,
                recv: 0
              };
            }),
            approved: false,
            grns: [],
            inv: null,
            paid: null,
            ret: [],
            by: myName(),
            ind: ind ? ind.id : null
          };
          o.approved = poVal(o) <= PO_LIMIT;
          S.pos.push(o);
          if (ind) {
            ind.st = 'PO raised';
            ind.po = o.id;
          }
          audit(o.approved ? 'Purchase order placed' : 'Purchase request sent for approval', o.id, supp(o.sup).name + " \xB7 " + inr(poVal(o)));
          save();
          closeSheet();
          toast(o.approved ? o.id + ' placed with supplier' : o.id + ' sent to the owner for approval');
          U.st_pt = 'orders';
          U.st_ps = 'all';
          rerender();
        }
      });
      function pv() {
        var e = $('#sf').elements;
        var v = rows.reduce(function (s, _, i) {
          return s + (e['p' + i].value ? (+e['q' + i].value || 0) * (+e['r' + i].value || 0) : 0);
        }, 0);
        $('#pv').textContent = "Order value " + inr(v) + " \xB7 " + (v > PO_LIMIT ? 'needs owner approval (above ' + inr(PO_LIMIT) + ')' : 'within your limit, goes straight to the supplier');
      }
    },
    stGRN: function stGRN(d) {
      var o = S.pos.find(function (x) {
        return x.id === d.id;
      });
      sheet('Goods receipt · ' + o.id, "<div class=\"mini\">Into <b>" + esc(whs(o.w).name) + "</b>. Part deliveries are fine.</div>" + o.lines.map(function (l, i) {
        return "<label for=\"g" + i + "\">" + esc(prod(l.p).name) + " \xB7 pending " + fq(l.qty - l.recv, l.p) + "</label><input id=\"g" + i + "\" name=\"q" + i + "\" type=\"number\" step=\"any\" value=\"" + (l.qty - l.recv) + "\" inputmode=\"decimal\">";
      }).join('') + "<label for=\"gref\">Supplier delivery note</label><input id=\"gref\" name=\"ref\" placeholder=\"DN-\u2026\"><label for=\"gd\">Receipt date</label><input id=\"gd\" type=\"date\" name=\"d\" value=\"" + T + "\" max=\"" + T + "\">", {
        form: 1,
        submit: 'Post receipt',
        sub: function sub(f) {
          var qs = o.lines.map(function (l, i) {
            return Math.min(+f.get('q' + i) || 0, l.qty - l.recv);
          });
          if (!qs.some(function (q) {
            return q > 0;
          })) return toast('Nothing to receive', 'bad');
          var no = 'GRN-' + pad(S.pos.reduce(function (a, x) {
              return a + x.grns.length;
            }, 0) + 1, 4),
            dd = f.get('d');
          o.lines.forEach(function (l, i) {
            if (qs[i] > 0) {
              receipt(l.p, o.w, qs[i], l.rate, dd, o.id + ' / ' + no, 'Receipt', {
                exp: expFor(l.p, dd),
                note: f.get('ref')
              });
              l.recv += qs[i];
            }
          });
          o.grns.push({
            no: no,
            d: dd
          });
          audit('Goods received', o.id + ' / ' + no, qs.map(function (q, i) {
            return q ? fq(q, o.lines[i].p) + ' ' + prod(o.lines[i].p).name : '';
          }).filter(Boolean).join(', '));
          save();
          toast(no + ' posted · new cost layers created');
          openPO(o);
          rerender();
        }
      });
    },
    stInv: function stInv(d) {
      var o = S.pos.find(function (x) {
          return x.id === d.id;
        }),
        rv = sum(o.lines, function (l) {
          return l.recv * l.rate;
        });
      sheet('Supplier invoice · ' + o.id, "<label for=\"ivn\">Invoice number</label><input id=\"ivn\" name=\"no\" placeholder=\"e.g. NAI/2026/1182\"><label for=\"iva\">Amount (\u20B9)</label><input id=\"iva\" name=\"amt\" type=\"number\" step=\"any\" value=\"" + rv + "\" inputmode=\"decimal\"><div class=\"mini mt\">Value of goods received: " + inr(rv) + "</div><label for=\"ivd\">Invoice date</label><input id=\"ivd\" type=\"date\" name=\"d\" value=\"" + T + "\"><label for=\"ivf\">Attach invoice</label><input id=\"ivf\" type=\"file\" name=\"file\" accept=\"image/*,application/pdf\">", {
        form: 1,
        submit: 'Save invoice',
        sub: function sub(f) {
          if (!f.get('no')) return toast('Invoice number is required', 'bad');
          var fl = f.get('file');
          o.inv = {
            no: f.get('no'),
            amt: +f.get('amt'),
            d: f.get('d'),
            file: fl && fl.name ? fl.name : 'No file attached'
          };
          audit('Supplier invoice', o.id, o.inv.no + " \xB7 " + inr(o.inv.amt));
          save();
          toast('Invoice saved · owner can now pay it');
          openPO(o);
          rerender();
        }
      });
    },
    stRet: function stRet(d) {
      var o = S.pos.find(function (x) {
          return x.id === d.id;
        }),
        ls = o.lines.filter(function (l) {
          return l.recv > 0;
        });
      sheet('Return to supplier · ' + o.id, "<label for=\"rti\">Item</label><select id=\"rti\" name=\"i\">" + ls.map(function (l) {
        return opt(o.lines.indexOf(l), prod(l.p).name + ' · received ' + fq(l.recv, l.p));
      }).join('') + "</select><label for=\"rtq\">Quantity</label><input id=\"rtq\" name=\"q\" type=\"number\" step=\"any\" inputmode=\"decimal\"><label for=\"rtr\">Reason</label><input id=\"rtr\" name=\"r\" value=\"Damaged on arrival\">", {
        form: 1,
        submit: 'Post return',
        sub: function sub(f) {
          var l = o.lines[+f.get('i')],
            q = +f.get('q');
          if (!(q > 0) || q > l.recv) return toast('Check the quantity', 'bad');
          try {
            issue(l.p, o.w, q, T, o.id, f.get('r'), 'Purchase Return');
            l.recv -= q;
            o.ret.push({
              p: l.p,
              q: q,
              d: T,
              reason: f.get('r')
            });
            audit('Purchase return', o.id, fq(q, l.p) + ' ' + prod(l.p).name);
            save();
            openPO(o);
            rerender();
          } catch (e) {
            toast(e.message, 'bad');
          }
        }
      });
    },
    stRecvHv: function stRecvHv(d) {
      var h = S.harvests.find(function (x) {
        return x.id === d.id;
      });
      sheet('Receive ' + h.id, "<div class=\"kv2\"><div>Crop</div><div>" + esc(h.crop) + " \xB7 grade " + h.grade + "</div><div>From</div><div>" + esc(where(h.site, h.unit)) + " \xB7 " + esc(h.by) + "</div><div>Field count</div><div>" + num(h.qty) + " kg harvested \xB7 " + num(h.acc) + " kg accepted</div></div><label for=\"rw\">Weighed and accepted (kg)</label><input id=\"rw\" name=\"a\" type=\"number\" step=\"any\" value=\"" + h.acc + "\" inputmode=\"decimal\"><div id=\"rwd\" class=\"mini mt\"></div><label for=\"rwh\">Store</label><select id=\"rwh\" name=\"w\">" + S.whs.map(function (w) {
        return opt(w.id, w.name, h.w);
      }).join('') + "</select>", {
        form: 1,
        submit: 'Post production receipt',
        inp: function inp(el) {
          if (el.id === 'rw') {
            var a = +el.value,
              df = a - h.acc;
            $('#rwd').innerHTML = df ? "<span class=\"" + (Math.abs(df) / h.qty > .05 ? 'warn-ink' : '') + "\">" + (df > 0 ? '+' : '') + num(df) + " kg against the field count (" + num(h.acc) + " kg)</span>" : 'Matches the field count';
          }
        },
        sub: function sub(f) {
          var a = +f.get('a');
          if (!(a >= 0) || a > h.qty) return toast('Accepted must be between 0 and ' + num(h.qty) + ' kg', 'bad');
          h.w = f.get('w');
          receiveHarvest(h, a);
          audit('Harvest received', h.id, num(a) + " kg " + h.crop + " \u2192 " + whs(h.w).name);
          save();
          closeSheet();
          toast(num(a) + " kg " + h.crop + " added to " + whs(h.w).name);
          rerender();
        }
      });
    },
    stAlloc: function stAlloc(d) {
      var o = S.sos.find(function (x) {
          return x.id === d.id;
        }),
        free = onHand(o.p, o.w) - reserved(o.p, o.w, o.id);
      if (free < o.qty) return toast("Only " + num(free) + " kg free in " + whs(o.w).name, 'bad');
      o.stage = 'Allocated';
      o.h.push({
        st: 'Allocated',
        at: nowS(),
        by: myName()
      });
      audit('Stock allocated', o.id, num(o.qty) + ' kg reserved');
      save();
      openSO(o);
      rerender();
    },
    stDispatch: function stDispatch(d) {
      var o = S.sos.find(function (x) {
        return x.id === d.id;
      });
      sheet('Dispatch ' + o.id, "<label for=\"dv\">Vehicle number</label><input id=\"dv\" name=\"veh\" placeholder=\"TS 08 UB 1234\"><label for=\"dd\">Driver</label><input id=\"dd\" name=\"drv\"><label for=\"ddt\">Dispatch date</label><input id=\"ddt\" type=\"date\" name=\"d\" value=\"" + T + "\"><div class=\"mini mt\">" + num(o.qty) + " kg leaves " + esc(whs(o.w).name) + " now, oldest lots first.</div>", {
        form: 1,
        submit: 'Dispatch',
        sub: function sub(f) {
          if (!f.get('veh')) return toast('Vehicle number is required', 'bad');
          try {
            var tx = issue(o.p, o.w, o.qty, f.get('d'), o.id, 'Dispatch to ' + cust(o.cust).name, 'Dispatch');
            o.tx = tx.id;
            o.dc = 'DC-' + (301 + S.sos.indexOf(o));
            o.veh = f.get('veh');
            o.stage = 'Dispatched';
            o.h.push({
              st: 'Dispatched',
              at: nowS(),
              by: myName()
            });
            audit('Dispatched', o.id, o.dc + ' · ' + o.veh);
            save();
            openSO(o);
            rerender();
          } catch (e) {
            toast(e.message, 'bad');
          }
        }
      });
    },
    stDeliver: function stDeliver(d) {
      var o = S.sos.find(function (x) {
        return x.id === d.id;
      });
      sheet('Confirm delivery · ' + o.id, "<label for=\"dq\">Quantity the customer accepted (kg)</label><input id=\"dq\" name=\"q\" type=\"number\" step=\"any\" value=\"" + o.qty + "\" inputmode=\"decimal\"><label for=\"drm\">Customer receipt or remarks</label><input id=\"drm\" name=\"rem\">", {
        form: 1,
        submit: 'Confirm',
        sub: function sub(f) {
          var q = +f.get('q');
          if (!(q >= 0) || q > o.qty) return toast('Check the quantity', 'bad');
          o.del = q;
          o.stage = 'Delivered';
          o.h.push({
            st: 'Delivered',
            at: nowS(),
            by: myName()
          });
          audit('Delivery confirmed', o.id, num(q) + ' kg');
          save();
          openSO(o);
          rerender();
        }
      });
    },
    stSRet: function stSRet(d) {
      var o = S.sos.find(function (x) {
        return x.id === d.id;
      });
      sheet('Sales return · ' + o.id, "<label for=\"srq\">Returned quantity (kg)</label><input id=\"srq\" name=\"q\" type=\"number\" step=\"any\" inputmode=\"decimal\"><label for=\"srw\">Return to</label><select id=\"srw\" name=\"w\">" + S.whs.map(function (w) {
        return opt(w.id, w.name, o.w);
      }).join('') + "</select><label for=\"srr\">Reason</label><input id=\"srr\" name=\"r\" value=\"Quality rejection at customer\">", {
        form: 1,
        submit: 'Receive return',
        sub: function sub(f) {
          var q = +f.get('q');
          if (!(q > 0) || q > o.qty - (o.ret || 0)) return toast('Check the quantity', 'bad');
          receipt(o.p, f.get('w'), q, 0, T, o.id, 'Sales Return', {
            note: f.get('r')
          });
          o.ret = (o.ret || 0) + q;
          audit('Sales return', o.id, num(q) + ' kg · ' + f.get('r'));
          save();
          openSO(o);
          rerender();
        }
      });
    }
  });
})();
boot('store');
