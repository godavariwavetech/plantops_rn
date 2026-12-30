// Estate HQ (Owner · Super Admin), ported from reference/owner.js.
import React, {useState} from 'react';
import {Pressable, View} from 'react-native';
import {
  S, T as TODAY, U, PO_LIMIT, ROLE_N, SOST,
  allocCost, audit, compliance, cust, dAdd, dDiff, dayCost, expiring, fasOf, fd, fdw, first, fq, ft, group,
  harvestKg, inputCost, inr, inrS, isoD, labourCost, leafAt, lowStock, me, myName, nowS, num, onHand, opState,
  pct, poStage, poVal, prod, progOf, reserved, sName, sShort, site, stockVal, sum, supervisorOf, supp, tpl,
  unit, unitsAt, usr, where, whs,
} from '../core/engine';
import {commit, refresh, useDB} from '../store';
import {printTable, shareCsv} from '../native';
import {
  Badge, Bars, Button, Card, Check, Chips, Empty, Heading, Input, KPIs, ListItem, Note, Row, Screen, Search,
  Segmented, Select, SheetButtons, Stepper, T, Table, Trend, closeSheet, openSheet, toast, useColors,
} from '../ui';

const APP_NAMES = {owner: 'Estate HQ', program: 'Crop Program', supervisor: 'Field Control', field: 'Field Mate', store: 'Store & Purchase'};
const CROPS = ['Oil Palm', 'Tomato', 'Green Chilli', 'Okra', 'Brinjal', 'Cucumber'];
const SENT = ['Dispatched', 'Delivered', 'Invoiced'];

/* ---------- helpers ---------- */
const allSites = () => new Set(S.sites.map(s => s.id));
const greet = () => {
  const h = new Date().getHours();
  return h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
};
const teamSites = () => S.sites.filter(s => supervisorOf(s.id) || S.programs.some(p => p.site === s.id && p.status === 'Active'));
const posAt = stage => S.pos.filter(o => poStage(o) === stage);
const soValue = o => o.qty * o.price + o.chg;
const isDate = v => /^\d{4}-\d{2}-\d{2}$/.test(v) && isoD(new Date(v + 'T00:00:00')) === v;
const badDate = () => toast('Enter the date as YYYY-MM-DD', 'bad');
const round2 = v => Math.round((v || 0) * 100) / 100;
const compTone = p => (p >= 85 ? 'ok' : p >= 60 ? 'warn' : 'bad');

/* ---------- shared pieces ---------- */
/** CSV and PDF export for one report table. */
function ExportButtons({file, title, head, rows}) {
  const run = fn => () => (rows.length ? fn() : toast('Nothing to export', 'bad'));
  return (
    <Row style={{marginTop: 10}}>
      <Button title="Export CSV" size="sm" variant="soft" style={{flex: 1}} onPress={run(() => shareCsv(`${file}-${TODAY}.csv`, [head, ...rows]))} />
      <Button title="Export PDF" size="sm" variant="soft" style={{flex: 1}} onPress={run(() => printTable(`${title} · ${fd(TODAY)}`, head, rows))} />
    </Row>
  );
}

/** A bar chart with its data table export. */
function ChartCard({title, data, fmt = num, label, value, file, scope}) {
  const shown = data.filter(r => r.v > 0);
  return (
    <Card>
      <T size={13} weight="bold" style={{marginBottom: 10}}>{title}</T>
      <Bars rows={shown} fmt={fmt} />
      {shown.length ? (
        <ExportButtons file={file} title={`${title} (${scope})`} head={[label, value]} rows={shown.map(r => [r.l, round2(r.v)])} />
      ) : null}
    </Card>
  );
}

function Pairs({rows}) {
  return rows.filter(Boolean).map(([k, v]) => (
    <Row key={k} gap={12} style={{alignItems: 'flex-start', paddingVertical: 4}}>
      <T size={13} mute style={{width: 108}}>{k}</T>
      <View style={{flex: 1}}>{typeof v === 'string' || typeof v === 'number' ? <T size={14}>{v}</T> : v}</View>
    </Row>
  ));
}

const auditSub = a => [a.detail, `${a.user} · ${APP_NAMES[a.app] || a.app || ''} · ${ft(a.t)}`].filter(Boolean).join('\n');
const AuditList = ({entries}) => (
  <Card>
    {entries.length
      ? entries.map((a, i) => <ListItem key={i} title={`${a.action} · ${a.ref}`} sub={auditSub(a)} last={i === entries.length - 1} />)
      : <Empty>No entries</Empty>}
  </Card>
);

/* ---------- approvals and payments ---------- */
function approvePO(id) {
  const o = S.pos.find(x => x.id === id);
  o.approved = true;
  o.apprBy = myName();
  if (o.ind) {
    const i = S.indents.find(x => x.id === o.ind);
    if (i) i.st = 'PO raised';
  }
  audit('PO approved', o.id, inr(poVal(o)) + ' · ' + supp(o.sup).name);
  commit();
  toast(o.id + ' approved · store can place the order');
}

function rejectPO(id) {
  const o = S.pos.find(x => x.id === id);
  openSheet('Reject ' + o.id, function RejectBody() {
    const [reason, setReason] = useState('');
    const submit = () => {
      if (!reason) return toast('Add a reason', 'bad');
      o.rej = reason;
      audit('PO rejected', o.id, reason);
      commit();
      closeSheet();
    };
    return (
      <View>
        <Input label="Reason (the store will see this)" value={reason} onChangeText={setReason} multiline />
        <SheetButtons submit="Reject order" variant="bad" onSubmit={submit} />
      </View>
    );
  });
}

function payPO(id) {
  const o = S.pos.find(x => x.id === id);
  openSheet('Payment · ' + o.id, function PayBody() {
    const [ref, setRef] = useState('');
    const [d, setD] = useState(TODAY);
    const submit = () => {
      if (!ref) return toast('Enter the bank reference', 'bad');
      if (!isDate(d)) return badDate();
      o.paid = {d, ref, by: myName()};
      audit('Payment recorded', o.id, inr(o.inv.amt) + ' · ' + ref);
      commit();
      closeSheet();
      toast('Payment recorded');
    };
    return (
      <View>
        <Pairs rows={[['Supplier', supp(o.sup).name], ['Invoice', `${o.inv.no} · ${inr(o.inv.amt)}`]]} />
        <Input label="Bank reference (UTR)" value={ref} onChangeText={setRef} placeholder="e.g. UTR482910" autoCapitalize="characters" />
        <Input label="Payment date" value={d} onChangeText={setD} placeholder="YYYY-MM-DD" />
        <SheetButtons submit="Mark paid" onSubmit={submit} />
      </View>
    );
  });
}

