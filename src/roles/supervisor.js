// Field Control: the field supervisor app.
import React, {useState} from 'react';
import {Linking, Pressable, ScrollView, useWindowDimensions, View} from 'react-native';
import {
  ACTS, AICON, JST, S, T as TODAY, TONE, U,
  allocCost, attOf, audit, availH, dAdd, dayCost, fasOf, fd, fdw, first, fq, ft, hrsUsed, inr, job, jobStep,
  lab, leafAt, mkJob, mrOf, myName, nowS, num, opOf, pct, prg, prod, rel, scopeIds, scopeSites, site, sum, tpl,
  uLabel, unit, usr, where, whs,
} from '../core/engine';
import {commit, refresh, useDB} from '../store';
import {
  Badge, Button, Card, Chips, Empty, Heading, Icon, Input, KPIs, ListItem, Note, Photo, Row, Screen, Segmented,
  Select, SheetButtons, Stepper, T, Table, closeSheet, openSheet, toast, useColors,
} from '../ui';

const PRIORITIES = ['Low', 'Normal', 'High', 'Urgent'];
const BOARD_COLS = ['Assigned', 'Accepted', 'In Progress', 'Submitted', 'Rejected', 'Approved'];

/* ---------- scope and shared rules ---------- */

/** Sites in view: the chosen site filter, or all of the supervisor's sites. */
function svSids() {
  const all = scopeIds();
  return U.s_site !== 'all' && all.has(U.s_site) ? new Set([U.s_site]) : all;
}
function svJobs() {
  const s = svSids();
  return S.jobs.filter(j => s.has(j.site));
}
function faFor(o) {
  const u = unit(o.unit);
  return u.fa ? usr(u.fa) : fasOf(o.site)[0];
}
const crewFor = act => (act === 'Watering' ? 2 : act === 'Harvest' ? 5 : 3);
const workDate = d => (d < TODAY ? TODAY : d);
const matFor = o => (o.p ? {p: o.p, qty: o.qty} : null);
const actOf = j => j.log && S.acts.find(x => x.id === j.log);

/** Creates a job from a scheduled operation with the default date, crew and priority. */
function jobFromOp(o, fa) {
  return mkJob({
    op: o.id,
    site: o.site,
    unit: o.unit,
    act: o.act,
    title: o.title,
    inst: o.note,
    fa: fa.id,
    sv: myName(),
    d: workDate(o.d),
    crew: crewFor(o.act),
    prio: o.act === 'Foliar Spray' || o.act === 'Harvest' ? 'High' : 'Normal',
    mat: matFor(o),
  });
}

/* ---------- actions ---------- */

function quickAssign(id) {
  const o = opOf(id);
  const fa = faFor(o);
  if (!fa || o.job) return;
  const j = jobFromOp(o, fa);
  audit('Job assigned', j.id, `${o.act} · ${where(o.site, o.unit)} → ${fa.name}`);
  commit();
  toast(`${o.act} → ${fa.name}${o.d < TODAY ? ' · moved to today' : ''}`);
}

function assignAll(ids) {
  let n = 0;
  ids.map(opOf).filter(o => o && !o.job).forEach(o => {
    const fa = faFor(o);
    if (!fa) return;
    jobFromOp(o, fa);
    n++;
  });
  audit('Jobs assigned', n + ' operations', 'Bulk assign to block associates');
  commit();
  toast(n + ' jobs assigned');
}

function approveJob(j) {
  jobStep(j, 'Approved', myName());
  audit('Job approved', j.id, j.act + ' · ' + where(j.site, j.unit));
  commit();
  closeSheet();
  toast(j.id + ' approved');
}

function authorizeGps(j) {
  const a = actOf(j);
  a.ok = true;
  audit('GPS exception authorized', j.id, a.exc || '');
  commit();
}

/* ---------- forms ---------- */

/** Date dropdown: `days` days counting forwards (step 1) or backwards (step -1) from today. */
function DateSelect({label, value, onChange, days = 90, step = 1}) {
  const options = Array.from({length: days}, (_, i) => {
    const d = dAdd(TODAY, i * step);
    return [d, `${fdw(d)} · ${rel(d)}`];
  });
  return <Select label={label} value={value} options={options} onChange={onChange} />;
}

const faOptions = sid => fasOf(sid).map(u => [u.id, u.name]);
const prioOptions = PRIORITIES.map(p => [p, p]);

