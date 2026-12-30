// Field Mate: the field associate's large-button phone app, in English and Telugu.
import React, {useState} from 'react';
import {Pressable, View} from 'react-native';
import {
  S, T as TODAY, AICON, TE, TONE, dAdd, fd, fdw, ft, rel, nowS, num, r6, sum, first, hav,
  unit, site, job, prod, lab, opOf, mrOf, whs, where, sName, siteStore, me, myName,
  onHand, fq, audit, attOf, availH, hrsUsed, jobStep, requestMR, returnToStore, mkHarvest,
} from '../core/engine';
import {commit, useDB} from '../store';
import {getLocation, speak, takePhoto} from '../native';
import {
  Screen, Card, Heading, KPIs, Badge, ListItem, Button, Input, Select, Check, Note, Empty, Photo,
  Row, T, useColors, openSheet, closeSheet, toast, Icon,
} from '../ui';

/* ---------- language ---------- */
const tr = (en, te) => (S.lang === 'te' ? te : en);
const actName = act => tr(act, TE[act]);

const STATUS = {
  Assigned: ['New', 'కొత్త'],
  Accepted: ['Accepted', 'అంగీకరించారు'],
  'In Progress': ['In progress', 'జరుగుతోంది'],
  Submitted: ['Submitted', 'సమర్పించారు'],
  Approved: ['Approved', 'ఆమోదం'],
  Rejected: ['Sent back', 'తిరిగి పంపారు'],
};
const StatusBadge = ({st}) => <Badge label={STATUS[st] ? tr(...STATUS[st]) : st} tone={TONE[st] || 'mute'} />;

/* ---------- data helpers ---------- */
const PRIO = {Urgent: 0, High: 1, Normal: 2, Low: 3};
const ORDER = {Rejected: 0, 'In Progress': 1, Accepted: 2, Assigned: 3};
const EXCUSES = ['Weak GPS signal', 'Phone location turned off', 'Working on adjoining plot', 'Recording later from office', 'Other · supervisor informed'];
const GRADES = ['A', 'B', 'C'].map(g => [g, 'Grade ' + g]);

const myJobs = () => S.jobs.filter(j => j.fa === me().id);
const myCrew = () => S.labour.filter(l => l.fa === me().id);
const mrFor = j => j.mr && mrOf(j.mr);
const lastStep = j => j.h[j.h.length - 1];
const actOf = j => j.log && S.acts.find(x => x.id === j.log);

/* ---------- actions ---------- */
function acceptJob(j) {
  jobStep(j, 'Accepted', myName());
  audit('Job accepted', j.id, j.act + ' · ' + where(j.site, j.unit));
  commit();
  toast(tr('Job accepted', 'అంగీకరించారు'));
}

function startWork(j) {
  if (!myCrew().some(l => attOf(TODAY, l.id))) return toast(tr('Mark crew attendance first', 'ముందు హాజరు వేయండి'), 'bad');
  jobStep(j, 'In Progress', myName());
  audit('Work started', j.id, '');
  commit();
}

function markAttendance(w, st) {
  let a = attOf(TODAY, w);
  const used = hrsUsed(TODAY, w);
  const cap = st === 'P' ? 8 : st === 'H' ? 4 : 0;
  if (used > cap) return toast(lab(w).name + ' already has ' + used + ' h on jobs today', 'bad');
  if (!a) {
    a = {d: TODAY, w, st, by: myName()};
    S.att.push(a);
  } else {
    a.st = st;
    a.by = myName();
  }
  audit('Attendance', lab(w).name, fd(TODAY) + ' → ' + st);
  commit();
}

function markAllPresent() {
  let n = 0;
  myCrew().forEach(l => {
    if (!attOf(TODAY, l.id)) {
      S.att.push({d: TODAY, w: l.id, st: 'P', by: myName()});
      n++;
    }
  });
  if (n) audit('Attendance', n + ' workers', 'Marked present');
  commit();
  toast(n ? n + ' marked present' : 'Everyone is already marked');
}

/* ---------- sheets ---------- */
function BigSheetButtons({submit, onSubmit}) {
  return (
    <View style={{marginTop: 16, gap: 8}}>
      <Button size="lg" title={submit} onPress={onSubmit} />
      <Button size="lg" variant="soft" title="Cancel" onPress={closeSheet} />
    </View>
  );
}

function requestSheet(j) {
  openSheet(tr('Request material', 'సామగ్రి'), function RequestBody() {
    useDB();
    const [qty, setQty] = useState(String(j.mat.qty));
    const w = siteStore(j.site);
    const have = onHand(j.mat.p, w);
    const send = () => {
      const q = +qty;
      if (!(q > 0)) return toast('Enter a quantity', 'bad');
      const old = mrFor(j);
      if (old && old.st === 'Rejected') old.st = 'Replaced';
      const m = requestMR(j, q, myName());
      audit('Material requested', m.id, fq(q, j.mat.p) + ' ' + prod(j.mat.p).name + ' · ' + j.id);
      commit();
      closeSheet();
      toast(tr('Request sent to store', 'స్టోర్‌కు పంపారు'));
    };
    return (
      <View>
        <ListItem last icon="box" title={prod(j.mat.p).name} sub={`${where(j.site, j.unit)} · ${tr('planned', 'కావాల్సినది')} ${fq(j.mat.qty, j.mat.p)}`} />
        <Input label={`${tr('Quantity', 'పరిమాణం')} (${prod(j.mat.p).uom})`} value={qty} onChangeText={setQty} keyboardType="decimal-pad" />
        <T size={12.5} mute style={{marginTop: 8}}>
          {tr(`Goes to ${whs(w).name} (${fq(have, j.mat.p)} in stock).`, `${whs(w).name} కు వెళుతుంది (${fq(have, j.mat.p)} నిల్వ).`)}
        </T>
        <BigSheetButtons submit={tr('Send request', 'అభ్యర్థన పంపు')} onSubmit={send} />
      </View>
    );
  });
}