/* ---------- sales ---------- */
function openSO(id) {
  openSheet(id, function SOBody() {
    useDB();
    const c = useColors();
    const o = S.sos.find(x => x.id === id);
    if (!o) return null;
    const free = onHand(o.p, o.w) - reserved(o.p, o.w, o.id);
    return (
      <View>
        <Stepper steps={SOST} current={o.stage} />
        <Pairs rows={[
          ['Customer', cust(o.cust).name],
          ['Product', prod(o.p).name],
          ['Quantity', `${num(o.qty)} kg @ ${inr(o.price)}/kg`],
          ['Charges', `${inr(o.chg)} transport`],
          ['Order value', <T size={14} weight="bold">{inr(soValue(o))}</T>],
          ['Ship from', `${whs(o.w).name} · ${num(free)} kg free`],
          o.dc ? ['Dispatch', `${o.dc} · ${o.veh}`] : null,
          o.del != null ? ['Delivered', `${num(o.del)} kg`] : null,
          o.inv ? ['Invoice ref', o.inv] : null,
          o.ret ? ['Returned', `${num(o.ret)} kg`] : null,
        ]} />
        <Heading>History</Heading>
        {o.h.slice().reverse().map((x, i) => (
          <Row key={i} style={{paddingVertical: 4, borderBottomWidth: 1, borderColor: c.line}}>
            <Badge label={x.st} />
            <T size={12.5} mute style={{flex: 1}}>{`${x.by} · ${ft(x.at)}`}</T>
          </Row>
        ))}
        {o.stage === 'Order' ? <Button title="Cancel order" variant="bad" style={{marginTop: 16}} onPress={() => cancelSO(o.id)} /> : null}
        {o.stage === 'Delivered' ? <Button title="Record invoice" style={{marginTop: 16}} onPress={() => invoiceSO(o.id)} /> : null}
      </View>
    );
  });
}

function cancelSO(id) {
  S.sos = S.sos.filter(o => o.id !== id);
  audit('Sales order cancelled', id, '');
  closeSheet();
  commit();
}

function invoiceSO(id) {
  const o = S.sos.find(x => x.id === id);
  openSheet('Sales invoice · ' + o.id, function InvoiceBody() {
    const [inv, setInv] = useState('');
    const submit = () => {
      if (!inv) return toast('Enter the invoice number', 'bad');
      o.inv = inv;
      o.stage = 'Invoiced';
      o.h.push({st: 'Invoiced', at: nowS(), by: myName()});
      audit('Sales invoice', o.id, o.inv);
      commit();
      openSO(o.id);
    };
    return (
      <View>
        <Input label="Invoice number from your accounting system" value={inv} onChangeText={setInv} placeholder="SI/26-27/0412" autoCapitalize="characters" />
        <T size={12} mute style={{marginTop: 8}}>{`Invoice value ${inr((o.del ?? o.qty) * o.price + o.chg)}. Only the reference is stored here.`}</T>
        <SheetButtons submit="Save" onSubmit={submit} />
      </View>
    );
  });
}

function newSO(onCreated) {
  const produce = S.products.filter(p => p.cat === 'Produce');
  openSheet('New sales order', function NewSOBody() {
    const [custId, setCust] = useState(S.customers[0].id);
    const [p, setP] = useState(() => (produce.find(x => onHand(x.id) > 0) || produce[0]).id);
    const [w, setW] = useState(S.whs[0].id);
    const [qty, setQty] = useState('');
    const [price, setPrice] = useState('20');
    const [chg, setChg] = useState('0');
    const submit = () => {
      const q = +qty;
      if (!(q > 0)) return toast('Enter a quantity', 'bad');
      const o = {
        id: 'SO-' + (201 + S.sos.length),
        cust: custId,
        d: TODAY,
        p,
        w,
        qty: q,
        price: +price,
        chg: +chg || 0,
        stage: 'Order',
        h: [{st: 'Order', at: nowS(), by: myName()}],
        ret: 0,
        by: myName(),
      };
      S.sos.push(o);
      audit('Sales order', o.id, cust(o.cust).name + ' · ' + num(q) + ' kg ' + prod(o.p).name);
      commit();
      closeSheet();
      toast(o.id + ' sent to Store for dispatch');
      onCreated();
    };
    return (
      <View>
        <Select label="Customer" value={custId} onChange={setCust} options={S.customers.map(x => [x.id, x.name])} />
        <Select label="Product" value={p} onChange={v => { setP(v); setW(S.whs[0].id); }} options={produce.map(x => [x.id, x.name])} />
        <Select label="Ship from" value={w} onChange={setW} options={S.whs.map(x => [x.id, `${x.name} · ${num(onHand(p, x.id) - reserved(p, x.id))} kg free`])} />
        <Row style={{alignItems: 'flex-start'}}>
          <View style={{flex: 1}}><Input label="Quantity (kg)" value={qty} onChangeText={setQty} keyboardType="decimal-pad" /></View>
          <View style={{flex: 1}}><Input label="Price ₹/kg" value={price} onChangeText={setPrice} keyboardType="decimal-pad" /></View>
        </Row>
        <Input label="Transport and other charges (₹)" value={chg} onChangeText={setChg} keyboardType="number-pad" />
        <SheetButtons submit="Create order" onSubmit={submit} />
      </View>
    );
  });
}

/* ---------- people and access ---------- */
function setSupervisor(sid, uid) {
  S.users.filter(u => u.role === 'supervisor' && u.sites.includes(sid)).forEach(u => {
    u.sites = u.sites.filter(x => x !== sid);
  });
  if (uid) usr(uid).sites.push(sid);
  audit('Supervisor assigned', sName(sid), uid ? usr(uid).name : 'Unassigned');
  commit();
  toast(uid ? usr(uid).name + ' now supervises ' + sName(sid) : 'Supervisor removed');
}

function openUser(id) {
  const u = usr(id);
  if (u.sites === '*') {
    openSheet(u.name, function AllAccessBody() {
      return (
        <View>
          <Pairs rows={[['Role', ROLE_N[u.role]], ['Access', 'All sites']]} />
          <T size={12} mute style={{marginTop: 8}}>This role works across the whole organization.</T>
        </View>
      );
    });
    return;
  }
  openSheet(u.name, function AccessBody() {
    const [picked, setPicked] = useState(() => new Set(u.sites));
    const toggle = (sid, on) => {
      const next = new Set(picked);
      if (on) next.add(sid);
      else next.delete(sid);
      setPicked(next);
    };
    const submit = () => {
      u.sites = S.sites.filter(s => picked.has(s.id)).map(s => s.id);
      audit('Access changed', u.name, u.sites.map(sShort).join(', ') || 'No sites');
      commit();
      closeSheet();
      toast('Access updated');
    };
    return (
      <View>
        <T size={12.5} mute style={{marginBottom: 8}}>{`${ROLE_N[u.role]} · choose the sites this person can see and work on.`}</T>
        {S.sites.map(s => <Check key={s.id} label={s.name} value={picked.has(s.id)} onChange={on => toggle(s.id, on)} />)}
        <SheetButtons submit="Save access" onSubmit={submit} />
      </View>
    );
  });
}