function assignSheet(ops) {
  const o = ops[0];
  const many = ops.length > 1;
  openSheet(many ? `Assign ${ops.length} operations` : 'Assign · ' + o.act, function AssignForm() {
    const [fa, setFa] = useState(faFor(o)?.id || '');
    const [d, setD] = useState(workDate(o.d));
    const [crew, setCrew] = useState(String(crewFor(o.act)));
    const [prio, setPrio] = useState(o.act === 'Foliar Spray' ? 'High' : 'Normal');
    const [inst, setInst] = useState(o.note || '');

    const submit = () => {
      if (!fa) return toast('No field associate on this site', 'bad');
      ops.forEach(op => mkJob({
        op: op.id,
        site: op.site,
        unit: op.unit,
        act: op.act,
        title: op.title,
        inst,
        fa,
        sv: myName(),
        d: many ? workDate(op.d) : d,
        crew: +crew || 1,
        prio,
        mat: matFor(op),
      }));
      audit('Jobs assigned', `${ops.length} operation${many ? 's' : ''}`, `${where(o.site, o.unit)} → ${usr(fa).name}`);
      commit();
      closeSheet();
      toast(`${ops.length} job${many ? 's' : ''} sent to ${usr(fa).name}`);
    };

    return (
      <View>
        {!many ? (
          <Row gap={12}>
            <T size={30}>{AICON[o.act]}</T>
            <View style={{flex: 1}}>
              <T weight="semi">{o.title}</T>
              <T size={12.5} mute>{where(o.site, o.unit)} · scheduled {fd(o.d)}{o.qty ? ' · ' + fq(o.qty, o.p) : ''}</T>
            </View>
          </Row>
        ) : null}
        <Select label="Field associate" value={fa} options={faOptions(o.site)} onChange={setFa} />
        <Row gap={10} style={{alignItems: 'flex-start'}}>
          <View style={{flex: 1.6}}><DateSelect label="Work date" value={d} onChange={setD} /></View>
          <View style={{flex: 1}}><Input label="Crew size" value={crew} onChangeText={setCrew} keyboardType="number-pad" /></View>
        </Row>
        <Select label="Priority" value={prio} options={prioOptions} onChange={setPrio} />
        <Input label="Instructions for the associate" value={inst} onChangeText={setInst} placeholder="Optional" multiline />
        <SheetButtons submit="Assign" onSubmit={submit} />
      </View>
    );
  });
}

function extraJobSheet() {
  openSheet('Extra job', function ExtraJobForm() {
    const sites = scopeSites();
    const unitOptions = sid => leafAt(sid, TODAY).map(u => [u.id, `${u.code} · ${u.crop} · ${u.area} ac`]);
    const [form, setForm] = useState(() => {
      const sid = sites[0].id;
      return {
        site: sid,
        unit: unitOptions(sid)[0]?.[0] || '',
        act: 'Other',
        prio: 'Normal',
        title: '',
        fa: fasOf(sid)[0]?.id || '',
        d: TODAY,
        mp: '',
        mq: '',
      };
    });
    const set = key => value => setForm(f => ({...f, [key]: value}));
    const setSite = sid => setForm(f => ({...f, site: sid, unit: unitOptions(sid)[0]?.[0] || '', fa: fasOf(sid)[0]?.id || ''}));

    const submit = () => {
      if (!form.title.trim()) return toast('Describe the work', 'bad');
      if (!form.fa) return toast('No field associate on this site', 'bad');
      const j = mkJob({
        site: form.site,
        unit: form.unit,
        act: form.act,
        title: form.title.trim(),
        fa: form.fa,
        sv: myName(),
        d: form.d,
        crew: 3,
        prio: form.prio,
        mat: form.mp && +form.mq > 0 ? {p: form.mp, qty: +form.mq} : null,
      });
      audit('Extra job assigned', j.id, j.title + ' → ' + usr(j.fa).name);
      commit();
      closeSheet();
      toast(j.id + ' sent to ' + usr(j.fa).name);
    };

    const materials = [['', 'None'], ...S.products.filter(p => p.cat !== 'Produce').map(p => [p.id, p.name])];
    return (
      <View>
        <T size={12.5} mute>For work outside the crop protocol, e.g. drip repair or a pest outbreak.</T>
        <Select label="Site" value={form.site} options={sites.map(s => [s.id, s.name])} onChange={setSite} />
        <Select label="Block" value={form.unit} options={unitOptions(form.site)} onChange={set('unit')} />
        <Row gap={10} style={{alignItems: 'flex-start'}}>
          <View style={{flex: 1}}><Select label="Activity" value={form.act} options={ACTS.map(a => [a, a])} onChange={set('act')} /></View>
          <View style={{flex: 1}}><Select label="Priority" value={form.prio} options={prioOptions} onChange={set('prio')} /></View>
        </Row>
        <Input label="What to do" value={form.title} onChangeText={set('title')} placeholder="e.g. Repair lateral leaks, rows 20–30" />
        <Select label="Field associate" value={form.fa} options={faOptions(form.site)} onChange={set('fa')} />
        <DateSelect label="Date" value={form.d} onChange={set('d')} />
        <Row gap={10} style={{alignItems: 'flex-start'}}>
          <View style={{flex: 2}}><Select label="Material" value={form.mp} options={materials} onChange={set('mp')} /></View>
          <View style={{flex: 1}}><Input label="Qty" value={form.mq} onChangeText={set('mq')} keyboardType="decimal-pad" /></View>
        </Row>
        <SheetButtons submit="Assign" onSubmit={submit} />
      </View>
    );
  });
}