function harvestSheet() {
  const units = S.units.filter(u => u.fa === me().id && !u.to);
  if (!units.length) return toast('No blocks assigned to you', 'bad');
  openSheet(tr('Record harvest', 'కోత'), function HarvestBody() {
    const [f, setF] = useState({unit: units[0].id, q: '', a: '', g: 'A', c: ''});
    const set = key => value => setF(prev => ({...prev, [key]: value}));
    const send = () => {
      const q = +f.q;
      const a = f.a === '' ? q : +f.a;
      if (!(q > 0) || !(a <= q)) return toast('Check harvested and accepted kilograms', 'bad');
      const u = unit(f.unit);
      const h = mkHarvest({d: TODAY, site: u.site, unit: u.id, qty: q, acc: a, grade: f.g, crates: +f.c || 0, by: myName()});
      audit('Harvest recorded', h.id, num(q) + ' kg ' + u.crop + ' · ' + where(u.site, u.id));
      commit();
      closeSheet();
      toast('Harvest sent to ' + whs(h.w).name + ' for weighing');
    };
    return (
      <View>
        <Select label={tr('Block', 'బ్లాక్')} value={f.unit} onChange={set('unit')} options={units.map(u => [u.id, where(u.site, u.id) + ' · ' + u.crop])} />
        <Input label={tr('Harvested kg', 'కోత కిలోలు')} value={f.q} onChangeText={set('q')} keyboardType="decimal-pad" />
        <Input label={tr('Accepted kg', 'మంచివి కిలోలు')} value={f.a} onChangeText={set('a')} keyboardType="decimal-pad" />
        <Select label={tr('Grade', 'గ్రేడ్')} value={f.g} onChange={set('g')} options={GRADES} />
        <Input label={tr('Crates', 'క్రేట్లు')} value={f.c} onChangeText={set('c')} keyboardType="number-pad" />
        <BigSheetButtons submit={tr('Send to store', 'స్టోర్‌కు పంపు')} onSubmit={send} />
      </View>
    );
  });
}

/* ---------- header language toggle ---------- */
function LanguageToggle() {
  useDB();
  return (
    <View style={{flexDirection: 'row', backgroundColor: '#ffffff24', borderRadius: 99, padding: 3}}>
      {[['en', 'EN'], ['te', 'తె']].map(([v, l]) => {
        const on = (S.lang || 'en') === v;
        return (
          <Pressable
            key={v}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityState={{selected: on}}
            onPress={() => {
              S.lang = v;
              commit();
            }}
            style={{minWidth: 48, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 99, backgroundColor: on ? '#fff' : 'transparent'}}>
            <T size={13} weight="bold" center color={on ? '#1d2822' : '#fff'}>{l}</T>
          </Pressable>
        );
      })}
    </View>
  );
}

/* ---------- shared pieces ---------- */
const Hello = ({title, over, sub}) => (
  <View style={{marginBottom: 14, marginHorizontal: 2}}>
    {over ? <T size={13} mute>{over}</T> : null}
    <T size={24} weight="bold">{title}</T>
    {sub ? <T size={13} mute>{sub}</T> : null}
  </View>
);

function JobHead({j, sub, extra, children, right}) {
  const c = useColors();
  return (
    <Row gap={12} style={{alignItems: 'flex-start'}}>
      <View style={{width: 48, height: 48, borderRadius: 14, backgroundColor: c.accSoft, alignItems: 'center', justifyContent: 'center'}}>
        <T size={24}>{AICON[j.act]}</T>
      </View>
      <View style={{flex: 1, minWidth: 0}}>
        <T size={18} weight="bold">{actName(j.act)}</T>
        <T size={13} mute>{sub}</T>
        {extra ? <T size={13} mute>{extra}</T> : null}
        {children}
      </View>
      <View style={{alignItems: 'flex-end', gap: 4}}>{right}</View>
    </Row>
  );
}

/** A tappable list of jobs inside one card. */
function JobList({jobs, sub, right, nav}) {
  return (
    <Card>
      {jobs.map((j, i) => (
        <ListItem
          key={j.id}
          last={i === jobs.length - 1}
          icon={AICON[j.act]}
          title={`${actName(j.act)} · ${where(j.site, j.unit)}`}
          sub={sub(j)}
          right={right(j)}
          onPress={() => nav.open('job', j.id)}
        />
      ))}
    </Card>
  );
}

function Pairs({rows}) {
  return rows.map(([k, v]) => (
    <Row key={k} style={{justifyContent: 'space-between', alignItems: 'flex-start', marginTop: 6}}>
      <T size={13.5} mute style={{flex: 1}}>{k}</T>
      <T size={13.5} weight="semi" style={{flex: 1.4, textAlign: 'right'}}>{v}</T>
    </Row>
  ));
}

/* ---------- Today ---------- */
function TodayJob({j, nav}) {
  const m = mrFor(j);
  const open = () => nav.open('job', j.id);
  const cta = {
    Assigned: [
      tr('Accept job', 'అంగీకరించు'),
      () => {
        acceptJob(j);
        open();
      },
    ],
    Accepted: [tr('Open job', 'పని చూడు'), open],
    'In Progress': [tr('Record the work', 'పని నమోదు'), open],
    Rejected: [tr('Fix and resubmit', 'సరిచేసి పంపు'), open],
  }[j.st];
  const material = j.mat
    ? `${fq(j.mat.qty, j.mat.p)} ${prod(j.mat.p).name}` +
      (m ? ' · ' + (m.st === 'Issued' ? tr('received from store', 'స్టోర్ నుండి వచ్చింది') : tr('requested from store', 'స్టోర్‌కు అడిగారు')) : '')
    : null;
  return (
    <Card>
      <Pressable onPress={open}>
        <JobHead
          j={j}
          sub={`${where(j.site, j.unit)} · ${j.title}`}
          extra={material}
          right={
            <>
              <StatusBadge st={j.st} />
              {j.prio !== 'Normal' ? <Badge label={j.prio} /> : null}
              {j.d < TODAY ? <Badge label={rel(j.d)} tone="bad" /> : null}
            </>
          }
        />
      </Pressable>
      {j.st === 'Rejected' ? (
        <View style={{marginTop: 10}}>
          <Note tone="bad">{lastStep(j).note}</Note>
        </View>
      ) : null}
      <Button size="lg" title={cta[0]} onPress={cta[1]} style={{marginTop: 12}} />
    </Card>
  );
}