/* ---------- blocks ---------- */
function splitUnit(id) {
  const u = unit(id);
  const next = new Date();
  next.setMonth(next.getMonth() + 1, 1);
  const logs = S.acts.filter(a => a.unit === u.id).length;
  const harvests = S.harvests.filter(h => h.unit === u.id).length;
  openSheet('Split ' + u.code, function SplitBody() {
    const [eff, setEff] = useState(isoD(next));
    const [c1, setC1] = useState(u.code + '1');
    const [c2, setC2] = useState(u.code + '2');
    const [area1, setArea1] = useState((u.area / 2).toFixed(1));
    const submit = () => {
      const a1 = +area1;
      if (eff && !isDate(eff)) return badDate();
      if (!eff || eff <= u.from) return toast('Effective date must be after ' + fd(u.from), 'bad');
      if (!(a1 > 0 && a1 < u.area)) return toast('Area 1 must be between 0 and ' + u.area, 'bad');
      u.to = dAdd(eff, -1);
      S.units.filter(c => c.parent === u.id && !c.to).forEach(c => {
        c.to = u.to;
      });
      [[c1, a1], [c2, +(u.area - a1).toFixed(2)]].forEach(([code, a]) => S.units.push({
        id: 'U' + ++S.seq,
        site: u.site,
        code,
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
        splitFrom: u.id,
      }));
      audit('Block split', sShort(u.site) + ' · ' + u.code + ' → ' + c1 + ', ' + c2, 'Effective ' + fd(eff));
      commit();
      closeSheet();
      toast(eff > TODAY ? `Split scheduled for ${fd(eff)}. Work until then stays on ${u.code}.` : 'Split applied');
    };
    return (
      <View>
        <Note tone="info">{`${u.code} will end the day before the effective date. Its ${logs} work logs and ${harvests} harvests stay linked to ${u.code}.`}</Note>
        <Input label="Effective date" value={eff} onChangeText={setEff} placeholder="YYYY-MM-DD" />
        <Row style={{alignItems: 'flex-start'}}>
          <View style={{flex: 1}}><Input label="New code 1" value={c1} onChangeText={setC1} /></View>
          <View style={{flex: 1}}><Input label="Area 1 (ac)" value={area1} onChangeText={setArea1} keyboardType="decimal-pad" /></View>
        </Row>
        <Row style={{alignItems: 'flex-start'}}>
          <View style={{flex: 1}}><Input label="New code 2" value={c2} onChangeText={setC2} /></View>
          <View style={{flex: 1}}><Input label="Area 2 (ac)" value={(u.area - (+area1 || 0)).toFixed(1)} editable={false} /></View>
        </Row>
        <SheetButtons submit="Schedule split" onSubmit={submit} />
      </View>
    );
  });
}

function addUnit(sid, parentId) {
  const par = parentId && unit(parentId);
  const s = site(sid);
  openSheet(par ? 'Add sub-block to ' + par.code : 'Add block', function AddUnitBody() {
    const [code, setCode] = useState(par ? par.code + '-1' : '');
    const [area, setArea] = useState('');
    const [crop, setCrop] = useState(par ? par.crop : s.crops[0]);
    const [variety, setVariety] = useState(par ? par.variety : '');
    const [plants, setPlants] = useState('');
    const [from, setFrom] = useState(TODAY);
    const [planted, setPlanted] = useState(TODAY);
    const [fa, setFa] = useState('');
    const submit = () => {
      if (!code || !(+area > 0)) return toast('Code and area are required', 'bad');
      if (!isDate(from) || (planted && !isDate(planted))) return badDate();
      if (unitsAt(s.id, from).some(u => u.code === code)) return toast('That code is already used on that date', 'bad');
      const u = {
        id: 'U' + ++S.seq,
        site: s.id,
        code,
        lvl: par ? 'Sub-block' : 'Block',
        parent: par ? par.id : null,
        area: +area,
        crop,
        variety: variety || '—',
        planted,
        plants: +plants || 0,
        from,
        to: null,
        fa: fa || null,
      };
      S.units.push(u);
      if (!s.crops.includes(u.crop)) s.crops.push(u.crop);
      audit('Block added', sShort(s.id) + ' · ' + u.code, u.lvl + ' · ' + u.area + ' ac ' + u.crop);
      commit();
      closeSheet();
    };
    return (
      <View>
        <Row style={{alignItems: 'flex-start'}}>
          <View style={{flex: 1}}><Input label="Code" value={code} onChangeText={setCode} placeholder="e.g. D" /></View>
          <View style={{flex: 1}}><Input label="Area (ac)" value={area} onChangeText={setArea} keyboardType="decimal-pad" /></View>
        </Row>
        <Select label="Crop" value={crop} onChange={setCrop} options={CROPS.map(x => [x, x])} />
        <Input label="Variety" value={variety} onChangeText={setVariety} />
        <Row style={{alignItems: 'flex-start'}}>
          <View style={{flex: 1}}><Input label="Plant count" value={plants} onChangeText={setPlants} keyboardType="number-pad" /></View>
          <View style={{flex: 1}}><Input label="Effective from" value={from} onChangeText={setFrom} placeholder="YYYY-MM-DD" /></View>
        </Row>
        <Input label="Planting date" value={planted} onChangeText={setPlanted} placeholder="YYYY-MM-DD" />
        <Select label="Field associate" value={fa} onChange={setFa} options={[['', 'Not assigned'], ...fasOf(s.id).map(u => [u.id, u.name])]} />
        <SheetButtons submit="Add" onSubmit={submit} />
      </View>
    );
  });
}

function editUnit(id) {
  const u = unit(id);
  const reasons = ['Planting', 'Replanting', 'Plant removal or mortality', 'Count correction'];
  openSheet('Update ' + u.code, function EditUnitBody() {
    const [plants, setPlants] = useState(String(u.plants));
    const [reason, setReason] = useState(reasons[0]);
    const [variety, setVariety] = useState(u.variety);
    const [fa, setFa] = useState(u.fa || '');
    const submit = () => {
      const old = u.plants;
      u.plants = +plants;
      u.variety = variety;
      u.fa = fa || null;
      audit('Plant count updated', where(u.site, u.id), num(old) + ' → ' + num(u.plants) + ' (' + reason + ')');
      commit();
      closeSheet();
    };
    return (
      <View>
        <Input label="Plant count" value={plants} onChangeText={setPlants} keyboardType="number-pad" />
        <Select label="Reason" value={reason} onChange={setReason} options={reasons.map(x => [x, x])} />
        <Input label="Variety" value={variety} onChangeText={setVariety} />
        <Select label="Field associate" value={fa} onChange={setFa} options={[['', 'Not assigned'], ...fasOf(u.site).map(x => [x.id, x.name])]} />
        <SheetButtons submit="Update" onSubmit={submit} />
      </View>
    );
  });
}