function sendBackSheet(j) {
  openSheet('Send back ' + j.id, function SendBackForm() {
    const [note, setNote] = useState('');
    const submit = () => {
      if (!note.trim()) return toast('Say what to correct', 'bad');
      jobStep(j, 'Rejected', myName(), note.trim());
      audit('Job sent back', j.id, note.trim());
      commit();
      closeSheet();
      toast(j.id + ' returned to ' + usr(j.fa).name);
    };
    return (
      <View>
        <Input label="What needs to be corrected?" value={note} onChangeText={setNote} placeholder="e.g. Photo does not show rows 12–18" multiline />
        <SheetButtons submit="Send back to associate" variant="bad" onSubmit={submit} />
      </View>
    );
  });
}

function reassignSheet(j) {
  openSheet('Reassign ' + j.id, function ReassignForm() {
    const [fa, setFa] = useState(j.fa);
    const [d, setD] = useState(workDate(j.d));
    const submit = () => {
      j.fa = fa;
      j.d = d;
      j.st = 'Assigned';
      j.h.push({st: 'Assigned', by: myName(), at: nowS(), note: 'Reassigned to ' + usr(j.fa).name});
      audit('Job reassigned', j.id, usr(j.fa).name + ' · ' + fd(j.d));
      commit();
      closeSheet();
    };
    return (
      <View>
        <Select label="Field associate" value={fa} options={faOptions(j.site)} onChange={setFa} />
        <DateSelect label="Work date" value={d} onChange={setD} />
        <SheetButtons submit="Save" onSubmit={submit} />
      </View>
    );
  });
}

/* ---------- job sheet (check submitted work) ---------- */

function detLine(a) {
  const d = a.det || {};
  const p = [];
  if (d.water) p.push(num(d.water) + ' L water');
  if (d.method) p.push(d.method);
  if (d.dur) p.push(d.dur + ' h');
  if (d.vol) p.push(d.vol + ' L spray volume');
  if (d.area) p.push(d.area + ' ac covered');
  if (d.plants) p.push(num(d.plants) + ' plants');
  if (d.other) p.push(d.other);
  if (d.hv) {
    const h = S.harvests.find(x => x.id === d.hv);
    if (h) p.push(`Harvest ${num(h.qty)} kg, ${num(h.acc)} accepted, grade ${h.grade} · ${h.st === 'Received' ? 'received in store' : 'waiting for store receipt'}`);
  }
  return p.join(' · ');
}

/** Label and value pairs. rows: [[label, value]] */
function Facts({rows}) {
  return (
    <View style={{marginTop: 8, gap: 6}}>
      {rows.map(([label, value]) => (
        <Row key={label} gap={10} style={{alignItems: 'flex-start'}}>
          <T size={13} mute style={{width: 100}}>{label}</T>
          <View style={{flex: 1}}>{typeof value === 'string' ? <T size={13.5}>{value}</T> : value}</View>
        </Row>
      ))}
    </View>
  );
}

/** Plan vs actual grid. rows: [{label, plan, actual, tone}] */
function Compare({rows}) {
  const line = (key, label, plan, actual, tone, head) => (
    <Row key={key} gap={8} style={{alignItems: 'flex-start', paddingVertical: 4}}>
      <T size={12.5} mute style={{flex: 1}}>{label}</T>
      <T size={head ? 11 : 13} mute={head} weight={head ? 'bold' : 'regular'} style={{flex: 1}}>{plan}</T>
      <CompareValue tone={tone} head={head}>{actual}</CompareValue>
    </Row>
  );
  return (
    <Card flat>
      {line('head', '', 'Plan', 'Actual', undefined, true)}
      {rows.map(r => line(r.label, r.label, r.plan, r.actual, r.tone))}
    </Card>
  );
}
function CompareValue({children, tone, head}) {
  const c = useColors();
  return (
    <T size={head ? 11 : 13} mute={head} weight={head || tone ? 'bold' : 'regular'} color={tone ? c[tone] : undefined} style={{flex: 1}}>
      {children}
    </T>
  );
}