function TodayScreen({nav}) {
  const c = useColors();
  const u = me();
  const js = myJobs();
  const cr = myCrew();
  const att = cr.map(l => attOf(TODAY, l.id));
  const marked = att.filter(Boolean).length;
  const pres = att.filter(a => a && a.st !== 'A').length;
  const pending = marked < cr.length;
  const now = js.filter(j => j.d <= TODAY && ORDER[j.st] != null).sort((a, b) => ORDER[a.st] - ORDER[b.st] || PRIO[a.prio] - PRIO[b.prio]);
  const wait = js.filter(j => j.st === 'Submitted');
  const next = js.filter(j => j.d > TODAY && j.st === 'Assigned').sort((a, b) => (a.d < b.d ? -1 : 1));
  const adv = S.advisories.find(a => a.sites.some(s => u.sites.includes(s)) && a.d >= dAdd(TODAY, -7));
  return (
    <Screen>
      <Hello over={fdw(TODAY)} title={tr('Namaste, ' + first(u.name), 'నమస్తే, ' + first(u.name))} sub={u.title} />
      <Card style={pending && {borderColor: c.warn}}>
        <Row gap={12}>
          <Icon name="users" size={30} color={c.acc} />
          <View style={{flex: 1}}>
            <T size={18} weight="bold">{tr('Crew attendance', 'కూలీల హాజరు')}</T>
            <T size={13} mute>
              {pending
                ? tr(`${marked} of ${cr.length} marked. Mark everyone before recording work.`, `${cr.length} లో ${marked} మంది హాజరు వేశారు. పని నమోదు చేసే ముందు అందరినీ వేయండి.`)
                : tr(`${pres} of ${cr.length} present today`, `ఈరోజు ${cr.length} లో ${pres} మంది హాజరు`)}
            </T>
          </View>
        </Row>
        <Button
          size="lg"
          variant={pending ? 'primary' : 'soft'}
          title={pending ? tr('Mark attendance', 'హాజరు వేయి') : tr('View crew', 'కూలీలను చూడు')}
          onPress={() => nav.tab('crew')}
          style={{marginTop: 12}}
        />
      </Card>
      {adv ? (
        <Note tone={adv.sev === 'High' ? 'warn' : 'info'}>
          <T weight="bold">{adv.title}</T>
          {'\n' + adv.body + '\n'}
          <T size={12} mute>{`${adv.by} · ${fd(adv.d)}`}</T>
        </Note>
      ) : null}
      <Heading right={<Badge label={String(now.length)} tone="acc" />}>{tr('Jobs for today', 'ఈరోజు పనులు')}</Heading>
      {now.length ? (
        now.map(j => <TodayJob key={j.id} j={j} nav={nav} />)
      ) : (
        <Card style={{alignItems: 'center', paddingVertical: 24}}>
          <Icon name="check" size={34} color={c.acc} />
          <T weight="bold" center style={{marginTop: 8}}>{tr('No jobs for today', 'ఈరోజు పనులు లేవు')}</T>
          <T size={13} mute center style={{marginTop: 4}}>{tr('Your supervisor assigns jobs from the crop schedule.', 'సూపర్‌వైజర్ పనులు కేటాయిస్తారు.')}</T>
        </Card>
      )}
      {wait.length ? (
        <>
          <Heading>{tr('Waiting for supervisor', 'సూపర్‌వైజర్ పరిశీలనలో')}</Heading>
          <JobList jobs={wait} nav={nav} sub={j => `${tr('Submitted', 'సమర్పించారు')} ${ft(lastStep(j).at)}`} right={() => <StatusBadge st="Submitted" />} />
        </>
      ) : null}
      {next.length ? (
        <>
          <Heading>{tr('Coming up', 'రాబోయే పనులు')}</Heading>
          <JobList jobs={next} nav={nav} sub={j => `${rel(j.d)} · ${j.title}`} right={() => '›'} />
        </>
      ) : null}
    </Screen>
  );
}

/* ---------- Job ---------- */
function Step({n, title, done, current, text, last}) {
  const c = useColors();
  return (
    <Row gap={12} style={{alignItems: 'flex-start', paddingVertical: 10, borderBottomWidth: last ? 0 : 1, borderColor: c.line}}>
      <View style={{width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: done ? c.acc : current ? c.accSoft : c.sunk, borderWidth: current ? 2 : 0, borderColor: c.acc}}>
        <T weight="bold" color={done ? c.accInk : current ? c.acc : c.mute}>{done ? '✓' : n}</T>
      </View>
      <View style={{flex: 1}}>
        <T size={16} weight="bold" mute={!done && !current}>{title}</T>
        <T size={13} mute style={{marginTop: 2}}>{text}</T>
      </View>
    </Row>
  );
}

function materialText(j, m) {
  if (!j.mat) return tr('No material needed for this job.', 'ఈ పనికి సామగ్రి అవసరం లేదు.');
  if (!m) {
    const planned = `${fq(j.mat.qty, j.mat.p)} ${prod(j.mat.p).name}`;
    return tr('Planned: ' + planned, 'కావాల్సినది: ' + planned);
  }
  if (m.st === 'Requested') {
    return tr(
      `Requested ${fq(m.qty, m.p)} at ${ft(m.at)}. Waiting for ${whs(m.w).name}.`,
      `${fq(m.qty, m.p)} అడిగారు (${ft(m.at)}). స్టోర్ కోసం వేచి ఉంది.`,
    );
  }
  if (m.st === 'Rejected') return tr('Store could not issue: ' + (m.note || ''), 'స్టోర్ ఇవ్వలేకపోయింది: ' + (m.note || ''));
  return tr(`Received ${fq(m.iss, m.p)} from ${whs(m.w).name} · ${ft(m.issuedAt)}`, `${fq(m.iss, m.p)} స్టోర్ నుండి వచ్చింది · ${ft(m.issuedAt)}`);
}