function closeUnit(id) {
  const u = unit(id);
  openSheet('Deactivate ' + u.code + '?', function CloseUnitBody() {
    const submit = () => {
      u.to = TODAY;
      S.units.filter(c => c.parent === u.id && !c.to).forEach(c => {
        c.to = TODAY;
      });
      audit('Block deactivated', where(u.site, u.id), '');
      commit();
      closeSheet();
    };
    return (
      <View>
        <T>{`${u.code} closes today (${fd(TODAY)}). It stays in history and reports but cannot take new work.`}</T>
        <SheetButtons submit="Deactivate" variant="bad" onSubmit={submit} />
      </View>
    );
  });
}

/* ---------- Overview ---------- */
function Overview({nav}) {
  const c = useColors();
  const all = allSites();
  const comp = compliance(all, dAdd(TODAY, -14), dAdd(TODAY, -1));
  const month = TODAY.slice(0, 8) + '01';
  const active = S.sites.filter(s => s.status === 'Active');
  const appr = posAt('Awaiting owner');
  const payd = posAt('Invoiced');
  const s30 = S.sos.filter(o => o.d >= dAdd(TODAY, -29) && SENT.includes(o.stage));
  const trend = Array.from({length: 14}, (_, i) => {
    const d = dAdd(TODAY, i - 14);
    const day = compliance(all, d, d);
    return {v: day.due ? day.pct : 0, tone: day.due ? compTone(day.pct) : undefined};
  });
  const goApprovals = tab => {
    U.o_ap = tab;
    refresh();
    nav.tab('approvals');
  };

  const attention = [];
  appr.forEach(o => attention.push({
    icon: 'check',
    title: `${o.id} · ${inrS(poVal(o))} needs approval`,
    sub: `${supp(o.sup).name} · ${o.lines.map(l => prod(l.p).name).join(', ')}`,
    children: (
      <Row style={{marginTop: 8}}>
        <Button title="View" size="sm" variant="soft" onPress={() => goApprovals('po')} />
        <Button title="Approve" size="sm" onPress={() => approvePO(o.id)} />
      </Row>
    ),
  }));
  if (payd.length) {
    attention.push({
      icon: 'check',
      title: `${payd.length} supplier invoice${payd.length > 1 ? 's' : ''} ready for payment`,
      sub: inrS(sum(payd, o => o.inv.amt)) + ' in total',
      right: <Button title="Pay" size="sm" variant="soft" onPress={() => goApprovals('pay')} />,
    });
  }
  teamSites().forEach(s => {
    const over = compliance(new Set([s.id]), dAdd(TODAY, -21), dAdd(TODAY, -1)).over;
    if (over) {
      attention.push({
        icon: 'cal',
        title: `${s.name}: ${over} scheduled operations missed`,
        sub: 'Not assigned or not done in the last 3 weeks',
        right: '›',
        onPress: () => nav.open('site', s.id),
      });
    }
  });
  const off = S.acts.filter(a => !a.inside && !a.ok);
  if (off.length) attention.push({icon: 'map', title: `${off.length} activity logs submitted outside the site boundary`, sub: 'Supervisors have not authorized these yet'});
  const low = lowStock();
  if (low.length) attention.push({icon: 'box', title: `${low.length} inputs below reorder level`, sub: low.slice(0, 3).map(p => p.name).join(', ')});
  const noProtocol = S.units.filter(u => u.fa && !u.to && !progOf(u.id));
  if (noProtocol.length) {
    attention.push({icon: 'flask', title: `${noProtocol.length} blocks have no crop protocol`, sub: noProtocol.map(u => `${where(u.site, u.id)} (${u.crop})`).join(', ')});
  }
  const noSupervisor = S.sites.filter(s => s.status === 'Active' && !supervisorOf(s.id)).length;
  if (noSupervisor) attention.push({icon: 'users', title: `${noSupervisor} active sites have no supervisor yet`, sub: 'Assign one from Sites'});

  const team = teamSites();
  const perf = team.map(s => {
    const ids = new Set([s.id]);
    const cc = compliance(ids, dAdd(TODAY, -14), dAdd(TODAY, -1));
    return {
      id: s.id,
      name: s.name,
      supervisor: supervisorOf(s.id)?.name || 'No supervisor',
      due: cc.due,
      pct: cc.pct,
      over: cc.over,
      labour: labourCost(ids, dAdd(TODAY, -13), TODAY),
      inputs: inputCost(ids, dAdd(TODAY, -13), TODAY),
      harvest: harvestKg(ids, dAdd(TODAY, -29), TODAY),
    };
  });

  return (
    <Screen>
      <View style={{marginBottom: 12, marginHorizontal: 2}}>
        <T size={12.5} mute>{fdw(TODAY)}</T>
        <T size={24} weight="display">{`Good ${greet()}, ${first(me().name)}`}</T>
      </View>
      <KPIs items={[
        {label: 'Active sites', value: `${active.length} / ${S.sites.length}`, sub: num(sum(S.sites, s => s.acres)) + ' acres under management', onPress: () => nav.tab('sites')},
        {label: 'Schedule compliance', value: comp.pct + '%', sub: `${comp.done} of ${comp.due} operations · last 14 days`, tone: comp.pct < 85 ? 'warn' : 'ok'},
        {label: 'Labour cost · this month', value: inrS(labourCost(all, month, TODAY)), sub: 'each worker-day counted once'},
        {label: 'Inputs used · this month', value: inrS(inputCost(all, month, TODAY)), sub: 'issued to field at FIFO cost'},
        {label: 'Stock value', value: inrS(stockVal()), sub: `${S.whs.length} stores · FIFO`},
        {label: 'Harvest · 30 days', value: num(harvestKg(all, dAdd(TODAY, -29), TODAY) / 1000, 1) + ' t', sub: 'accepted quantity'},
        {label: 'Sales · 30 days', value: inrS(sum(s30, soValue)), sub: `${s30.length} orders dispatched`, onPress: () => nav.tab('sales')},
        {
          label: 'Waiting for you',
          value: appr.length + payd.length,
          sub: `${appr.length} purchase approval${appr.length === 1 ? '' : 's'} · ${payd.length} payments`,
          tone: appr.length + payd.length ? 'warn' : undefined,
          onPress: () => nav.tab('approvals'),
        },
      ]} />
      <Card>
        <T size={13} weight="bold" style={{marginBottom: 10}}>Schedule compliance · day by day</T>
        <Trend values={trend} />
        <Row style={{justifyContent: 'space-between', marginTop: 4}}>
          <T size={11} mute>{fd(dAdd(TODAY, -14))}</T>
          <T size={11} mute>{fd(dAdd(TODAY, -1))}</T>
        </Row>
      </Card>

      <Heading>Site performance</Heading>
      <Card>
        <Table
          head={['Site', 'On schedule', 'Missed', 'Labour 14d', 'Inputs 14d', 'Harvest 30d']}
          widths={[150, 90, 70, 90, 90, 100]}
          rows={perf.map(r => [
            <Pressable onPress={() => nav.open('site', r.id)}>
              <T size={13} weight="semi" color={c.acc}>{r.name}</T>
              <T size={11} mute>{r.supervisor}</T>
            </Pressable>,
            r.due ? r.pct + '%' : '—',
            r.over || '—',
            inrS(r.labour),
            inrS(r.inputs),
            num(r.harvest) + ' kg',
          ])}
        />
        <T size={12} mute style={{marginTop: 8}}>{`${S.sites.length - team.length} other sites have no team or crop protocol yet.`}</T>
        <ExportButtons
          file="site-performance"
          title="Site performance"
          head={['Site', 'Supervisor', 'On schedule % (14d)', 'Missed (14d)', 'Labour ₹ (14d)', 'Inputs ₹ (14d)', 'Harvest kg (30d)']}
          rows={perf.map(r => [r.name, r.supervisor, r.due ? r.pct : '', r.over, Math.round(r.labour), Math.round(r.inputs), round2(r.harvest)])}
        />
      </Card>

      <Heading right={<Badge label={String(attention.length)} tone={attention.length ? 'warn' : 'ok'} />}>Needs your attention</Heading>
      <Card>
        {attention.length
          ? attention.map(({children, ...a}, i) => <ListItem key={i} {...a} last={i === attention.length - 1}>{children}</ListItem>)
          : <Empty>Nothing waiting</Empty>}
      </Card>

      <Heading>Latest across all apps</Heading>
      <AuditList entries={S.audit.slice(0, 7)} />
    </Screen>
  );
}