function Evidence({a, fence}) {
  return (
    <>
      <Heading>Evidence</Heading>
      <Card flat>
        <Row gap={10}>
          <View style={{flex: 1}}>
            {a.gps ? (
              <>
                <T weight="bold">{a.gps.lat}, {a.gps.lng}</T>
                <T size={12} mute>±{a.gps.acc} m · {num(a.dist)} m from site centre (fence {fence} m) · {ft(a.at)}</T>
              </>
            ) : <T weight="bold">No GPS fix</T>}
          </View>
          <Badge label={a.inside ? 'Inside' : 'Outside'} tone={a.inside ? 'ok' : 'bad'} />
        </Row>
        {a.gps ? (
          <Button title="Open in Maps ↗" variant="ghost" size="sm" style={{alignSelf: 'flex-start', paddingHorizontal: 0, marginTop: 4}}
            onPress={() => Linking.openURL(`https://www.google.com/maps?q=${a.gps.lat},${a.gps.lng}`).catch(() => toast('Could not open Maps', 'bad'))} />
        ) : null}
      </Card>
      {!a.inside ? <Note tone={a.ok ? 'warn' : 'bad'}>{a.ok ? 'Exception authorized' : 'Not authorized'} · {a.exc || 'no reason given'}</Note> : null}
      {a.photo ? <Photo uri={a.photo} /> : <T size={12.5} mute>No photo attached</T>}
      {detLine(a) ? <T size={12.5} mute style={{marginTop: 8}}>{detLine(a)}</T> : null}
      {a.notes ? <View style={{marginTop: 8}}><Note tone="info">{a.notes}</Note></View> : null}
    </>
  );
}

function JobDetail({id}) {
  useDB();
  const j = job(id);
  const o = j.op && opOf(j.op);
  const a = actOf(j);
  const m = j.mr && mrOf(j.mr);
  const s = site(j.site);
  const last = j.h[j.h.length - 1];
  const rejected = j.st === 'Rejected';
  const crewHours = a ? sum(a.crew, c => c.h) : 0;
  const crewCost = a ? sum(a.crew, c => allocCost({d: a.d, w: c.w, hrs: c.h})) : 0;
  const tx = m && m.tx && S.txns.find(t => t.id === m.tx);
  const used = a ? a.det.used : null;
  const planned = j.mat ? j.mat.qty : null;
  const diff = used != null && planned ? pct(used - planned, planned) : null;

  const facts = [
    ['Job', <Row><T size={13.5}>{j.id}</T><Badge label={j.prio} /></Row>],
    ['Work', `${AICON[j.act]} ${j.act} · ${j.title}`],
    ['Block', where(j.site, j.unit)],
    ['Date', fdw(j.d)],
    ['Associate', `${usr(j.fa).name} · crew of ${j.crew}`],
    o ? ['From protocol', `D${o.day >= 0 ? '+' : ''}${o.day} ${tpl(prg(o.prog).tpl).name}`] : ['Source', 'Extra job (not in protocol)'],
  ];
  if (j.inst) facts.push(['Instructions', j.inst]);

  const actions = [];
  if (a && !a.inside && !a.ok) actions.push(['Authorize GPS', 'soft', () => authorizeGps(j)]);
  if (j.st === 'Submitted') {
    actions.push(['Send back', 'bad', () => sendBackSheet(j)]);
    actions.push(['Approve', 'primary', () => approveJob(j)]);
  }
  if (j.st === 'Assigned' || j.st === 'Accepted') actions.push(['Reassign', 'soft', () => reassignSheet(j)]);

  return (
    <View>
      <Stepper steps={JST} current={rejected ? 'In Progress' : j.st} rejected={rejected} />
      {rejected ? <Note tone="bad">Sent back: {last.note}</Note> : null}
      <Facts rows={facts} />

      {j.mat ? (
        <>
          <Heading>Material</Heading>
          <Table
            head={['Item', 'Planned', 'Issued', 'Used']}
            widths={[118, 72, 72, 66]}
            rows={[[
              prod(j.mat.p).name,
              fq(j.mat.qty, j.mat.p),
              m && m.st === 'Issued' ? fq(m.iss, m.p) : m ? m.st : 'Not requested',
              used != null ? fq(used, j.mat.p) : '—',
            ]]}
          />
          {tx ? <T size={12} mute style={{marginTop: 6}}>Charged at FIFO cost {inr(tx.cost)}{m.ret ? ` · ${fq(m.ret, m.p)} returned to store` : ''}</T> : null}
        </>
      ) : null}

      {a ? (
        <>
          <Heading>Plan vs actual</Heading>
          <Compare
            rows={[
              {label: 'Date', plan: fd(j.d), actual: fd(a.d), tone: j.d === a.d ? undefined : 'warn'},
              {label: 'Crew', plan: String(j.crew), actual: `${a.crew.length} · ${crewHours} h`, tone: a.crew.length >= j.crew ? undefined : 'warn'},
              ...(j.mat ? [{
                label: prod(j.mat.p).name,
                plan: fq(planned, j.mat.p),
                actual: used != null ? fq(used, j.mat.p) + (diff ? ` (${diff > 0 ? '+' : ''}${diff}%)` : '') : 'not recorded',
                tone: diff != null && Math.abs(diff) > 10 ? 'bad' : undefined,
              }] : []),
              {label: 'Location', plan: `Inside ${s.radius} m`, actual: a.inside ? 'Inside' : `Outside · ${num(a.dist)} m`, tone: a.inside ? 'ok' : 'bad'},
              {label: 'Photo', plan: 'Required', actual: a.photo ? 'Attached' : 'Missing', tone: a.photo ? 'ok' : 'warn'},
            ]}
          />
          <Heading>Crew · {a.crew.length} workers · {crewHours} hours · {inr(crewCost)}</Heading>
          <T size={13}>{a.crew.map(c => `${lab(c.w).name} ${c.h} h`).join(' · ') || 'No crew recorded'}</T>
          <Evidence a={a} fence={s.radius} />
        </>
      ) : null}

      <Heading>History</Heading>
      {j.h.slice().reverse().map((x, i) => (
        <Row key={i} style={{paddingVertical: 3, alignItems: 'flex-start'}}>
          <Badge label={x.st} />
          <T size={12.5} mute style={{flex: 1}}>{x.by} · {ft(x.at)}{x.note ? ' · ' + x.note : ''}</T>
        </Row>
      ))}

      {actions.length ? (
        <Row wrap style={{marginTop: 16}}>
          {actions.map(([title, variant, onPress]) => (
            <Button key={title} title={title} variant={variant} size="lg" onPress={onPress} style={{flexGrow: 1}} />
          ))}
        </Row>
      ) : null}
    </View>
  );
}