function readAloud(j) {
  const o = j.op && opOf(j.op);
  const lines = [
    actName(j.act),
    where(j.site, j.unit),
    j.title,
    j.inst,
    `${tr('Date', 'తేదీ')} ${fdw(j.d)}`,
    `${tr('Crew', 'కూలీలు')} ${j.crew} ${tr('workers', 'మంది')}`,
    `${tr('Supervisor', 'సూపర్‌వైజర్')} ${j.sv}`,
    o ? `${tr('Crop day', 'పంట రోజు')} ${o.day}` : '',
    j.st === 'Rejected' ? `${tr('Sent back by', 'తిరిగి పంపారు')} ${lastStep(j).by}. ${lastStep(j).note}` : '',
    materialText(j, mrFor(j)),
    STATUS[j.st] ? tr(...STATUS[j.st]) : j.st,
  ];
  speak(lines.filter(Boolean).join('. '), S.lang === 'te' ? 'te' : 'en');
}

function GpsBox({sid, gps, setGps, exc, setExc}) {
  const c = useColors();
  const [busy, setBusy] = useState(false);
  const s = site(sid);

  const place = (lat, lng, acc, src) => {
    const dist = hav(lat, lng, s.lat, s.lng);
    setGps({lat, lng, acc, src, dist, inside: dist <= s.radius});
  };
  const useDevice = async () => {
    setBusy(true);
    let p = null;
    try {
      p = await getLocation();
    } catch (e) {}
    setBusy(false);
    if (p) place(p.lat, p.lng, Math.round(p.acc), 'Device GPS');
    else setGps({src: 'unavailable'});
  };
  const [trial, setTrial] = useState(false);
  const demo = far => {
    const ang = Math.random() * 6.283;
    const r = far ? 1200 + Math.random() * 2500 : Math.random() * 260;
    place(s.lat + (r * Math.cos(ang)) / 111320, s.lng + (r * Math.sin(ang)) / (111320 * Math.cos((s.lat * Math.PI) / 180)), Math.round(4 + Math.random() * 14), 'Simulated position');
  };
  const reset = () => {
    setGps(null);
    setExc('');
  };
  const reason = <Select label={tr('Reason (required)', 'కారణం (తప్పనిసరి)')} value={exc} onChange={setExc} placeholder="…" options={EXCUSES.map(x => [x, x])} />;

  let body;
  if (busy) {
    body = <T size={13} mute>Getting your location…</T>;
  } else if (!gps) {
    body = (
      <View style={{gap: 8}}>
        <T size={13} mute>{`${tr('Site boundary', 'పొలం హద్దు')}: ${s.radius} m · ${s.name}`}</T>
        <Button size="lg" icon="map" title={tr('Use my location', 'నా స్థానం')} onPress={useDevice} />
        {trial ? (
          <>
            <Button size="lg" variant="soft" title="Simulate: inside the site" onPress={() => demo(false)} />
            <Button size="lg" variant="soft" title="Simulate: outside the site" onPress={() => demo(true)} />
          </>
        ) : (
          <Button variant="ghost" size="sm" title={tr('Trying this away from the farm?', 'పొలం బయట నుండి ప్రయత్నిస్తున్నారా?')} onPress={() => setTrial(true)} />
        )}
      </View>
    );
  } else if (gps.src === 'unavailable') {
    body = (
      <View>
        <Badge label="Location not available" tone="bad" />
        <T size={13} style={{marginTop: 6}}>{tr('The phone did not give a position.', 'ఫోన్ స్థానం ఇవ్వలేదు.')}</T>
        {reason}
        <Button size="lg" variant="ghost" title={tr('Try again', 'మళ్ళీ ప్రయత్నించు')} onPress={reset} />
      </View>
    );
  } else {
    body = (
      <View>
        <Row style={{justifyContent: 'space-between'}}>
          <View style={{flex: 1}}>
            <T weight="bold">{`${gps.lat.toFixed(5)}, ${gps.lng.toFixed(5)}`}</T>
            <T size={12.5} mute>{`±${gps.acc} m · ${num(gps.dist)} m ${tr('from site centre', 'పొలం మధ్య నుండి')}`}</T>
          </View>
          <Badge label={gps.inside ? 'Inside site' : 'Outside site'} tone={gps.inside ? 'ok' : 'bad'} />
        </Row>
        {gps.inside ? null : reason}
        <Button size="lg" variant="ghost" title={tr('Capture again', 'మళ్ళీ తీసుకో')} onPress={reset} />
      </View>
    );
  }
  return <View style={{backgroundColor: c.sunk, borderRadius: 12, padding: 12}}>{body}</View>;
}

/** Form state for "Record the work"; lives in the job screen so the footer can submit it. */
function useWorkForm(j) {
  const [form, setForm] = useState({crew: {}, hours: {}, det: {}, notes: '', exc: ''});
  const [gps, setGps] = useState(null);
  const [photo, setPhoto] = useState(null);

  const m = j && mrFor(j);
  const u = j && unit(j.unit);
  const present = j
    ? myCrew()
        .map(l => {
          const a = attOf(TODAY, l.id);
          return {l, a, rem: availH(a) - hrsUsed(TODAY, l.id)};
        })
        .filter(x => x.a && x.a.st !== 'A')
    : [];
  const crew = present.map((x, i) => ({
    ...x,
    on: x.rem > 0 && (form.crew[x.l.id] ?? i < j.crew),
    hrs: form.hours[x.l.id] ?? String(Math.min(x.rem, j.act === 'Watering' ? 2 : 4)),
  }));

  const defaults = !j
    ? {}
    : {
        Watering: {method: 'Drip', water: String(Math.round((u.area * 1100) / 100) * 100)},
        'Foliar Spray': {vol: String(Math.round(u.area * 170))},
        Weeding: {area: String(u.area)},
        Planting: {plants: ''},
        Harvest: {hq: '', ha: '', grade: 'A', crates: ''},
      }[j.act] || {};
  if (m && m.st === 'Issued') defaults.used = String(r6(m.iss - (m.ret || 0)));
  const det = {...defaults, ...form.det};

  const setIn = (group, key) => value => setForm(prev => ({...prev, [group]: {...prev[group], [key]: value}}));
  const set = key => value => setForm(prev => ({...prev, [key]: value}));

  return {m, crew, det, notes: form.notes, exc: form.exc, gps, setGps, photo, setPhoto, setIn, set};
}