/* ---------- Sites ---------- */
function SiteCard({s, onPress}) {
  const c = useColors();
  const sv = supervisorOf(s.id);
  const cc = compliance(new Set([s.id]), dAdd(TODAY, -14), dAdd(TODAY, -1));
  return (
    <Card onPress={onPress} style={{borderLeftWidth: 5, borderLeftColor: cc.due ? c[compTone(cc.pct)] : c.line}}>
      <Row style={{alignItems: 'flex-start'}}>
        <View style={{flex: 1}}>
          <T size={16} weight="bold">{s.name}</T>
          <T size={12.5} mute>{`${s.id} · ${s.loc}`}</T>
        </View>
        <Badge label={s.status} />
      </Row>
      <Row wrap gap={6} style={{marginTop: 8}}>
        {s.crops.map(crop => <Badge key={String(crop)} label={crop} tone="mute" />)}
      </Row>
      <T size={12.5} mute style={{marginTop: 8}}>
        {`${num(s.acres)} ac · ${leafAt(s.id, TODAY).length} blocks · `}
        {sv ? sv.name : <T size={12.5} color={c.warn}>No supervisor</T>}
        {cc.due ? <T size={12.5} weight="bold">{` · ${cc.pct}% on schedule`}</T> : null}
      </T>
    </Card>
  );
}

function Sites({nav}) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const q = query.toLowerCase();
  const list = S.sites.filter(s => {
    const sv = supervisorOf(s.id);
    return (!q || (s.name + s.loc + (sv ? sv.name : '')).toLowerCase().includes(q)) &&
      (filter === 'all' || (filter === 'team' && sv) || (filter === 'palm' && s.crops.includes('Oil Palm')) ||
        (filter === 'veg' && !s.crops.includes('Oil Palm')) || (filter === 'idle' && s.status !== 'Active'));
  });
  return (
    <Screen>
      <Search value={query} onChange={setQuery} placeholder="Search sites, places, supervisors" />
      <Chips value={filter} onChange={setFilter} options={[['all', 'All ' + S.sites.length], ['team', 'With team'], ['palm', 'Oil palm'], ['veg', 'Vegetables'], ['idle', 'Not active']]} />
      <T size={12.5} mute style={{marginBottom: 8, marginHorizontal: 2}}>{`${list.length} sites · ${num(sum(list, s => s.acres))} acres`}</T>
      {list.length ? list.map(s => <SiteCard key={s.id} s={s} onPress={() => nav.open('site', s.id)} />) : <Empty>No sites match</Empty>}
    </Screen>
  );
}

/* ---------- Site detail ---------- */
function UnitRow({u, d}) {
  const c = useColors();
  const pg = progOf(u.id);
  const kids = S.units.filter(x => x.parent === u.id && !x.to);
  const fa = u.fa && usr(u.fa);
  const editable = !u.to && d === TODAY;
  return (
    <View style={{paddingVertical: 12, paddingLeft: u.lvl === 'Sub-block' ? 18 : 0, borderBottomWidth: 1, borderColor: c.line}}>
      <Row style={{alignItems: 'flex-start'}}>
        <T weight="bold" style={{flex: 1}}>{u.code} <T size={12} mute>{u.lvl}</T></T>
        {u.to ? <Badge label={'Ends ' + fd(u.to)} tone="warn" /> : <Badge label="Active" />}
      </Row>
      <T size={12.5} mute>{`${u.crop} · ${u.variety} · ${u.area} ac · ${num(u.plants)} plants`}</T>
      <T size={12.5} mute>{`Valid ${fd(u.from)} → ${u.to ? fd(u.to) : 'open'}${fa ? ' · ' + fa.name : ''}${pg ? ' · ' + tpl(pg.tpl).name : ''}`}</T>
      {editable ? (
        <Row wrap style={{marginTop: 8}}>
          <Button title="Split" size="sm" variant="soft" onPress={() => splitUnit(u.id)} />
          {u.lvl === 'Block' && !kids.length ? <Button title="+ Sub-block" size="sm" variant="soft" onPress={() => addUnit(u.site, u.id)} /> : null}
          <Button title="Plants & crop" size="sm" variant="soft" onPress={() => editUnit(u.id)} />
          <Button title="Deactivate" size="sm" variant="bad" onPress={() => closeUnit(u.id)} />
        </Row>
      ) : null}
    </View>
  );
}