function openJob(id) {
  const j = job(id);
  openSheet(j.id + ' · ' + j.act, function JobSheet() {
    return <JobDetail id={id} />;
  });
}

/* ---------- shared screen pieces ---------- */

function SiteChips() {
  const ss = scopeSites();
  if (ss.length < 2) return null;
  const value = ss.some(s => s.id === U.s_site) ? U.s_site : 'all';
  return (
    <Chips
      options={[['all', 'All my sites'], ...ss.map(s => [s.id, s.name])]}
      value={value}
      onChange={v => { U.s_site = v; refresh(); }}
    />
  );
}

function AdvisoryCard({sids}) {
  const a = S.advisories.find(x => x.sites.some(s => sids.has(s)) && x.d >= dAdd(TODAY, -7));
  if (!a) return null;
  return (
    <Note tone={a.sev === 'High' ? 'warn' : 'info'}>
      <T size={13.5} weight="bold">{a.title}</T> · {a.by}, {fd(a.d)}{'\n'}{a.body}
    </Note>
  );
}

function JobRow({j, last}) {
  const m = j.mr && mrOf(j.mr);
  return (
    <ListItem
      icon={AICON[j.act]}
      title={`${j.act} · ${where(j.site, j.unit)}`}
      sub={j.title}
      last={last}
      onPress={() => openJob(j.id)}
      right={
        <>
          <Badge label={j.st} />
          {j.prio !== 'Normal' ? <Badge label={j.prio} /> : null}
        </>
      }>
      <T size={12.5} mute>{j.id} · {usr(j.fa).name}{m ? ' · material ' + m.st.toLowerCase() : ''}</T>
    </ListItem>
  );
}

function JobCard({jobs, empty}) {
  return (
    <Card>
      {jobs.length ? jobs.map((j, i) => <JobRow key={j.id} j={j} last={i === jobs.length - 1} />) : <Empty>{empty}</Empty>}
    </Card>
  );
}

const ExtraJobButton = () => <Button title="+ Extra job" size="lg" onPress={extraJobSheet} style={{marginBottom: 12}} />;

/* ---------- Today ---------- */

function OpRow({o, last}) {
  const c = useColors();
  const fa = faFor(o);
  return (
    <ListItem
      icon={AICON[o.act]}
      title={`${o.act} · ${where(o.site, o.unit)}`}
      sub={o.title + (o.qty ? ' · ' + fq(o.qty, o.p) : '')}
      last={last}>
      <Row>
        <T size={12.5} mute>{fd(o.d)}</T>
        {o.d < TODAY ? <Badge label={rel(o.d)} tone="bad" /> : null}
      </Row>
      <Row style={{marginTop: 8}}>
        {fa ? <Button title={'→ ' + first(fa.name)} onPress={() => quickAssign(o.id)} style={{flex: 1}} /> : null}
        <Pressable
          accessibilityLabel="Choose associate and details"
          onPress={() => assignSheet([o])}
          style={{minWidth: 52, alignSelf: 'stretch', minHeight: 42, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: c.accSoft}}>
          <Icon name="more" color={c.acc} />
        </Pressable>
      </Row>
    </ListItem>
  );
}