function submitWork(j, f, nav) {
  const {gps: g, m, det: v} = f;
  if (!g) return toast(tr('Capture your location first', 'ముందు స్థానం తీసుకోండి'), 'bad');
  const needExc = g.src === 'unavailable' || !g.inside;
  if (needExc && !f.exc) return toast('Choose a reason for being outside the site', 'bad');
  const crewSel = f.crew.filter(x => x.on).map(x => ({w: x.l.id, h: +x.hrs || 0}));
  if (!crewSel.length) return toast('Tick the crew who did this job', 'bad');
  for (const c of crewSel) {
    const rem = availH(attOf(TODAY, c.w)) - hrsUsed(TODAY, c.w);
    if (c.h <= 0 || c.h > rem) return toast(lab(c.w).name + ' has only ' + rem + ' h free today', 'bad');
  }
  let used = null;
  if (m && m.st === 'Issued') {
    used = +v.used;
    const max = r6(m.iss - (m.ret || 0));
    if (!(used >= 0) || used > max) return toast('Used quantity must be between 0 and ' + fq(max, m.p), 'bad');
  }
  let qty = 0;
  let acc = 0;
  if (j.act === 'Harvest') {
    qty = +v.hq;
    acc = v.ha === '' ? qty : +v.ha;
    if (!(qty > 0)) return toast('Enter the harvested kilograms', 'bad');
    if (!(acc <= qty)) return toast('Accepted cannot be more than harvested', 'bad');
  }
  const det = {};
  ['method', 'water', 'vol', 'area', 'plants'].forEach(k => {
    if (v[k]) det[k] = isNaN(+v[k]) ? v[k] : +v[k];
  });
  if (used != null) det.used = used;
  const a = {
    id: 'AC' + ++S.seq,
    job: j.id,
    d: TODAY,
    at: nowS(),
    site: j.site,
    unit: j.unit,
    act: j.act,
    det,
    crew: crewSel,
    gps: g.src === 'unavailable' ? null : {lat: +g.lat.toFixed(6), lng: +g.lng.toFixed(6), acc: g.acc, src: g.src},
    dist: g.src === 'unavailable' ? null : Math.round(g.dist),
    inside: g.src !== 'unavailable' && g.inside,
    exc: needExc ? f.exc : null,
    ok: false,
    by: myName(),
    photo: f.photo,
    notes: f.notes,
  };
  crewSel.forEach(c => S.alloc.push({id: 'AL' + ++S.seq, d: TODAY, w: c.w, job: j.id, act: j.act, unit: j.unit, hrs: c.h}));
  if (m && used != null) {
    const left = r6(m.iss - (m.ret || 0) - used);
    if (left > 0) returnToStore(m, left, myName());
  }
  if (j.act === 'Harvest') {
    const h = mkHarvest({d: TODAY, site: j.site, unit: j.unit, qty, acc, grade: v.grade, crates: +v.crates || 0, by: myName(), job: j.id});
    det.hv = h.id;
  }
  S.acts.unshift(a);
  j.log = a.id;
  jobStep(j, 'Submitted', myName(), a.inside ? '' : 'Outside site: ' + a.exc);
  audit('Work submitted', j.id, j.act + ' · ' + where(j.site, j.unit) + ' · ' + crewSel.length + ' crew' + (a.inside ? '' : ' · OUTSIDE SITE'));
  commit();
  // Replace the job screen with the confirmation screen.
  nav.back();
  nav.open('done', j.id);
}