function SiteDetail({arg: id}) {
  const [asOf, setAsOf] = useState(U.o_asof);
  const [asOfText, setAsOfText] = useState(U.o_asof);
  const pickDate = v => {
    setAsOfText(v);
    if (isDate(v)) {
      U.o_asof = v;
      setAsOf(v);
    }
  };
  const s = site(id);
  if (!s) return <Screen><Empty>Site not found</Empty></Screen>;

  const units = unitsAt(id, asOf);
  const blocks = units.filter(u => u.lvl === 'Block');
  const sv = supervisorOf(id);
  const ids = new Set([id]);
  const cc = compliance(ids, dAdd(TODAY, -14), dAdd(TODAY, -1));
  const closed = S.units.filter(u => u.site === id && u.to && u.to < TODAY);

  return (
    <Screen>
      <Card>
        <Row style={{alignItems: 'flex-start', marginBottom: 8}}>
          <View style={{flex: 1}}>
            <T size={18} weight="bold">{s.name}</T>
            <T size={12.5} mute>{`${s.id} · ${s.loc}`}</T>
          </View>
          <Badge label={s.status} />
        </Row>
        <Pairs rows={[
          ['Acreage', num(s.acres) + ' acres'],
          ['Crops', s.crops.join(', ')],
          ['Geofence', `${s.lat}, ${s.lng} · ${s.radius} m radius`],
          ['Site store', S.whs.filter(w => w.site === id).map(w => w.name).join(', ') || 'Served from Central Warehouse'],
          ['Field associates', fasOf(id).map(u => u.name).join(', ') || 'None'],
        ]} />
        <Select
          label="Supervisor"
          value={sv ? sv.id : ''}
          onChange={v => setSupervisor(id, v)}
          options={[['', 'Not assigned'], ...S.users.filter(u => u.role === 'supervisor').map(u => [u.id, u.name])]}
        />
      </Card>
      <KPIs items={[
        {label: 'On schedule · 14d', value: cc.due ? cc.pct + '%' : '—', sub: cc.due ? `${cc.done}/${cc.due} operations` : 'No protocol yet'},
        {label: 'Labour · 14d', value: inrS(labourCost(ids, dAdd(TODAY, -13), TODAY))},
        {label: 'Inputs · 14d', value: inrS(inputCost(ids, dAdd(TODAY, -13), TODAY))},
        {label: 'Harvest · 30d', value: num(harvestKg(ids, dAdd(TODAY, -29), TODAY)) + ' kg'},
      ]} />

      <Heading right={<Button title="+ Add block" size="sm" variant="soft" onPress={() => addUnit(id)} />}>Blocks and sub-blocks</Heading>
      <Card>
        <Input label="Structure as of" value={asOfText} onChangeText={pickDate} placeholder="YYYY-MM-DD" />
        {asOfText !== TODAY ? <Button title="Back to today" size="sm" variant="ghost" onPress={() => pickDate(TODAY)} /> : null}
        {asOf !== TODAY ? (
          <View style={{marginTop: 10}}>
            <Note tone="info">{`Showing the structure that applied on ${fd(asOf)}. New work always uses today's structure.`}</Note>
          </View>
        ) : null}
        {blocks.length
          ? blocks.map(b => (
            <React.Fragment key={b.id}>
              <UnitRow u={b} d={asOf} />
              {units.filter(x => x.parent === b.id).map(x => <UnitRow key={x.id} u={x} d={asOf} />)}
            </React.Fragment>
          ))
          : <Empty>No blocks on this date</Empty>}
      </Card>

      {closed.length ? (
        <>
          <Heading>Closed units (kept for history)</Heading>
          <Card>
            {closed.map((u, i) => {
              const kids = S.units.filter(x => x.splitFrom === u.id);
              return (
                <ListItem
                  key={u.id}
                  title={`${u.code} · ${u.lvl}`}
                  sub={`${fd(u.from)} → ${fd(u.to)}${kids.length ? ' · split into ' + kids.map(k => k.code).join(', ') : ''}`}
                  right={<Badge label="Closed" />}
                  last={i === closed.length - 1}
                />
              );
            })}
          </Card>
          <Note tone="info">Blocks are never renamed or deleted. A split closes the old block on a date and opens the new ones from the next day, so earlier reports keep the original structure.</Note>
        </>
      ) : null}
    </Screen>
  );
}

/* ---------- Approvals ---------- */
function Approvals() {
  const appr = posAt('Awaiting owner');
  const payd = posAt('Invoiced');
  const tab = U.o_ap;
  return (
    <Screen>
      <Segmented value={tab} onChange={v => { U.o_ap = v; refresh(); }} options={[['po', `Purchases (${appr.length})`], ['pay', `Payments (${payd.length})`]]} />
      {tab === 'po' ? (
        <>
          <Note tone="acc">{`Purchase orders above ${inr(PO_LIMIT)} need your approval before the store can place them. Smaller orders go straight through.`}</Note>
          {appr.length ? appr.map(o => {
            const ind = o.ind && S.indents.find(i => i.id === o.ind);
            return (
              <Card key={o.id}>
                <Row style={{alignItems: 'flex-start'}}>
                  <View style={{flex: 1}}>
                    <T weight="bold">{`${o.id} · ${supp(o.sup).name}`}</T>
                    <T size={12.5} mute>{`Raised by ${o.by} · ${fd(o.d)} · deliver to ${whs(o.w).name}`}</T>
                  </View>
                  <T size={20} weight="display">{inrS(poVal(o))}</T>
                </Row>
                <View style={{marginVertical: 10}}>
                  <Table
                    head={['Item', 'Qty', 'Rate', 'Value']}
                    widths={[130, 80, 65, 90]}
                    rows={o.lines.map(l => [prod(l.p).name, fq(l.qty, l.p), inr(l.rate), inr(l.qty * l.rate)])}
                  />
                </View>
                {ind ? <Note tone="info">{`Requested by ${ind.by} (${ind.id}): ${ind.note}`}</Note> : null}
                <Row>
                  <Button title="Reject" variant="bad" style={{flex: 1}} onPress={() => rejectPO(o.id)} />
                  <Button title="Approve order" style={{flex: 1}} onPress={() => approvePO(o.id)} />
                </Row>
              </Card>
            );
          }) : <Card><Empty>No purchase orders waiting</Empty></Card>}
        </>
      ) : payd.length ? payd.map(o => {
        const received = sum(o.lines, l => l.recv * l.rate);
        const s = supp(o.sup);
        const due = dAdd(o.inv.d, parseInt(s.terms, 10) || 0);
        return (
          <Card key={o.id}>
            <Row style={{alignItems: 'flex-start'}}>
              <View style={{flex: 1}}>
                <T weight="bold">{s.name}</T>
                <T size={12.5} mute>{`${o.inv.no} · ${o.id} · invoice ${fd(o.inv.d)} · terms ${s.terms}`}</T>
              </View>
              <T size={20} weight="display">{inr(o.inv.amt)}</T>
            </Row>
            <Row wrap gap={6} style={{marginTop: 10, marginBottom: 12}}>
              {Math.abs(o.inv.amt - received) < 1
                ? <Badge label="Matches goods received" tone="ok" />
                : <Badge label={'Differs from goods received by ' + inr(o.inv.amt - received)} tone="warn" />}
              {due < TODAY ? <Badge label={`Due ${fd(due)} · overdue`} tone="bad" /> : <Badge label={'Due ' + fd(due)} />}
            </Row>
            <Button title="Record payment" onPress={() => payPO(o.id)} />
          </Card>
        );
      }) : <Card><Empty>No invoices waiting for payment</Empty></Card>}
    </Screen>
  );
}