function Today() {
  const sids = svSids();
  const ops = S.ops.filter(o => sids.has(o.site) && !o.hist && !o.skip && !o.job && o.d >= dAdd(TODAY, -21) && o.d <= dAdd(TODAY, 3));
  const js = svJobs();
  const workers = S.labour.filter(l => sids.has(l.site));
  const att = workers.map(l => attOf(TODAY, l.id));
  const submitted = js.filter(j => j.st === 'Submitted').length;
  const unmarked = att.filter(a => !a).length;
  const groups = [
    ['Missed · overdue', o => o.d < TODAY, 'bad'],
    ['Today', o => o.d === TODAY, 'warn'],
    ['Tomorrow', o => o.d === dAdd(TODAY, 1)],
    [fdw(dAdd(TODAY, 2)), o => o.d === dAdd(TODAY, 2)],
    [fdw(dAdd(TODAY, 3)), o => o.d === dAdd(TODAY, 3)],
  ];
  const live = js.filter(j => j.d === TODAY).sort((a, b) => JST.indexOf(a.st) - JST.indexOf(b.st));
  const c = useColors();

  return (
    <Screen>
      <ExtraJobButton />
      <SiteChips />
      <AdvisoryCard sids={sids} />
      <KPIs
        columns={3}
        items={[
          {label: 'Due today', value: S.ops.filter(o => sids.has(o.site) && o.d === TODAY && !o.skip).length, sub: 'from crop protocols'},
          {label: 'Not assigned', value: ops.length, sub: 'next 3 days and overdue', tone: ops.some(o => o.d <= TODAY) ? 'warn' : undefined},
          {label: 'In the field', value: js.filter(j => j.st === 'Accepted' || j.st === 'In Progress').length, sub: 'accepted or in progress'},
          {label: 'To verify', value: submitted, sub: 'submitted by associates', tone: submitted ? 'warn' : undefined},
          {
            label: 'Crew present',
            value: `${att.filter(a => a && a.st !== 'A').length} / ${workers.length}`,
            sub: unmarked ? unmarked + ' not marked yet' : 'all marked',
            tone: unmarked ? 'warn' : undefined,
          },
        ]}
      />

      {groups.map(([label, match, tone]) => {
        const g = ops.filter(match);
        if (!g.length) return null;
        return (
          <View key={label}>
            <Heading right={<Button title="Assign all to block associates" variant="soft" size="sm" onPress={() => assignAll(g.map(o => o.id))} />}>
              <T size={12} weight="bold" color={tone ? c[tone] : c.mute}>{label} · {g.length}</T>
            </Heading>
            <Card>
              {g.map((o, i) => <OpRow key={o.id} o={o} last={i === g.length - 1} />)}
            </Card>
          </View>
        );
      })}

      {!ops.length ? (
        <Card style={{alignItems: 'center', gap: 8, paddingVertical: 22}}>
          <Icon name="check" size={34} color={c.acc} />
          <T weight="bold" center>Everything is assigned</T>
          <T size={12.5} mute center>Every scheduled operation for the next 3 days has a job. New operations appear here as the program manager publishes them.</T>
          <Button title="+ Extra job" variant="soft" size="sm" onPress={extraJobSheet} />
        </Card>
      ) : null}

      <Heading>Today's jobs · {live.length}</Heading>
      <JobCard jobs={live} empty="No jobs today" />
    </Screen>
  );
}

/* ---------- Job board ---------- */

function BoardCard({j}) {
  const m = j.mr && mrOf(j.mr);
  return (
    <Card onPress={() => openJob(j.id)}>
      <T weight="semi">{AICON[j.act]} {j.act} · {where(j.site, j.unit)}</T>
      <T size={12.5} mute>{j.title}</T>
      <Row style={{justifyContent: 'space-between', marginTop: 8}}>
        <T size={12.5} mute style={{flex: 1}}>{first(usr(j.fa).name)} · {rel(j.d)}</T>
        {m ? <Badge label={m.st} /> : null}
      </Row>
    </Card>
  );
}