function WorkForm({j, f, nav}) {
  const c = useColors();
  const {m, det} = f;
  const field = key => ({value: det[key], onChangeText: f.setIn('det', key)});
  const capture = async () => {
    try {
      const uri = await takePhoto();
      if (uri) f.setPhoto(uri);
    } catch (e) {
      toast('Could not take a photo', 'bad');
    }
  };
  const label = text => <T size={14} weight="bold" style={{marginTop: 16, marginBottom: 6}}>{text}</T>;
  return (
    <Card>
      <T size={19} weight="bold">{tr('Record the work', 'పని నమోదు')}</T>
      {label(tr('Crew on this job · hours each', 'ఈ పనిలో కూలీలు · గంటలు'))}
      {f.crew.length ? (
        f.crew.map(x => (
          <Row key={x.l.id} style={{borderBottomWidth: 1, borderColor: c.line, paddingBottom: 6}}>
            <View style={{flex: 1}}>
              <Check
                label={x.l.name}
                sub={`${x.a.st === 'H' ? tr('Half day · ', 'సగం రోజు · ') : ''}${x.rem} h ${tr('free', 'ఖాళీ')}`}
                value={x.on}
                disabled={x.rem <= 0}
                onChange={f.setIn('crew', x.l.id)}
              />
            </View>
            <View style={{width: 76}}>
              <Input
                value={x.hrs}
                onChangeText={f.setIn('hours', x.l.id)}
                editable={x.rem > 0}
                keyboardType="decimal-pad"
                accessibilityLabel={'Hours for ' + x.l.name}
                style={{textAlign: 'center'}}
              />
            </View>
          </Row>
        ))
      ) : (
        <View>
          <Note tone="warn">{tr('Nobody is marked present today.', 'ఈరోజు ఎవరూ హాజరు వేయలేదు.')}</Note>
          <Button size="lg" variant="soft" title={tr('Mark attendance', 'హాజరు వేయి')} onPress={() => nav.tab('crew')} />
        </View>
      )}
      <T size={12.5} mute style={{marginTop: 8}}>{tr('Tick only the people who worked on this job. Hours cannot exceed their attendance.', 'ఈ పని చేసిన వారిని మాత్రమే టిక్ చేయండి.')}</T>

      {m && m.st === 'Issued' ? (
        <View>
          <Input label={`${prod(m.p).name} ${tr('used', 'వాడినది')} (${prod(m.p).uom})`} {...field('used')} keyboardType="decimal-pad" />
          <T size={12.5} mute style={{marginTop: 4}}>{tr('Anything not used goes back to the store automatically.', 'వాడనిది స్టోర్‌కు తిరిగి వెళుతుంది.')}</T>
        </View>
      ) : null}

      {j.act === 'Watering' ? (
        <View>
          <Select label={tr('Method', 'పద్ధతి')} value={det.method} onChange={f.setIn('det', 'method')} options={['Drip', 'Sprinkler', 'Flood', 'Hose'].map(x => [x, x])} />
          <Input label={tr('Water (litres)', 'నీరు (లీటర్లు)')} {...field('water')} keyboardType="number-pad" />
        </View>
      ) : null}
      {j.act === 'Foliar Spray' ? <Input label={tr('Spray volume (litres)', 'పిచికారీ ద్రావణం (లీటర్లు)')} {...field('vol')} keyboardType="number-pad" /> : null}
      {j.act === 'Weeding' ? <Input label={tr('Area covered (acres)', 'చేసిన విస్తీర్ణం (ఎకరాలు)')} {...field('area')} keyboardType="decimal-pad" /> : null}
      {j.act === 'Planting' ? <Input label={tr('Plants planted or replaced', 'నాటిన మొక్కలు')} {...field('plants')} keyboardType="number-pad" /> : null}
      {j.act === 'Harvest' ? (
        <View>
          <Input label={tr('Harvested kg', 'కోత కిలోలు')} {...field('hq')} keyboardType="decimal-pad" />
          <Input label={tr('Accepted kg', 'మంచివి కిలోలు')} {...field('ha')} keyboardType="decimal-pad" />
          <Select label={tr('Grade', 'గ్రేడ్')} value={det.grade} onChange={f.setIn('det', 'grade')} options={GRADES} />
          <Input label={tr('Crates', 'క్రేట్లు')} {...field('crates')} keyboardType="number-pad" />
          <T size={12.5} mute style={{marginTop: 4}}>{tr('The store confirms the weight on arrival.', 'స్టోర్‌లో తూకం నిర్ధారిస్తారు.')}</T>
        </View>
      ) : null}

      {label(tr('Photo', 'ఫోటో'))}
      <Photo uri={f.photo} />
      <Button size="lg" variant="soft" icon="camera" title={tr('Tap to take a photo', 'ఫోటో తీయడానికి నొక్కండి')} onPress={capture} style={{marginTop: f.photo ? 8 : 0}} />

      {label(tr('Location', 'స్థానం'))}
      <GpsBox sid={j.site} gps={f.gps} setGps={f.setGps} exc={f.exc} setExc={f.set('exc')} />

      <Input label={tr('Notes', 'గమనికలు')} value={f.notes} onChangeText={f.set('notes')} multiline />
    </Card>
  );
}

function jobFooter(j, m, f, nav) {
  const matOk = !j.mat || (m && m.st === 'Issued');
  const bar = (text, title, onPress, variant) => (
    <>
      <T size={12.5} mute center>{text}</T>
      <Button size="lg" variant={variant} title={title} onPress={onPress} />
    </>
  );
  const today = () => nav.tab('today');
  if (j.st === 'Assigned') return bar(tr('Step 1 of 4', 'దశ 1 / 4'), tr('Accept job', 'అంగీకరించు'), () => acceptJob(j));
  if (j.st === 'Accepted' && j.mat && (!m || m.st === 'Rejected')) return bar(tr('Step 2 of 4', 'దశ 2 / 4'), tr('Request material', 'సామగ్రి అడుగు'), () => requestSheet(j));
  if (j.st === 'Accepted' && !matOk) return bar(tr('Waiting for the store to issue material', 'స్టోర్ కోసం వేచి ఉంది'), tr('Today', 'ఈరోజు'), today, 'soft');
  if (j.st === 'Accepted') return bar(tr('Step 3 of 4', 'దశ 3 / 4'), tr('Start work', 'పని మొదలు'), () => startWork(j));
  if (['In Progress', 'Rejected'].includes(j.st)) return bar(tr('Step 4 of 4 · fill the form', 'దశ 4 / 4'), tr('Submit', 'సమర్పించు'), () => submitWork(j, f, nav));
  const sent = j.st === 'Submitted' ? tr('Sent to supervisor', 'సూపర్‌వైజర్‌కు పంపబడింది') : tr('Approved', 'ఆమోదించబడింది');
  return bar(sent, tr('Today', 'ఈరోజు'), today, 'soft');
}