/* ---------- Sales ---------- */
function Sales() {
  const [tab, setTab] = useState('orders');
  const [stage, setStage] = useState('all');
  const orders = S.sos.filter(o => stage === 'all' || o.stage === stage).reverse();
  return (
    <Screen>
      {tab === 'orders' ? <Button title="+ Sales order" size="lg" style={{marginBottom: 12}} onPress={() => newSO(() => setStage('all'))} /> : null}
      <Segmented value={tab} onChange={setTab} options={[['orders', 'Orders'], ['customers', 'Customers']]} />
      {tab === 'customers' ? S.customers.map(c => {
        const os = S.sos.filter(s => s.cust === c.id);
        return (
          <Card key={c.id}>
            <T weight="bold">{c.name}</T>
            <T size={12.5} mute>{`${c.contact} · Terms ${c.terms}`}</T>
            <T size={13} style={{marginTop: 8}}>{`${os.length} orders · ${inr(sum(os, soValue))} · ${num(sum(os, s => s.qty))} kg`}</T>
          </Card>
        );
      }) : (
        <>
          <Chips value={stage} onChange={setStage} options={[['all', 'All ' + S.sos.length], ...SOST.map(s => [s, `${s} ${S.sos.filter(o => o.stage === s).length}`])]} />
          <Card>
            {orders.length ? orders.map((o, i) => (
              <ListItem
                key={o.id}
                icon="truck"
                title={`${o.id} · ${cust(o.cust).name}`}
                sub={`${num(o.qty)} kg ${prod(o.p).name} @ ${inr(o.price)} · from ${whs(o.w).name}\n${fd(o.d)}${o.dc ? ' · ' + o.dc : ''}`}
                right={<><Badge label={o.stage} /><T size={12} mute>{inr(soValue(o))}</T></>}
                onPress={() => openSO(o.id)}
                last={i === orders.length - 1}
              />
            )) : <Empty>None</Empty>}
          </Card>
          <T size={12} mute style={{marginHorizontal: 2}}>You create orders and record invoice numbers. Store & Purchase allocates stock, dispatches and confirms delivery.</T>
        </>
      )}
    </Screen>
  );
}

/* ---------- Reports ---------- */
function reportData(tab, fs, siteKey, from) {
  const inPeriod = d => d >= from && d <= TODAY;
  const acts = S.acts.filter(a => fs.has(a.site) && inPeriod(a.d));

  if (tab === 'A') {
    const ss = S.sites.filter(s => fs.has(s.id));
    const us = S.units.filter(u => fs.has(u.site) && u.lvl === 'Block' && u.from <= TODAY && (!u.to || u.to >= TODAY));
    return {
      kpis: [
        {label: 'Active sites', value: ss.filter(s => s.status === 'Active').length, sub: ss.length + ' registered'},
        {label: 'Area', value: num(sum(ss, s => s.acres)) + ' ac'},
        {label: 'Plants', value: num(sum(ss, s => sum(leafAt(s.id, TODAY), u => u.plants)))},
        {label: 'Work logged', value: acts.length, sub: 'activity records'},
      ],
      charts: [
        {title: 'Area by crop (acres)', file: 'area-by-crop', label: 'Crop', value: 'Acres', data: group(us, u => u.crop, u => u.area)},
        {title: 'Work logged by activity', file: 'work-by-activity', label: 'Activity', value: 'Records', data: group(acts, a => a.act)},
      ],
    };
  }

  if (tab === 'B') {
    const c = compliance(fs, from, dAdd(TODAY, -1));
    const ops = S.ops.filter(o => fs.has(o.site) && inPeriod(o.d) && !o.hist && o.d < TODAY);
    const issues = S.txns.filter(t => t.type === 'Issue' && t.site && fs.has(t.site) && inPeriod(t.d));
    return {
      kpis: [
        {label: 'On schedule', value: c.pct + '%', sub: `${c.done}/${c.due} operations`, tone: c.pct < 85 ? 'warn' : 'ok'},
        {label: 'Missed', value: c.over, tone: c.over ? 'bad' : undefined},
        {label: 'Water used', value: num(sum(acts, a => a.det.water || 0) / 1000, 1) + ' kL'},
        {label: 'Inside geofence', value: acts.length ? pct(acts.filter(a => a.inside).length, acts.length) + '%' : '—'},
      ],
      charts: [
        {title: 'Scheduled operations by status', file: 'operations-by-status', label: 'Status', value: 'Operations', data: group(ops, o => opState(o))},
        {title: 'Input cost charged to field (FIFO)', file: 'input-cost', label: 'Input', value: 'Cost ₹', fmt: inrS, data: group(issues, t => prod(t.p).name, t => t.cost)},
      ],
    };
  }

  if (tab === 'C') {
    const workers = S.labour.filter(l => fs.has(l.site));
    const ids = new Set(workers.map(l => l.id));
    const at = S.att.filter(a => ids.has(a.w) && inPeriod(a.d));
    const al = S.alloc.filter(a => ids.has(a.w) && inPeriod(a.d));
    const cost = sum(at, dayCost);
    const present = a => (a.st === 'P' ? 1 : a.st === 'H' ? 0.5 : 0);
    const days = [...new Set(at.map(a => a.d))].sort();
    return {
      kpis: [
        {label: 'Attendance', value: at.length ? pct(sum(at, present), at.length) + '%' : '—', sub: workers.length + ' workers'},
        {label: 'Labour cost', value: inrS(cost)},
        {label: 'Allocated to jobs', value: cost ? pct(sum(al, allocCost), cost) + '%' : '—', sub: 'of attendance cost'},
        {label: 'Worker-days', value: num(sum(at, present), 1)},
      ],
      charts: [
        {title: 'Daily labour cost', file: 'daily-labour-cost', label: 'Date', value: 'Cost ₹', fmt: inr, data: days.slice(-14).map(d => ({l: fd(d), v: sum(at.filter(a => a.d === d), dayCost)}))},
        {title: 'Labour cost by activity', file: 'labour-by-activity', label: 'Activity', value: 'Cost ₹', fmt: inr, data: group(al, a => a.act, allocCost)},
      ],
    };
  }

  if (tab === 'D') {
    const stores = S.whs.filter(w => siteKey === 'all' || w.site === siteKey);
    const ws = new Set(stores.map(w => w.id));
    const receipts = S.txns.filter(t => t.type === 'Receipt' && ws.has(t.to) && inPeriod(t.d));
    const layers = S.layers.filter(l => ws.has(l.w) && l.rem > 1e-9 && prod(l.p).cat !== 'Produce');
    const value = l => l.rem * l.c;
    const ageing = [['0–30 days', 0, 30], ['31–60 days', 31, 60], ['61–90 days', 61, 90], ['Over 90 days', 91, 1e9]].map(([l, a, b]) => ({
      l,
      v: sum(layers.filter(x => {
        const g = dDiff(x.d, TODAY);
        return g >= a && g <= b;
      }), value),
    }));
    return {
      kpis: [
        {label: 'Purchases received', value: inrS(sum(receipts, t => t.cost)), sub: receipts.length + ' receipts'},
        {label: 'Stock value', value: inrS(sum(layers, value))},
        {label: 'Below reorder', value: lowStock().length, tone: lowStock().length ? 'warn' : undefined},
        {label: 'Expiring in 45 days', value: expiring().length, tone: expiring().length ? 'warn' : undefined},
      ],
      charts: [
        {title: 'Stock value by store', file: 'stock-by-store', label: 'Store', value: 'Value ₹', fmt: inrS, data: stores.map(w => ({l: w.name, v: sum(layers.filter(l => l.w === w.id), value)}))},
        {title: 'Stock ageing by layer date', file: 'stock-ageing', label: 'Age', value: 'Value ₹', fmt: inrS, data: ageing},
      ],
    };
  }

  if (tab === 'E') {
    const hv = S.harvests.filter(x => fs.has(x.site) && inPeriod(x.d));
    const harvested = sum(hv, x => x.qty);
    const rejected = sum(hv, x => x.rej);
    return {
      kpis: [
        {label: 'Harvested', value: num(harvested) + ' kg'},
        {label: 'Accepted', value: num(sum(hv, x => x.acc)) + ' kg', tone: 'ok'},
        {label: 'Rejected', value: num(rejected) + ' kg', sub: pct(rejected, harvested) + '%', tone: 'warn'},
        {label: 'Harvest rounds', value: hv.length},
      ],
      charts: [
        {title: 'Accepted by crop (kg)', file: 'harvest-by-crop', label: 'Crop', value: 'Accepted kg', data: group(hv, x => x.crop, x => x.acc)},
        {title: 'Accepted by block (kg)', file: 'harvest-by-block', label: 'Block', value: 'Accepted kg', data: group(hv, x => where(x.site, x.unit), x => x.acc).slice(0, 10)},
      ],
    };
  }

  // Sales are not tied to a site, so the site filter does not apply here.
  const os = S.sos.filter(o => inPeriod(o.d));
  const sent = os.filter(o => SENT.includes(o.stage));
  return {
    kpis: [
      {label: 'Sales value', value: inrS(sum(sent, soValue)), sub: 'dispatched or later'},
      {label: 'Quantity sold', value: num(sum(sent, o => o.qty)) + ' kg'},
      {label: 'Waiting to dispatch', value: os.filter(o => ['Order', 'Allocated'].includes(o.stage)).length},
      {label: 'Returns', value: num(sum(os, o => o.ret || 0)) + ' kg'},
    ],
    charts: [
      {title: 'Sales by crop', file: 'sales-by-crop', label: 'Crop', value: 'Sales ₹', fmt: inrS, data: group(sent, o => prod(o.p).name, o => o.qty * o.price)},
      {title: 'Sales by customer', file: 'sales-by-customer', label: 'Customer', value: 'Sales ₹', fmt: inrS, data: group(sent, o => cust(o.cust).name, o => o.qty * o.price)},
    ],
  };
}