function Board() {
  const [col, setCol] = useState('Assigned');
  const wide = useWindowDimensions().width >= 900;
  const fas = [...new Set(scopeSites().flatMap(s => fasOf(s.id)))];
  const fa = fas.some(u => u.id === U.s_fa) ? U.s_fa : 'all';
  const js = svJobs().filter(j => (fa === 'all' || j.fa === fa) && (j.st !== 'Approved' || j.d >= dAdd(TODAY, -2)));
  const jobsIn = c => js.filter(j => j.st === c).sort((a, b) => (a.d < b.d ? -1 : 1));
  const column = c => {
    const cj = jobsIn(c);
    return cj.length ? cj.map(j => <BoardCard key={j.id} j={j} />) : <T size={12.5} mute style={{padding: 8}}>None</T>;
  };

  return (
    <Screen>
      <ExtraJobButton />
      <SiteChips />
      <Chips options={[['all', 'Everyone'], ...fas.map(u => [u.id, first(u.name)])]} value={fa} onChange={v => { U.s_fa = v; refresh(); }} />
      {wide ? (
        <ScrollView horizontal contentContainerStyle={{gap: 10}}>
          {BOARD_COLS.map(c => (
            <View key={c} style={{width: 240}}>
              <Row style={{marginBottom: 8}}>
                <T weight="bold">{c}</T>
                <Badge label={String(jobsIn(c).length)} tone={TONE[c] || 'mute'} />
              </Row>
              {column(c)}
            </View>
          ))}
        </ScrollView>
      ) : (
        <>
          <Chips options={BOARD_COLS.map(c => [c, `${c}  ${jobsIn(c).length}`])} value={col} onChange={setCol} />
          {column(col)}
        </>
      )}
      <T size={12} mute style={{marginTop: 8}}>
        Approved jobs from the last 3 days are shown. On a phone, pick a column above; on a wide screen all columns are side by side.
      </T>
    </Screen>
  );
}

/* ---------- Verify ---------- */

function Verify() {
  const sids = svSids();
  const js = svJobs().filter(j => j.st === 'Submitted');
  const off = S.acts.filter(a => sids.has(a.site) && !a.inside && !a.ok);
  const shown = off.slice(0, 20);
  return (
    <Screen>
      <SiteChips />
      <Note tone="acc">
        Check each submission against the plan: crew hours, material used, GPS position and photo. GPS shows where the phone reported it was, so treat it as evidence, not proof.
      </Note>
      <Heading>Waiting for approval · {js.length}</Heading>
      <JobCard jobs={js} empty="Nothing to verify" />
      <Heading>Outside the site boundary · {off.length}</Heading>
      <Card>
        {shown.length ? shown.map((a, i) => (
          <ListItem
            key={a.id}
            icon="map"
            title={`${a.act} · ${where(a.site, a.unit)}`}
            sub={`${num(a.dist)} m from site centre · ${a.exc || 'No reason given'} · ${fd(a.d)} · ${a.by}`}
            right={<Badge label="Not authorized" tone="bad" />}
            last={i === shown.length - 1}
            onPress={() => openJob(a.job)}
          />
        )) : <Empty>None</Empty>}
      </Card>
    </Screen>
  );
}

/* ---------- Crews ---------- */

function CrewCard({fa, d}) {
  const c = useColors();
  const [open, setOpen] = useState(false);
  const ls = S.labour.filter(l => l.fa === fa.id);
  const at = ls.map(l => ({l, a: attOf(d, l.id)}));
  const cost = sum(at, x => dayCost(x.a));
  const available = sum(at, x => availH(x.a));
  const used = sum(ls, l => hrsUsed(d, l.id));
  const unmarked = at.filter(x => !x.a).length;
  return (
    <Card>
      <Row gap={10}>
        <View style={{flex: 1}}>
          <T weight="bold">{fa.name}</T>
          <T size={12.5} mute>{fa.title}</T>
        </View>
        <View style={{alignItems: 'flex-end'}}>
          <T size={20} weight="bold">{at.filter(x => x.a && x.a.st !== 'A').length}/{ls.length}</T>
          <T size={11} mute>present</T>
        </View>
      </Row>
      <Facts rows={[['Attendance cost', inr(cost)], ['Hours on jobs', `${used} of ${available} available`]]} />
      <View accessibilityLabel="Hours allocated" style={{height: 7, borderRadius: 4, backgroundColor: c.sunk, marginTop: 8, overflow: 'hidden'}}>
        <View style={{height: 7, width: `${available ? Math.min(100, (used / available) * 100) : 0}%`, backgroundColor: c.acc}} />
      </View>
      {unmarked ? <View style={{marginTop: 10}}><Note tone="warn">{unmarked} workers not marked yet</Note></View> : null}
      <Button title={open ? 'Hide workers' : 'Show workers'} variant="ghost" onPress={() => setOpen(!open)} style={{marginTop: 6}} />
      {open ? at.map(({l, a}, i) => {
        const al = S.alloc.filter(x => x.d === d && x.w === l.id);
        return (
          <ListItem
            key={l.id}
            title={l.name}
            sub={al.map(x => `${x.act} ${uLabel(x.unit)} ${x.hrs} h`).join(' · ') || 'No job hours'}
            last={i === at.length - 1}
            right={
              <>
                {a ? (
                  <Badge label={a.st === 'P' ? 'Present' : a.st === 'H' ? 'Half day' : 'Absent'} tone={a.st === 'P' ? 'ok' : a.st === 'H' ? 'warn' : 'bad'} />
                ) : <Badge label="Not marked" />}
                {a ? <T size={12} mute>{inr(dayCost(a))}</T> : null}
              </>
            }>
            <Badge label={l.type} />
          </ListItem>
        );
      }) : null}
    </Card>
  );
}