function JobScreen({arg, nav}) {
  const j = job(arg);
  const f = useWorkForm(j);
  if (!j) return <Screen><Empty>Job not found</Empty></Screen>;

  const {m} = f;
  const st = j.st;
  const a = actOf(j);
  const o = j.op && opOf(j.op);
  const accepted = st !== 'Assigned';
  const started = ['In Progress', 'Submitted', 'Approved', 'Rejected'].includes(st);
  const matOk = !j.mat || (m && m.st === 'Issued');
  const acceptedStep = j.h.find(x => x.st === 'Accepted');
  const block = unit(j.unit);

  return (
    <Screen footer={jobFooter(j, m, f, nav)}>
      <Button size="lg" variant="soft" icon="voice" title={tr('Read aloud', 'వినండి')} onPress={() => readAloud(j)} style={{marginBottom: 12}} />
      <Card>
        <JobHead j={j} sub={`${where(j.site, j.unit)} · ${block.area} ac · ${block.crop}`} right={<StatusBadge st={st} />} />
        <T size={17} weight="semi" style={{marginTop: 12, marginBottom: j.inst ? 10 : 4}}>{j.title}</T>
        {j.inst ? <Note>{j.inst}</Note> : null}
        <Pairs
          rows={[
            [tr('Date', 'తేదీ'), fdw(j.d)],
            [tr('Crew', 'కూలీలు'), `${j.crew} ${tr('workers', 'మంది')}`],
            [tr('Supervisor', 'సూపర్‌వైజర్'), j.sv],
            ...(o ? [[tr('Crop day', 'పంట రోజు'), `${tr('Day', 'రోజు')} ${o.day}`]] : []),
          ]}
        />
      </Card>
      {st === 'Rejected' ? (
        <Note tone="bad">
          <T weight="bold">{`${tr('Sent back by', 'తిరిగి పంపారు')} ${lastStep(j).by}: `}</T>
          {lastStep(j).note}
        </Note>
      ) : null}
      <Card>
        <Step
          n={1}
          title={tr('Accept the job', 'పనిని అంగీకరించు')}
          done={accepted}
          current={!accepted}
          text={accepted ? `${tr('Accepted', 'అంగీకరించారు')} ${acceptedStep ? ft(acceptedStep.at) : ''}` : tr('Tell your supervisor you will do this job.', 'ఈ పని చేస్తానని సూపర్‌వైజర్‌కు చెప్పండి.')}
        />
        <Step n={2} title={tr('Material from store', 'స్టోర్ నుండి సామగ్రి')} done={j.mat ? m && m.st === 'Issued' : accepted} current={accepted && !matOk} text={materialText(j, m)} />
        <Step
          n={3}
          title={tr('Start work', 'పని మొదలు పెట్టు')}
          done={started}
          current={accepted && matOk && !started}
          text={started ? tr('Work started', 'పని మొదలైంది') : tr('Start when the crew is at the block.', 'కూలీలు పొలంలో ఉన్నప్పుడు మొదలు పెట్టండి.')}
        />
        <Step
          last
          n={4}
          title={tr('Record and submit', 'నమోదు చేసి సమర్పించు')}
          done={['Submitted', 'Approved'].includes(st)}
          current={['In Progress', 'Rejected'].includes(st)}
          text={
            st === 'Submitted'
              ? tr('Sent to your supervisor for checking.', 'సూపర్‌వైజర్ పరిశీలనకు పంపారు.')
              : st === 'Approved'
                ? `${tr('Approved by', 'ఆమోదించారు')} ${lastStep(j).by}`
                : tr('Crew hours, material used, photo and location.', 'కూలీ గంటలు, వాడిన సామగ్రి, ఫోటో, స్థానం.')
          }
        />
      </Card>
      {['In Progress', 'Rejected'].includes(st) ? <WorkForm j={j} f={f} nav={nav} /> : null}
      {a && ['Submitted', 'Approved'].includes(st) ? (
        <Card>
          <T size={12.5} weight="bold" mute>{tr('What you submitted', 'మీరు సమర్పించినది')}</T>
          <T style={{marginTop: 8}}>{a.crew.map(c => `${lab(c.w).name} ${c.h} h`).join(' · ')}</T>
          {a.det.used != null && j.mat ? <T>{`${tr('Used', 'వాడినది')} ${fq(a.det.used, j.mat.p)}`}</T> : null}
          <T>{a.inside ? tr('Inside site boundary', 'పొలం లోపల') : `${tr('Outside site boundary', 'పొలం బయట')} · ${a.exc || ''}`}</T>
          <Photo uri={a.photo} />
        </Card>
      ) : null}
    </Screen>
  );
}

/* ---------- Submitted confirmation ---------- */
function DoneScreen({arg, nav}) {
  const c = useColors();
  const j = job(arg);
  const a = j && actOf(j);
  if (!j || !a) return <Screen><Empty>—</Empty></Screen>;
  const place = where(j.site, j.unit);
  return (
    <Screen footer={<Button size="lg" title={tr('Back to today', 'ఈరోజు పనులకు')} onPress={() => nav.tab('today')} />}>
      <View style={{alignItems: 'center', paddingVertical: 20}}>
        <View style={{width: 76, height: 76, borderRadius: 38, backgroundColor: c.okbg, alignItems: 'center', justifyContent: 'center'}}>
          <Icon name="check" size={40} color={c.ok} />
        </View>
        <T size={24} weight="bold" center style={{marginTop: 12}}>{tr('Submitted', 'సమర్పించారు')}</T>
        <T mute center style={{marginTop: 6}}>{tr(`${j.act} on ${place} is with ${j.sv} for checking.`, `${place} పని ${j.sv} పరిశీలనకు వెళ్ళింది.`)}</T>
      </View>
      <Card>
        <Pairs
          rows={[
            [tr('Crew', 'కూలీలు'), `${a.crew.length} ${tr('workers', 'మంది')} · ${sum(a.crew, x => x.h)} h`],
            ...(a.det.used != null && j.mat ? [[tr('Used', 'వాడినది'), `${fq(a.det.used, j.mat.p)} ${prod(j.mat.p).name}`]] : []),
            [tr('Location', 'స్థానం'), a.inside ? tr('Inside site', 'పొలం లోపల') : `${tr('Outside site', 'పొలం బయట')} · ${a.exc || ''}`],
            [tr('Photo', 'ఫోటో'), a.photo ? tr('Attached', 'జత చేశారు') : tr('None', 'లేదు')],
          ]}
        />
      </Card>
    </Screen>
  );
}