function Reports() {
  const [period, setPeriod] = useState('30');
  const [siteKey, setSiteKey] = useState('all');
  const [tab, setTab] = useState('A');
  const fs = siteKey === 'all' ? allSites() : new Set([siteKey]);
  const {kpis, charts} = reportData(tab, fs, siteKey, dAdd(TODAY, -(+period - 1)));
  const scope = `${tab === 'F' || siteKey === 'all' ? 'All sites' : sName(siteKey)}, last ${period} days`;
  return (
    <Screen>
      <Chips value={period} onChange={setPeriod} options={[['7', '7 days'], ['30', '30 days'], ['90', '90 days']]} />
      <View style={{marginTop: -10, marginBottom: 12}}>
        <Select value={siteKey} onChange={setSiteKey} options={[['all', 'All sites'], ...S.sites.map(s => [s.id, s.name])]} />
      </View>
      <Chips value={tab} onChange={setTab} options={[['A', 'Plantation'], ['B', 'Field operations'], ['C', 'Manpower'], ['D', 'Purchase & stock'], ['E', 'Production'], ['F', 'Sales']]} />
      <KPIs items={kpis} />
      {charts.map(ch => <ChartCard key={ch.file} {...ch} scope={scope} />)}
    </Screen>
  );
}

/* ---------- Team and audit ---------- */
function Team() {
  const [tab, setTab] = useState('people');
  const [query, setQuery] = useState('');
  const q = query.toLowerCase();
  const found = S.audit.filter(x => !q || (x.action + x.ref + x.user + x.detail).toLowerCase().includes(q));
  return (
    <Screen>
      <Segmented value={tab} onChange={setTab} options={[['people', 'People & access'], ['audit', 'Audit trail']]} />
      {tab === 'audit' ? (
        <>
          <Search value={query} onChange={setQuery} placeholder="Search action, reference, person" />
          <View style={{marginBottom: 12, marginTop: -8}}>
            <ExportButtons
              file="audit-trail"
              title="Audit trail"
              head={['Time', 'Person', 'App', 'Action', 'Reference', 'Detail']}
              rows={found.map(a => [a.t.replace('T', ' '), a.user, APP_NAMES[a.app] || a.app || '', a.action, a.ref, a.detail])}
            />
          </View>
          <AuditList entries={found.slice(0, 100)} />
        </>
      ) : Object.entries(ROLE_N).map(([role, name]) => {
        const people = S.users.filter(u => u.role === role);
        return (
          <React.Fragment key={role}>
            <Heading>{name}</Heading>
            <Card>
              {people.map((u, i) => (
                <ListItem
                  key={u.id}
                  icon="users"
                  title={u.name}
                  sub={`${u.title}\n${u.sites === '*' ? 'All sites' : u.sites.map(sShort).join(', ')}`}
                  right="Edit ›"
                  onPress={() => openUser(u.id)}
                  last={i === people.length - 1}
                />
              ))}
            </Card>
          </React.Fragment>
        );
      })}
    </Screen>
  );
}

export default {
  name: 'Estate HQ',
  sub: () => `${S.sites.filter(s => s.status === 'Active').length} active sites · ${num(sum(S.sites, s => s.acres))} acres`,
  tabs: [
    {key: 'overview', title: 'Overview', icon: 'home', Component: Overview},
    {key: 'sites', title: 'Sites', icon: 'map', Component: Sites},
    {key: 'approvals', title: 'Approvals', icon: 'check', badge: () => posAt('Awaiting owner').length + posAt('Invoiced').length, Component: Approvals},
    {key: 'sales', title: 'Sales', icon: 'truck', Component: Sales},
    {key: 'reports', title: 'Reports', icon: 'chart', Component: Reports},
    {key: 'team', title: 'Team', icon: 'users', Component: Team},
  ],
  details: {
    site: {title: arg => sName(arg), Component: SiteDetail},
  },
};