function Crew() {
  const [d, setD] = useState(TODAY);
  const fas = [...new Set([...svSids()].flatMap(s => fasOf(s)))];
  return (
    <Screen>
      <SiteChips />
      <View style={{marginTop: -10, marginBottom: 12}}>
        <DateSelect label="Day" value={d} onChange={setD} days={60} step={-1} />
      </View>
      <Note tone="acc">
        Associates mark attendance and record crew hours on each job. Attendance cost is counted once per worker-day; job hours only split it across the work.
      </Note>
      {fas.map(fa => <CrewCard key={fa.id} fa={fa} d={d} />)}
    </Screen>
  );
}

/* ---------- Material ---------- */

function Requests() {
  const sids = svSids();
  const ms = S.mrs.filter(m => sids.has(m.site)).slice(0, 40);
  return (
    <Card>
      {ms.length ? ms.map((m, i) => {
        const j = job(m.job);
        return (
          <ListItem
            key={m.id}
            title={`${fq(m.qty, m.p)} ${prod(m.p).name}`}
            sub={`${m.id} · ${where(m.site, j.unit)} · ${m.by} · ${ft(m.at)}`}
            right={<Badge label={m.st} />}
            last={i === ms.length - 1}
            onPress={() => openJob(j.id)}>
            {m.st === 'Issued' ? (
              <T size={12.5} mute>Issued {fq(m.iss, m.p)} from {whs(m.w).name} by {m.issuedBy}{m.ret ? ` · ${fq(m.ret, m.p)} returned` : ''}</T>
            ) : null}
          </ListItem>
        );
      }) : <Empty>No material requests</Empty>}
    </Card>
  );
}

function PlannedVsUsed() {
  const c = useColors();
  const js = svJobs().filter(j => j.mat && j.log && j.d >= dAdd(TODAY, -14));
  const rows = js.map(j => {
    const used = actOf(j).det.used;
    const diff = used != null ? pct(used - j.mat.qty, j.mat.qty) : null;
    const cell = (key, children) => <Pressable key={key} onPress={() => openJob(j.id)}>{children}</Pressable>;
    return [
      cell('job', <><T size={13} weight="semi">{where(j.site, j.unit)}</T><T size={11.5} mute>{fd(j.d)}</T></>),
      cell('input', <T size={13}>{prod(j.mat.p).name}</T>),
      cell('plan', <T size={13}>{fq(j.mat.qty, j.mat.p)}</T>),
      cell('used', <T size={13}>{used != null ? fq(used, j.mat.p) : '—'}</T>),
      cell('diff', diff == null || diff === 0
        ? <T size={13}>{diff === 0 ? '0%' : '—'}</T>
        : <T size={13} weight="bold" color={Math.abs(diff) > 10 ? c.bad : c.warn}>{diff > 0 ? '+' : ''}{diff}%</T>),
    ];
  });
  return (
    <Card>
      {js.length
        ? <Table head={['Job', 'Input', 'Plan', 'Used', 'Diff']} widths={[118, 110, 72, 72, 56]} rows={rows} />
        : <Empty>No material jobs in the last 14 days</Empty>}
    </Card>
  );
}

function Materials() {
  const [mode, setMode] = useState('req');
  return (
    <Screen>
      <SiteChips />
      <Segmented options={[['req', 'Requests'], ['use', 'Planned vs used']]} value={mode} onChange={setMode} />
      {mode === 'req' ? <Requests /> : <PlannedVsUsed />}
    </Screen>
  );
}

export default {
  name: 'Field Control',
  sub: () => scopeSites().map(s => s.name.split(' ')[0]).join(' · ') + ' · ' + fdw(TODAY),
  tabs: [
    {key: 'today', title: 'Today', icon: 'clip', Component: Today},
    {key: 'board', title: 'Job board', icon: 'list', Component: Board},
    {key: 'verify', title: 'Verify', icon: 'check', badge: () => svJobs().filter(j => j.st === 'Submitted').length, Component: Verify},
    {key: 'crew', title: 'Crews', icon: 'users', Component: Crew},
    {key: 'materials', title: 'Material', icon: 'box', Component: Materials},
  ],
  details: {},
};