/* ---------- Crew ---------- */
function AttendanceButtons({w, value}) {
  const c = useColors();
  return (
    <Row gap={6}>
      {[['P', 'Present', 'ok'], ['H', 'Half day', 'warn'], ['A', 'Absent', 'bad']].map(([k, label, tone]) => {
        const on = value === k;
        return (
          <Pressable
            key={k}
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityState={{selected: on}}
            onPress={() => markAttendance(w, k)}
            style={{width: 52, height: 52, borderRadius: 14, borderWidth: 2, alignItems: 'center', justifyContent: 'center', borderColor: on ? c[tone] : c.line, backgroundColor: on ? c[tone + 'bg'] : c.surface}}>
            <T size={18} weight="bold" color={on ? c[tone] : c.mute}>{k}</T>
          </Pressable>
        );
      })}
    </Row>
  );
}

function CrewScreen() {
  const c = useColors();
  const cr = myCrew();
  const att = cr.map(l => attOf(TODAY, l.id));
  const count = k => att.filter(a => a && a.st === k).length;
  const unmarked = att.filter(a => !a).length;
  return (
    <Screen>
      <Hello over={fdw(TODAY)} title={tr('Crew attendance', 'కూలీల హాజరు')} />
      <KPIs
        items={[
          {label: tr('Present', 'హాజరు'), value: count('P'), tone: 'ok'},
          {label: tr('Half day', 'సగం రోజు'), value: count('H')},
          {label: tr('Absent', 'గైర్హాజరు'), value: count('A')},
          {label: tr('Not marked', 'వేయలేదు'), value: unmarked, tone: unmarked ? 'warn' : undefined},
        ]}
      />
      {unmarked ? <Button size="lg" title={tr('Everyone not yet marked is present', 'మిగతా అందరూ హాజరు')} onPress={markAllPresent} style={{marginBottom: 12}} /> : null}
      <Card>
        {cr.map((l, i) => {
          const a = attOf(TODAY, l.id);
          const used = hrsUsed(TODAY, l.id);
          return (
            <Row key={l.id} gap={10} style={{paddingVertical: 10, borderBottomWidth: i === cr.length - 1 ? 0 : 1, borderColor: c.line}}>
              <View style={{flex: 1, minWidth: 0}}>
                <T size={17} weight="semi">{l.name}</T>
                <T size={12.5} mute>{l.type + (l.contractor ? ' · ' + l.contractor : '') + (used ? ` · ${used} h ${tr('on jobs', 'పనిలో')}` : '')}</T>
              </View>
              <AttendanceButtons w={l.id} value={a && a.st} />
            </Row>
          );
        })}
      </Card>
      <T size={12.5} mute>{tr('P present · H half day · A absent', 'P హాజరు · H సగం రోజు · A గైర్హాజరు')}</T>
    </Screen>
  );
}

/* ---------- Harvest ---------- */
function HarvestScreen() {
  const hs = S.harvests.filter(h => h.by === me().name).slice(0, 25);
  return (
    <Screen>
      <Hello title={tr('Harvest', 'కోత')} sub={tr('Harvest jobs are recorded inside the job. Use this for an unplanned picking.', 'కోత పనులు పనిలోనే నమోదు అవుతాయి. అదనపు కోతకు ఇది వాడండి.')} />
      <Button size="lg" title={tr('Record a harvest', 'కోత నమోదు చేయి')} onPress={harvestSheet} style={{marginBottom: 14}} />
      <Card>
        {hs.length ? (
          hs.map((h, i) => (
            <ListItem
              key={h.id}
              last={i === hs.length - 1}
              icon={AICON.Harvest}
              title={`${num(h.qty)} kg ${h.crop}`}
              sub={`${where(h.site, h.unit)} · ${fd(h.d)} · ${tr('grade', 'గ్రేడ్')} ${h.grade} · ${num(h.acc)} kg ${tr('accepted', 'మంచివి')}`}
              right={h.st === 'Received' ? <Badge label="Received" tone="ok" /> : <Badge label="Pending" tone="warn" />}
            />
          ))
        ) : (
          <Empty>{tr('No harvests yet', 'ఇంకా కోతలు లేవు')}</Empty>
        )}
      </Card>
      <T size={12.5} mute>{tr('Pending means the store has not weighed it in yet.', 'Pending అంటే స్టోర్‌లో ఇంకా తూకం వేయలేదు.')}</T>
    </Screen>
  );
}

/* ---------- History ---------- */
function HistoryScreen({nav}) {
  const js = myJobs()
    .filter(j => ['Submitted', 'Approved', 'Rejected'].includes(j.st))
    .sort((a, b) => (a.d < b.d ? 1 : -1))
    .slice(0, 40);
  return (
    <Screen>
      {js.length ? (
        <JobList jobs={js} nav={nav} sub={j => `${fd(j.d)} · ${j.title}`} right={j => <StatusBadge st={j.st} />} />
      ) : (
        <Card>
          <Empty>{tr('Nothing yet', 'ఇంకా ఏమీ లేదు')}</Empty>
        </Card>
      )}
    </Screen>
  );
}

/* ---------- module ---------- */
export default {
  name: 'Field Mate',
  sub: () => me().sites.map(sName).join(', '),
  HeaderExtra: LanguageToggle,
  tabs: [
    {
      key: 'today',
      get title() {
        return tr('Today', 'ఈరోజు');
      },
      icon: 'home',
      badge: () => myJobs().filter(j => j.d <= TODAY && ['Assigned', 'Rejected'].includes(j.st)).length,
      Component: TodayScreen,
    },
    {
      key: 'crew',
      get title() {
        return tr('Crew', 'కూలీలు');
      },
      icon: 'users',
      Component: CrewScreen,
    },
    {
      key: 'harvest',
      get title() {
        return tr('Harvest', 'కోత');
      },
      icon: 'basket',
      Component: HarvestScreen,
    },
    {
      key: 'history',
      get title() {
        return tr('History', 'చరిత్ర');
      },
      icon: 'clock',
      Component: HistoryScreen,
    },
  ],
  details: {
    job: {
      title: id => (job(id) ? actName(job(id).act) : ''),
      Component: JobScreen,
    },
    done: {
      title: () => tr('Submitted', 'సమర్పించారు'),
      Component: DoneScreen,
    },
  },
};
