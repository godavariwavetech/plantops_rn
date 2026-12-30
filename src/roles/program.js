import React, {useState} from 'react';
import {Platform, Pressable, ScrollView, View, useWindowDimensions} from 'react-native';
import {errorCodes, isErrorWithCode, pick, types} from '@react-native-documents/picker';
import {
  ACTS, AICON, S, T as TODAY, applyProgram, audit, dAdd, dDiff, fd, fdw, first, fq, ft, isoD, job, leafAt, myName,
  nowS, num, onHand, opOf, opState, pad, pct, poStage, prg, prod, progOf, r6, rel, sName, sShort, site, siteStore,
  sortOps, stCls, supervisorOf, tpl, tplDur, unit, usr, where, whs,
} from '../core/engine';
import {commit, useDB} from '../store';
import {readText, shareText} from '../native';
import {
  Badge, Button, Card, Check, Chips, Empty, Heading, Input, ListItem, Note, Row, Screen, Segmented, Select,
  SheetButtons, T, Table, closeSheet, openSheet, toast, useColors,
} from '../ui';

/* ---------- helpers ---------- */

const weekStart = d => {
  const w = new Date(d + 'T00:00:00').getDay();
  return dAdd(d, -((w + 6) % 7));
};
const progSites = () => S.sites.filter(s => S.programs.some(p => p.site === s.id && p.status === 'Active'));
const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && isoD(new Date(s + 'T00:00:00')) === s;
const dayCode = d => 'D' + (d >= 0 ? '+' : '') + d;
const duration = t => (t.steps.length ? tplDur(t) : 0);
const progressOf = (day, t) => (duration(t) > 0 ? Math.min(100, Math.max(0, (day / duration(t)) * 100)) : 0);
const inputProducts = () => S.products.filter(p => p.cat !== 'Produce');
const activityOpts = () => ACTS.map(a => [a, a]);
const productOpts = () => [['', 'None'], ...inputProducts().map(p => [p.id, p.name])];

const stepLine = s => {
  const p = s.p && prod(s.p);
  return (p ? p.name + ' · ' + s.rate + ' ' + p.uom + '/ac' : '') + (s.every ? (p ? ' · ' : '') + 'every ' + s.every + ' d to D' + s.until : '');
};

/** Quantity of each input the protocols need at a site in the next `days` days. */
function inputNeed(siteId, days) {
  const to = dAdd(TODAY, days);
  const need = {};
  S.ops
    .filter(o => o.site === siteId && o.p && o.d >= TODAY && o.d <= to && !o.skip && opState(o) !== 'Done')
    .forEach(o => (need[o.p] = (need[o.p] || 0) + o.qty));
  return need;
}

const DOT = {Planned: 'mute', Due: 'warn', Overdue: 'bad', Done: 'ok', Work: 'info', Skipped: 'line'};

function Dot({state, size = 9}) {
  const c = useColors();
  return <View style={{width: size, height: size, borderRadius: size / 2, backgroundColor: c[DOT[stCls(state)]]}} />;
}

function Progress({value}) {
  const c = useColors();
  return (
    <View style={{height: 8, borderRadius: 6, backgroundColor: c.sunk, marginTop: 6, overflow: 'hidden'}}>
      <View style={{height: 8, width: `${value}%`, backgroundColor: c.acc}} />
    </View>
  );
}

/** Label / value pairs. rows: [[label, value]], falsy rows are left out. */
function Facts({rows}) {
  return (
    <View style={{marginTop: 10, gap: 6}}>
      {rows.filter(Boolean).map(([k, v]) => (
        <View key={k} style={{flexDirection: 'row', gap: 10}}>
          <T size={13} mute style={{width: 110}}>{k}</T>
          <View style={{flex: 1}}>
            {typeof v === 'string' || typeof v === 'number' ? <T size={13.5}>{v}</T> : v}
          </View>
        </View>
      ))}
    </View>
  );
}

const Half = ({children}) => <View style={{flex: 1}}>{children}</View>;
const TwoUp = ({children}) => <View style={{flexDirection: 'row', gap: 10}}>{children}</View>;

/* ---------- one operation ---------- */

function OpRow({o}) {
  const c = useColors();
  const s = opState(o);
  return (
    <Pressable onPress={() => openOp(o.id)} style={({pressed}) => [{flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, borderRadius: 12, padding: 11, marginBottom: 6, minHeight: 56}, pressed && {opacity: 0.8}]}>
      <Dot state={s} />
      <View style={{flex: 1, minWidth: 0}}>
        <T size={14} weight="semi">{`${AICON[o.act]} ${o.act} · ${where(o.site, o.unit)}`}</T>
        <T size={12.5} mute>{o.title + (o.qty ? ' · ' + fq(o.qty, o.p) : '') + (s === 'In work' && o.job ? ' · ' + first(usr(job(o.job).fa).name) : '')}</T>
      </View>
      {s === 'Overdue' || s === 'Due today' ? <Badge label={s} /> : null}
    </Pressable>
  );
}

function openOp(id) {
  openSheet(opOf(id).act + ' · ' + where(opOf(id).site, opOf(id).unit), function OpSheet() {
    useDB();
    const o = opOf(id);
    const [date, setDate] = useState(o ? o.d : '');
    const [qty, setQty] = useState(o ? String(o.qty) : '');
    const [reason, setReason] = useState('');
    if (!o) return <Empty>This operation is no longer scheduled.</Empty>;

    const s = opState(o);
    const j = o.job && job(o.job);
    const pg = prg(o.prog);
    const t = pg && tpl(pg.tpl);
    const a = j && j.log && S.acts.find(x => x.id === j.log);
    const editable = !j && !o.hist && !o.skip;
    const bump = n => setDate(dAdd(isDate(date) ? date : TODAY, n));

    const save = () => {
      if (!date) return;
      if (!isDate(date)) return toast('Enter the date as YYYY-MM-DD', 'bad');
      const nq = o.p ? +qty : o.qty;
      if (!(nq >= 0)) return toast('Enter a valid quantity', 'bad');
      const changes = [];
      if (date !== o.d) changes.push(fd(o.d) + ' → ' + fd(date));
      if (nq !== o.qty) changes.push(fq(o.qty, o.p) + ' → ' + fq(nq, o.p));
      if (!changes.length) return toast('Nothing changed');
      o.d = date;
      o.qty = nq;
      o.moved = reason || 'Changed by program manager';
      sortOps();
      audit('Schedule changed', o.act + ' · ' + where(o.site, o.unit), changes.join(', ') + (reason ? ' · ' + reason : ''));
      commit();
      closeSheet();
      toast('Schedule updated · supervisors see the change now');
    };

    return (
      <View>
        <Row gap={12}>
          <T size={28}>{AICON[o.act]}</T>
          <View style={{flex: 1}}>
            <T size={16} weight="semi">{o.title}</T>
            <T size={12.5} mute>{`${where(o.site, o.unit)} · ${dayCode(o.day)} of ${t ? t.name : 'protocol'}`}</T>
          </View>
          <Badge label={s} />
        </Row>
        <Facts rows={[
          ['Scheduled', fdw(o.d) + ' · ' + rel(o.d)],
          ['Activity', o.act],
          o.p && ['Input', `${prod(o.p).name} · ${o.rate} ${prod(o.p).uom}/ac × ${unit(o.unit).area} ac = ${fq(o.qty, o.p)}`],
          o.note && ['Notes', o.note],
          o.skip && ['Skipped', o.skip],
          j && ['Job', <Row><T size={13.5}>{j.id + ' ·'}</T><Badge label={j.st} /></Row>],
          j && ['Field associate', usr(j.fa).name],
          a && ['Evidence', `${a.inside ? 'Inside geofence' : 'Outside geofence'} · ${a.crew.length} workers · logged ${ft(a.at)}${a.det.used != null && o.p ? ' · used ' + fq(a.det.used, o.p) : ''}`],
        ]} />
        {editable ? (
          <View>
            <Heading>Change this operation</Heading>
            <Row>
              <Button title="+1 day" variant="soft" onPress={() => bump(1)} style={{flex: 1}} />
              <Button title="+3 days" variant="soft" onPress={() => bump(3)} style={{flex: 1}} />
              <Button title="+1 week" variant="soft" onPress={() => bump(7)} style={{flex: 1}} />
            </Row>
            <TwoUp>
              <Half><Input label="Move to (YYYY-MM-DD)" value={date} onChangeText={setDate} keyboardType="numeric" /></Half>
              {o.p ? <Half><Input label={`Quantity (${prod(o.p).uom})`} value={qty} onChangeText={setQty} keyboardType="decimal-pad" /></Half> : null}
            </TwoUp>
            {isDate(date) ? <T size={12} mute style={{marginTop: 4}}>{fdw(date) + ' · ' + rel(date)}</T> : null}
            <Input label="Reason for change" value={reason} onChangeText={setReason} placeholder="e.g. rain forecast, scientist advice" />
            <Row style={{marginTop: 16}}>
              <Button title="Skip" variant="bad" onPress={() => skipOp(id)} style={{flex: 1}} />
              <Button title="Save change" onPress={save} style={{flex: 1}} />
            </Row>
          </View>
        ) : null}
      </View>
    );
  });
}

function skipOp(id) {
  openSheet('Skip this operation?', function SkipSheet() {
    const [reason, setReason] = useState('');
    const o = opOf(id);
    if (!o) return null;
    const submit = () => {
      if (!reason) return toast('Give a reason', 'bad');
      o.skip = reason;
      audit('Operation skipped', o.act + ' · ' + where(o.site, o.unit), fd(o.d) + ' · ' + o.skip);
      commit();
      closeSheet();
    };
    return (
      <View>
        <T size={13} mute>{`${o.act} · ${where(o.site, o.unit)} · ${fd(o.d)}`}</T>
        <Input label="Reason" value={reason} onChangeText={setReason} placeholder="e.g. rain, crop stage not reached" />
        <SheetButtons submit="Skip" variant="bad" onSubmit={submit} />
      </View>
    );
  });
}

/* ---------- schedule (week calendar) ---------- */

const COL = 250;

function ScheduleTab() {
  const c = useColors();
  const {width} = useWindowDimensions();
  const [week, setWeek] = useState(0);
  const [siteFilter, setSiteFilter] = useState('all');
  const [water, setWater] = useState(false);
  const [view, setView] = useState('');
  const mode = view || (width < 700 ? 'agenda' : 'week');
  const ws = weekStart(dAdd(TODAY, week * 7));
  const we = dAdd(ws, 6);
  const sites = progSites();
  const sel = siteFilter !== 'all' && !sites.some(s => s.id === siteFilter) ? 'all' : siteFilter;
  const ops = S.ops.filter(o => o.d >= ws && o.d <= we && (sel === 'all' || o.site === sel));
  const visible = ops.filter(o => water || o.act !== 'Watering');
  const count = st => ops.filter(o => opState(o) === st).length;
  const days = [0, 1, 2, 3, 4, 5, 6].map(i => dAdd(ws, i));
  const n = Math.abs(week);
  const weekLabel = week === 0 ? 'This week' : week > 0 ? 'In ' + n + ' week' + (n > 1 ? 's' : '') : n + ' week' + (n > 1 ? 's' : '') + ' ago';

  return (
    <Screen>
      <Row style={{marginBottom: 12}}>
        <Button title="‹" variant="soft" onPress={() => setWeek(week - 1)} style={{minWidth: 46}} />
        <View style={{flex: 1, alignItems: 'center'}}>
          <T weight="bold">{`${fd(ws)} – ${fd(we)}`}</T>
          <T size={12} mute>{weekLabel}</T>
        </View>
        <Button title="›" variant="soft" onPress={() => setWeek(week + 1)} style={{minWidth: 46}} />
        {week !== 0 ? <Button title="Today" variant="ghost" size="sm" onPress={() => setWeek(0)} /> : null}
      </Row>
      <Chips options={[['all', 'All sites'], ...sites.map(s => [s.id, s.name])]} value={sel} onChange={setSiteFilter} />
      <Row wrap gap={6} style={{marginBottom: 6}}>
        {['Planned', 'Due today', 'In work', 'Done', 'Overdue', 'Skipped'].map(s => (
          <Row key={s} gap={4}>
            <Dot state={s} />
            <Badge label={`${s} ${count(s)}`} tone={{Planned: 'mute', 'Due today': 'warn', 'In work': 'info', Done: 'ok', Overdue: 'bad', Skipped: 'mute'}[s]} />
          </Row>
        ))}
      </Row>
      <Check label={`Show routine watering (${ops.filter(o => o.act === 'Watering').length})`} value={water} onChange={setWater} />
      <Segmented options={[['agenda', 'List'], ['week', 'Week']]} value={mode} onChange={setView} />

      {mode === 'agenda' ? (
        days.map(d => {
          const list = visible.filter(o => o.d === d);
          if (!list.length && d !== TODAY) return null;
          return (
            <View key={d}>
              <Row style={{justifyContent: 'space-between', marginTop: 12, marginBottom: 6, marginHorizontal: 2}}>
                <T weight="bold" color={d === TODAY ? c.acc : c.ink}>{(d === TODAY ? 'Today · ' : '') + fdw(d)}</T>
                <T size={12} mute>{`${list.length} operation${list.length === 1 ? '' : 's'}`}</T>
              </Row>
              {list.length ? list.map(o => <OpRow key={o.id} o={o} />) : <T size={12.5} mute>Nothing scheduled</T>}
            </View>
          );
        })
      ) : (
        <ScrollView
          key={ws}
          horizontal
          contentOffset={{x: Math.max(0, days.indexOf(TODAY)) * (COL + 8), y: 0}}
          contentContainerStyle={{gap: 8, alignItems: 'flex-start'}}>
          {days.map(d => {
            const list = visible.filter(o => o.d === d);
            return (
              <View key={d} style={{width: COL, backgroundColor: c.sunk, borderRadius: 14, borderWidth: 1.5, borderColor: d === TODAY ? c.acc : 'transparent', padding: 8}}>
                <Row style={{justifyContent: 'space-between', marginBottom: 8, marginHorizontal: 2}}>
                  <T size={12} weight="bold" color={d === TODAY ? c.acc : c.mute}>
                    {new Date(d + 'T00:00:00').toLocaleDateString('en-IN', {weekday: 'short'}).toUpperCase() + ' ' + fd(d)}
                  </T>
                  <T size={12} mute>{list.length || ''}</T>
                </Row>
                {list.length ? list.map(o => <OpRow key={o.id} o={o} />) : <T size={12.5} mute style={{padding: 4}}>Nothing scheduled</T>}
              </View>
            );
          })}
        </ScrollView>
      )}
    </Screen>
  );
}

/* ---------- CSV upload ---------- */

const SAMPLE = 'day,activity,title,product,rate_per_acre,repeat_every,repeat_until,notes\n-7,Manure,Basal FYM,FYM,2000,,,Broadcast and incorporate\n0,Planting,Transplant 30-day seedlings · 75 × 60 cm,,,,,\n2,Watering,Drip irrigation · 1.5 h per set,,,3,140,\n10,Fertigation,19:19:19 WSF,19:19:19,3,,,\n20,Foliar Spray,Imidacloprid 0.3 ml/L · jassids,Imidacloprid,0.1,,,\n25,Fertigation,Urea,Urea,12,,,\n30,Weeding,Manual weeding,,,,,\n40,Foliar Spray,Emamectin 0.4 g/L · shoot and fruit borer,Emamectin,0.08,15,100,Repeat every 15 days\n45,Fertigation,MOP,MOP,8,,,\n60,Harvest,Fruit picking,,,5,140,\n75,Fertigation,Calcium nitrate,Calcium,4,,,';

function splitLine(line) {
  const out = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          cell += '"';
          i++;
        } else quoted = false;
      } else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') {
      out.push(cell);
      cell = '';
    } else cell += ch;
  }
  out.push(cell);
  return out.map(x => x.trim());
}

function guessActivity(a) {
  return ACTS.find(x => x.toLowerCase() === a)
    || (a.includes('spray') ? 'Foliar Spray'
      : a.includes('fert') ? 'Fertigation'
      : a.includes('water') || a.includes('irrig') ? 'Watering'
      : a.includes('weed') ? 'Weeding'
      : a.includes('plant') || a.includes('sow') ? 'Planting'
      : a.includes('manure') || a.includes('fym') ? 'Manure'
      : a.includes('harvest') || a.includes('pick') ? 'Harvest'
      : null);
}

function parseCSV(txt) {
  const steps = [];
  const warn = [];
  const lines = txt.trim().split(/\r?\n/).filter(l => l.trim());
  lines.forEach((l, n) => {
    const c = splitLine(l);
    if (n === 0 && isNaN(parseFloat(c[0]))) return;
    const d = parseInt(c[0], 10);
    if (isNaN(d)) {
      warn.push(`Line ${n + 1}: day is not a number`);
      return;
    }
    const a = (c[1] || '').toLowerCase();
    let act = guessActivity(a);
    if (!act) {
      act = 'Other';
      if (a) warn.push(`Line ${n + 1}: “${c[1]}” saved as Other`);
    }
    let p = null;
    if (c[3]) {
      const q = c[3].toLowerCase();
      const m = inputProducts().find(x => x.name.toLowerCase().startsWith(q)) || inputProducts().find(x => x.name.toLowerCase().includes(q));
      if (m) p = m.id;
      else warn.push(`Line ${n + 1}: input “${c[3]}” is not in the product list`);
    }
    // A negative repeat interval would never reach its end day, so it counts as no repeat.
    steps.push({d, act, title: c[2] || act, p, rate: p ? +c[4] || 0 : 0, every: Math.max(0, +c[5] || 0), until: +c[6] || 0, note: c[7] || ''});
  });
  steps.forEach(s => {
    if (s.every && !s.until) s.until = s.d + s.every * 10;
  });
  return {steps, warn};
}

function CsvPreview({text}) {
  const c = useColors();
  const {steps, warn} = parseCSV(text);
  const total = steps.reduce((n, s) => n + (s.every ? Math.floor((s.until - s.d) / s.every) + 1 : 1), 0);
  return (
    <View style={{marginTop: 12}}>
      <T size={13} weight="bold" style={{marginBottom: 6}}>{`${steps.length} steps read` + (steps.length ? ` · ${total} operations per block` : '')}</T>
      {warn.slice(0, 20).map((w, i) => <Note key={i} tone="warn">{w}</Note>)}
      {warn.length > 20 ? <Note tone="warn">{`${warn.length - 20} more warnings`}</Note> : null}
      {steps.slice(0, 40).map((s, i) => (
        <View key={i} style={{flexDirection: 'row', gap: 10, paddingVertical: 7, borderBottomWidth: 1, borderColor: c.line}}>
          <T size={12.5} weight="bold" color={c.acc} style={{width: 46}}>{dayCode(s.d)}</T>
          <View style={{flex: 1}}>
            <T size={13} weight="semi">{`${s.act} · ${s.title}`}</T>
            <T size={12} mute>{stepLine(s) || '—'}</T>
          </View>
        </View>
      ))}
      {steps.length > 40 ? <T size={12} mute style={{marginTop: 6}}>{`Showing the first 40 of ${steps.length} steps. All are saved.`}</T> : null}
    </View>
  );
}

function uploadSheet(nav) {
  openSheet('Upload schedule', function UploadSheet() {
    const [name, setName] = useState('');
    const [crop, setCrop] = useState('Brinjal');
    const [csv, setCsv] = useState('');
    const [fileName, setFileName] = useState('');

    const chooseFile = async () => {
      try {
        const [f] = await pick({type: Platform.OS === 'ios' ? [types.csv, types.plainText] : ['text/*', 'text/comma-separated-values', 'text/csv', 'application/vnd.ms-excel']});
        const text = await readText(f.uri);
        if (text.includes('\u0000') || text.startsWith('PK')) return toast('That is not a CSV file. Save it as CSV and try again.', 'bad');
        setCsv(text);
        setFileName(f.name || 'Selected file');
      } catch (e) {
        if (isErrorWithCode(e) && e.code === errorCodes.OPERATION_CANCELED) return;
        toast(e?.message || 'Could not read the file', 'bad');
      }
    };

    const save = () => {
      const {steps} = parseCSV(csv);
      if (!steps.length) return toast('No steps could be read from the schedule', 'bad');
      const id = 'TP' + (S.templates.length + 1);
      S.templates.push({id, name: name || crop + ' protocol', crop, variety: '', src: 'Uploaded schedule · ' + fd(TODAY), by: myName(), at: nowS(), steps});
      audit('Protocol uploaded', id + ' ' + crop, steps.length + ' steps');
      commit();
      closeSheet();
      toast('Protocol saved. Apply it to a block next.');
      nav.open('protocol', id);
    };

    return (
      <View>
        <T size={13} mute>Columns: day, activity, title, product, rate_per_acre, repeat_every, repeat_until, notes.</T>
        <Button title="Start from a template" variant="ghost" size="sm" onPress={() => { setCsv(SAMPLE); setCrop('Brinjal'); setName(name || 'Brinjal · 150-day protocol'); }} style={{alignSelf: 'flex-start'}} />
        <Input label="Protocol name" value={name} onChangeText={setName} />
        <Select label="Crop" value={crop} onChange={setCrop} options={['Brinjal', 'Cucumber', 'Tomato', 'Green Chilli', 'Okra', 'Oil Palm'].map(x => [x, x])} />
        <Button title="Choose CSV file" icon="clip" variant="soft" size="lg" onPress={chooseFile} style={{marginTop: 14}} />
        {fileName ? <T size={12} mute center style={{marginTop: 4}}>{fileName}</T> : null}
        <Input label="Or paste / edit the schedule" value={csv} onChangeText={setCsv} multiline autoCorrect={false} autoCapitalize="none" style={{minHeight: 160, maxHeight: 240, fontSize: 12, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace'}} />
        {csv.trim() ? <CsvPreview text={csv} /> : null}
        <SheetButtons submit="Save protocol" onSubmit={save} />
      </View>
    );
  });
}

/* ---------- protocols ---------- */

function ProtocolsTab({nav}) {
  return (
    <Screen>
      <Note tone="acc">A protocol is the crop schedule: each step says the day after planting, the activity, the input and dose per acre, and how often it repeats. Applying it to a block creates dated operations for that block.</Note>
      <Button title="Upload schedule (CSV)" size="lg" onPress={() => uploadSheet(nav)} style={{marginBottom: 12}} />
      {S.templates.map(t => {
        const used = S.programs.filter(p => p.tpl === t.id && p.status === 'Active');
        return (
          <Card key={t.id} onPress={() => nav.open('protocol', t.id)}>
            <Row>
              <View style={{flex: 1}}>
                <T weight="semi">{t.name}</T>
                <T size={12.5} mute>{`${t.crop} · ${t.variety || ''} · ${t.steps.length} steps · ${duration(t)} days`}</T>
              </View>
              <T size={12} mute>{t.id}</T>
            </Row>
            <T size={12.5} style={{marginTop: 8}}>{used.length ? 'Running on ' + used.map(p => where(p.site, p.unit)).join(', ') : 'Not applied to any block yet'}</T>
            <T size={11.5} mute style={{marginTop: 6}}>{`${t.src || ''} · ${t.by}`}</T>
          </Card>
        );
      })}
    </Screen>
  );
}

/** Form for one protocol step; index = null adds a new step. */
function stepSheet(templateId, index) {
  const adding = index == null;
  const t0 = tpl(templateId);
  const title = adding ? 'Add step · ' + t0.crop : 'Edit step · D' + t0.steps[index].d;
  openSheet(title, function StepSheet() {
    const t = tpl(templateId);
    const st = adding ? null : t.steps[index];
    const [f, setF] = useState(() => ({
      d: String(st ? st.d : 30),
      act: st ? st.act : ACTS[0],
      title: st ? st.title : '',
      p: (st && st.p) || '',
      rate: String((st && st.rate) || ''),
      every: String((st && st.every) || ''),
      until: String((st && st.until) || ''),
      note: (st && st.note) || '',
    }));
    const set = key => value => setF(old => ({...old, [key]: value}));

    const save = () => {
      if (adding && !f.title) return toast('Describe the step', 'bad');
      const d = +f.d || 0;
      const every = Math.max(0, +f.every || 0);
      const fields = {d, act: f.act, p: f.p || null, rate: +f.rate || 0, every};
      if (adding) {
        t.steps.push({...fields, title: f.title, until: +f.until || (every ? d + 60 : 0), note: ''});
        audit('Protocol step added', t.name, 'D' + d + ' ' + f.act);
      } else {
        Object.assign(st, fields, {title: f.title || st.title, until: +f.until || (every ? d + 60 : 0), note: f.note});
        audit('Protocol step edited', t.name, 'D' + st.d + ' ' + st.title);
      }
      commit();
      closeSheet();
    };

    return (
      <View>
        <TwoUp>
          <Half><Input label="Day after planting" value={f.d} onChangeText={set('d')} keyboardType="numeric" /></Half>
          <Half><Select label="Activity" value={f.act} onChange={set('act')} options={activityOpts()} /></Half>
        </TwoUp>
        <Input label="What to do" value={f.title} onChangeText={set('title')} placeholder="e.g. Mancozeb 2.5 g/L · early blight" />
        <Select label="Input" value={f.p} onChange={set('p')} options={productOpts()} />
        <Input label={'Dose per acre' + (f.p ? ` (${prod(f.p).uom})` : '')} value={f.rate} onChangeText={set('rate')} keyboardType="decimal-pad" />
        <TwoUp>
          <Half><Input label="Repeat every (days)" value={f.every} onChangeText={set('every')} keyboardType="number-pad" /></Half>
          <Half><Input label="Until day" value={f.until} onChangeText={set('until')} keyboardType="numeric" /></Half>
        </TwoUp>
        {adding ? null : <Input label="Notes" value={f.note} onChangeText={set('note')} />}
        <SheetButtons submit={adding ? 'Add step' : 'Save step'} onSubmit={save} />
      </View>
    );
  });
}

function removeStep(t, i) {
  const s = t.steps[i];
  t.steps.splice(i, 1);
  audit('Protocol step removed', t.name, 'D' + s.d + ' ' + s.title);
  commit();
  toast('Step removed');
}

function ProtocolDetail({arg, nav}) {
  const c = useColors();
  const t = tpl(arg);
  if (!t) return <Screen><Empty>Protocol not found</Empty></Screen>;
  const used = S.programs.filter(p => p.tpl === arg && p.status === 'Active');
  const steps = t.steps.map((s, i) => ({...s, i})).sort((a, b) => a.d - b.d);

  return (
    <Screen>
      <Card>
        <T size={17} weight="bold">{t.name}</T>
        <Facts rows={[
          ['Crop', `${t.crop} · ${t.variety || ''}`],
          ['Duration', duration(t) + ' days from planting'],
          ['Source', t.src || '—'],
          ['Owner', t.by],
        ]} />
        <Row style={{marginTop: 14}}>
          <Button title="Apply to blocks" onPress={() => applySheet(arg)} style={{flex: 1}} />
          <Button title="+ Add step" variant="soft" onPress={() => stepSheet(arg, null)} style={{flex: 1}} />
        </Row>
      </Card>

      <Heading>Running on</Heading>
      <Card>
        {used.length ? used.map((p, i) => {
          const u = unit(p.unit);
          const day = dDiff(p.start, TODAY);
          return (
            <ListItem key={p.id} title={`${where(u.site, u.id)} · ${u.area} ac`} sub={`Started ${fd(p.start)} · day ${day} of ${duration(t)}`} right="›" last={i === used.length - 1} onPress={() => nav.open('block', u.id)}>
              <Progress value={progressOf(day, t)} />
            </ListItem>
          );
        }) : <Empty>Not applied yet</Empty>}
      </Card>

      <Heading>Steps</Heading>
      <Card>
        {steps.map(s => (
          <View key={s.i} style={{paddingVertical: 10, borderBottomWidth: 1, borderColor: c.line}}>
            <Row gap={10} style={{alignItems: 'flex-start'}}>
              <T size={13} weight="bold" color={c.acc} style={{width: 46}}>{dayCode(s.d)}</T>
              <View style={{flex: 1}}>
                <T size={12} mute>{`${AICON[s.act]} ${s.act}`}</T>
                <T size={14} weight="semi">{s.title}</T>
                {s.note ? <T size={12} mute>{s.note}</T> : null}
                <T size={12} mute>{stepLine(s) || '—'}</T>
              </View>
            </Row>
            <Row style={{justifyContent: 'flex-end', marginTop: 4}}>
              <Button title="Edit" size="sm" variant="ghost" onPress={() => stepSheet(arg, s.i)} />
              <Button title="✕ Remove" size="sm" variant="bad" onPress={() => removeStep(t, s.i)} />
            </Row>
          </View>
        ))}
        <T size={12} mute style={{marginTop: 10}}>Edits apply the next time this protocol is applied. To update blocks already running it, apply it again: only future operations without a job are regenerated.</T>
      </Card>
    </Screen>
  );
}

/* ---------- apply a protocol to blocks ---------- */

function applySheet(templateId, presetUnit) {
  const fixed = templateId && tpl(templateId);
  openSheet(fixed ? 'Apply ' + fixed.crop + ' protocol' : 'Assign protocol', function ApplySheet() {
    const cropMatch = presetUnit ? S.templates.find(y => y.crop === unit(presetUnit).crop) : undefined;
    const initialTpl = fixed || cropMatch;
    const initialSite = presetUnit
      ? unit(presetUnit).site
      : (S.sites.find(s => leafAt(s.id, TODAY).some(u => fixed && u.crop === fixed.crop && !progOf(u.id))) || S.sites[0]).id;
    const defaults = (sid, tt) => leafAt(sid, TODAY)
      .filter(u => u.id === presetUnit || (!presetUnit && tt && u.crop === tt.crop && !progOf(u.id)))
      .map(u => u.id);

    const [tid, setTid] = useState((initialTpl || S.templates[0]).id);
    const [sid, setSid] = useState(initialSite);
    const [matchTpl, setMatchTpl] = useState(initialTpl);
    const [chosen, setChosen] = useState(() => defaults(initialSite, initialTpl));
    const [mode, setMode] = useState('planted');
    const [start, setStart] = useState(TODAY);

    const changeSite = v => {
      const tt = fixed || tpl(tid);
      setSid(v);
      setMatchTpl(tt);
      setChosen(defaults(v, tt));
    };
    const changeTpl = v => {
      const tt = tpl(v);
      setTid(v);
      setMatchTpl(tt);
      setChosen(defaults(sid, tt));
    };

    const apply = () => {
      const tt = fixed || tpl(tid);
      if (!chosen.length) return toast('Choose at least one block', 'bad');
      if (mode === 'date' && !isDate(start)) return toast('Enter the date as YYYY-MM-DD', 'bad');
      let n = 0;
      chosen.forEach(uid => {
        const u = unit(uid);
        const from = mode === 'date' ? start : u.crop === 'Oil Palm' ? TODAY : u.planted;
        n += applyProgram(tt.id, uid, from, myName()).ops.length;
      });
      audit('Protocol applied', tt.name, chosen.map(x => where(unit(x).site, x)).join(', ') + ' · ' + n + ' operations');
      commit();
      closeSheet();
      toast(`${n} operations scheduled on ${chosen.length} block${chosen.length > 1 ? 's' : ''}`);
    };

    return (
      <View>
        {fixed ? null : <Select label="Protocol" value={tid} onChange={changeTpl} options={S.templates.map(x => [x.id, x.name])} />}
        <Select label="Site" value={sid} onChange={changeSite} options={S.sites.map(s => [s.id, s.name])} />
        <Heading>Blocks</Heading>
        {leafAt(sid, TODAY).map(u => {
          const pg = progOf(u.id);
          const info = (pg ? 'now on ' + tpl(pg.tpl).crop : '') + (matchTpl && u.crop !== matchTpl.crop ? (pg ? ' · ' : '') + 'different crop' : '');
          return (
            <Check key={u.id} label={`${u.code} · ${u.crop} · ${u.area} ac`} sub={info || undefined} value={chosen.includes(u.id)}
              onChange={on => setChosen(old => (on ? [...old, u.id] : old.filter(x => x !== u.id)))} />
          );
        })}
        <Heading>Day 0 is</Heading>
        <Check label="Each block's planting date" value={mode === 'planted'} onChange={() => setMode('planted')} />
        <Check label="A fixed date" value={mode === 'date'} onChange={() => setMode('date')} />
        {mode === 'date' ? <Input label="Start date (YYYY-MM-DD)" value={start} onChangeText={setStart} keyboardType="numeric" /> : null}
        <View style={{marginTop: 12}}>
          <Note tone="info">Operations dated before today are not created. A block already running a protocol switches over from today; work already assigned stays.</Note>
        </View>
        <SheetButtons submit="Apply" onSubmit={apply} />
      </View>
    );
  });
}

/* ---------- blocks ---------- */

function BlocksTab({nav}) {
  const c = useColors();
  const team = S.sites.filter(s => supervisorOf(s.id) || S.programs.some(p => p.site === s.id));

  const row = (u, last) => {
    const pg = progOf(u.id);
    if (!pg) {
      return (
        <ListItem key={u.id} icon={AICON.Other} title={`${u.code} · ${u.crop} · ${u.area} ac`} sub="No protocol for this block" last={last}>
          <Button title="Assign protocol" size="sm" onPress={() => applySheet(null, u.id)} style={{alignSelf: 'flex-start', marginTop: 6}} />
        </ListItem>
      );
    }
    const t = tpl(pg.tpl);
    const day = dDiff(pg.start, TODAY);
    const ops = S.ops.filter(o => o.unit === u.id);
    const recent = ops.filter(o => o.d >= dAdd(TODAY, -14) && o.d < TODAY && !o.hist && !o.skip);
    const done = recent.filter(o => opState(o) === 'Done').length;
    const over = recent.filter(o => opState(o) === 'Overdue').length;
    const next = ops.find(o => o.d >= TODAY && o.act !== 'Watering' && !o.skip);
    return (
      <Pressable key={u.id} onPress={() => nav.open('block', u.id)} style={({pressed}) => [{paddingVertical: 12, borderBottomWidth: last ? 0 : 1, borderColor: c.line}, pressed && {opacity: 0.8}]}>
        <Row gap={10}>
          <T size={20}>{AICON[u.crop === 'Oil Palm' ? 'Harvest' : 'Planting']}</T>
          <View style={{flex: 1}}>
            <T weight="semi">{`${u.code} · ${u.crop} · ${u.area} ac`}</T>
            <T size={12.5} mute>{`${t.name} · day ${day}${u.crop === 'Oil Palm' ? '' : ' of ' + duration(t)}`}</T>
          </View>
        </Row>
        <Progress value={progressOf(day, t)} />
        <T size={12.5} mute style={{marginTop: 6}}>{next ? `Next: ${next.act} ${rel(next.d).toLowerCase()} · ${next.title}` : 'No upcoming steps'}</T>
        {recent.length || over ? (
          <Row wrap style={{marginTop: 6}}>
            {recent.length ? <Badge label={pct(done, recent.length) + '% on schedule'} tone={pct(done, recent.length) >= 85 ? 'ok' : 'warn'} /> : null}
            {over ? <Badge label={over + ' missed'} tone="bad" /> : null}
          </Row>
        ) : null}
      </Pressable>
    );
  };

  return (
    <Screen>
      <Note tone="acc">Progress of every block against its protocol. “On schedule” counts operations from the last 14 days that were done.</Note>
      {team.map(s => {
        const blocks = leafAt(s.id, TODAY);
        return (
          <View key={s.id}>
            <Heading>{s.name}</Heading>
            <Card>{blocks.map((u, i) => row(u, i === blocks.length - 1))}</Card>
          </View>
        );
      })}
      <T size={12} mute>{`${S.sites.length - team.length} other sites have no team yet; the owner assigns supervisors from Estate HQ.`}</T>
    </Screen>
  );
}

const CELL = 28;
const ROW_H = 36;

/** Activity x day grid, 14 days either side of today. */
function Timeline({days, ops}) {
  const c = useColors();
  const acts = [...new Set(ops.map(o => o.act))].sort((a, b) => ACTS.indexOf(a) - ACTS.indexOf(b));
  const line = {height: ROW_H, borderBottomWidth: 1, borderColor: c.line, justifyContent: 'center'};
  return (
    <Card style={{paddingHorizontal: 10}}>
      <View style={{flexDirection: 'row'}}>
        <View style={{width: 112}}>
          <View style={line}><T size={11} weight="bold" mute>Activity</T></View>
          {acts.map(a => <View key={a} style={line}><T size={12} numberOfLines={1}>{`${AICON[a]} ${a}`}</T></View>)}
        </View>
        {/* opens a few days before today so both sides are visible */}
        <ScrollView horizontal contentOffset={{x: CELL * 10, y: 0}} nestedScrollEnabled>
          <View>
            <View style={{flexDirection: 'row'}}>
              {days.map(d => (
                <View key={d} style={[line, {width: CELL, alignItems: 'center', backgroundColor: d === TODAY ? c.accSoft : 'transparent'}]}>
                  <T size={11} weight={d === TODAY ? 'bold' : 'regular'} mute={d !== TODAY}>{+d.slice(8)}</T>
                </View>
              ))}
            </View>
            {acts.map(a => (
              <View key={a} style={{flexDirection: 'row'}}>
                {days.map(d => {
                  const o = ops.find(x => x.d === d && x.act === a);
                  return (
                    <Pressable key={d} disabled={!o} onPress={() => openOp(o.id)} accessibilityLabel={o ? o.title : undefined} style={[line, {width: CELL, alignItems: 'center', backgroundColor: d === TODAY ? c.accSoft : 'transparent'}]}>
                      {o ? <Dot state={opState(o)} size={12} /> : null}
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
    </Card>
  );
}

function BlockDetail({arg}) {
  const u = unit(arg);
  if (!u) return <Screen><Empty>Block not found</Empty></Screen>;
  const pg = progOf(arg);
  const t = pg && tpl(pg.tpl);
  const days = [];
  for (let i = -14; i <= 14; i++) days.push(dAdd(TODAY, i));
  const ops = S.ops.filter(o => o.unit === arg && o.d >= days[0] && o.d <= days[28]);

  const list = items => (
    <Card>
      {items.length ? items.map((o, i) => (
        <Pressable key={o.id} onPress={() => openOp(o.id)} style={{flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 11, borderBottomWidth: i === items.length - 1 ? 0 : 1, borderColor: '#88888833'}}>
          <Dot state={opState(o)} />
          <View style={{flex: 1}}>
            <T size={14} weight="semi">{`${fdw(o.d)} · ${o.act}`}</T>
            <T size={12.5} mute>{o.title + (o.qty ? ' · ' + fq(o.qty, o.p) : '')}</T>
          </View>
          <Badge label={opState(o)} />
        </Pressable>
      )) : <Empty>None</Empty>}
    </Card>
  );

  return (
    <Screen>
      <Card>
        <Facts rows={[
          ['Crop', `${u.crop} · ${u.variety} · ${u.area} ac · ${num(u.plants)} plants`],
          ['Planted', fd(u.planted)],
          ['Protocol', t ? `${t.name} · started ${fd(pg.start)} · day ${dDiff(pg.start, TODAY)}` : 'None'],
          ['Field associate', u.fa ? usr(u.fa).name : 'Not assigned'],
          ['Supervisor', (supervisorOf(u.site) || {}).name || '—'],
        ]} />
        <Button title={t ? 'Change protocol' : 'Assign protocol'} variant="soft" onPress={() => applySheet(null, u.id)} style={{marginTop: 14}} />
      </Card>

      <Heading>Four weeks around today</Heading>
      <Timeline days={days} ops={ops} />
      <Row wrap gap={12} style={{marginBottom: 6}}>
        {['Done', 'In work', 'Due today', 'Overdue', 'Planned'].map(s => (
          <Row key={s} gap={5}>
            <Dot state={s} />
            <T size={12} mute>{s}</T>
          </Row>
        ))}
      </Row>

      <Heading>Next 14 days</Heading>
      {list(ops.filter(o => o.d >= TODAY && o.act !== 'Watering'))}
      <Heading>Last 14 days</Heading>
      {list(ops.filter(o => o.d < TODAY && o.act !== 'Watering').reverse())}
    </Screen>
  );
}

/* ---------- input forecast and indents ---------- */

function indentSheet(siteId, horizon) {
  const s = site(siteId);
  const w = siteStore(s.id);
  const need = inputNeed(s.id, horizon);
  const lines = Object.keys(need)
    .map(p => {
      const short = need[p] - onHand(p, w);
      return {p, qty: short > 0 ? Math.ceil(r6(short)) : 0};
    })
    .filter(l => l.qty > 0);

  openSheet('Indent · ' + s.name, function IndentSheet() {
    const [qtys, setQtys] = useState(() => lines.map(l => String(l.qty)));
    const [note, setNote] = useState(`Protocol requirement, next ${horizon} days`);

    const send = () => {
      const ls = lines.map((l, i) => ({p: l.p, qty: +qtys[i] || 0})).filter(l => l.qty > 0);
      if (!ls.length) return toast('Nothing to send', 'bad');
      const ind = {id: 'IND-' + pad(S.indents.length + 1, 4), d: TODAY, by: myName(), site: s.id, w, lines: ls, note, st: 'Open', po: null};
      S.indents.unshift(ind);
      audit('Indent sent', ind.id, s.name + ' · ' + ls.length + ' items');
      commit();
      closeSheet();
      toast(ind.id + ' sent to Store & Purchase');
    };

    return (
      <View>
        <T size={13} mute>{`Shortfall for the next ${horizon} days at ${whs(w).name}. Adjust quantities if needed.`}</T>
        {lines.map((l, i) => (
          <Input key={l.p} label={`${prod(l.p).name} (${prod(l.p).uom})`} value={qtys[i]} keyboardType="decimal-pad"
            onChangeText={v => setQtys(old => old.map((x, k) => (k === i ? v : x)))} />
        ))}
        <Input label="Note for store" value={note} onChangeText={setNote} />
        <SheetButtons submit="Send to store" onSubmit={send} />
      </View>
    );
  });
}

function InputsTab() {
  const c = useColors();
  const [horizon, setHorizon] = useState('30');

  return (
    <Screen>
      <Note tone="acc">Inputs the protocols will need in the coming days, compared with what each site store holds. Send the shortfall to Store & Purchase as an indent.</Note>
      <Chips options={[['14', 'Next 14 days'], ['30', 'Next 30 days'], ['60', 'Next 60 days']]} value={horizon} onChange={setHorizon} />
      {progSites().map(s => {
        const w = siteStore(s.id);
        const need = inputNeed(s.id, +horizon);
        const rows = Object.keys(need).map(p => {
          const have = onHand(p, w);
          return {p, need: need[p], have, central: onHand(p, 'W0'), short: Math.max(0, r6(need[p] - have))};
        });
        if (!rows.length) return null;
        const anyShort = rows.some(r => r.short);
        return (
          <View key={s.id}>
            <Heading right={<Button title="Send indent" size="sm" variant={anyShort ? 'primary' : 'soft'} disabled={!anyShort} onPress={() => indentSheet(s.id, +horizon)} />}>{s.name}</Heading>
            <Card style={{paddingHorizontal: 8}}>
              <Table
                head={['Input', 'Needed', whs(w).name, 'Central', 'Short']}
                widths={[140, 82, 96, 82, 82]}
                rows={rows.map(r => [
                  prod(r.p).name,
                  fq(r.need, r.p),
                  fq(r.have, r.p),
                  fq(r.central, r.p),
                  r.short ? <T size={13} weight="bold" color={c.bad}>{fq(r.short, r.p)}</T> : '—',
                ])}
              />
            </Card>
          </View>
        );
      })}

      <Heading>Indents sent to store</Heading>
      <Card>
        {S.indents.length ? S.indents.map((ind, i) => {
          const po = ind.po && S.pos.find(o => o.id === ind.po);
          return (
            <ListItem
              key={ind.id}
              title={`${ind.id} · ${sName(ind.site)}`}
              sub={ind.lines.map(l => fq(l.qty, l.p) + ' ' + prod(l.p).name).join(', ')}
              last={i === S.indents.length - 1}
              right={
                <>
                  <Badge label={ind.st} />
                  {po ? <T size={11.5} mute>{`${ind.po} · ${poStage(po)}`}</T> : null}
                </>
              }>
              <T size={12.5} mute>{`${fd(ind.d)} · ${ind.note}`}</T>
            </ListItem>
          );
        }) : <Empty>None yet</Empty>}
      </Card>
    </Screen>
  );
}

/* ---------- advisories ---------- */

const shareAdvisory = a => shareText(
  a.title,
  `${a.sev === 'High' ? 'IMPORTANT: ' : ''}${a.title}\n\n${a.body || ''}\n\nSites: ${a.sites.map(sName).join(', ')}\n${a.by} · ${fd(a.d)}`,
);

function advisorySheet() {
  openSheet('New advisory', function AdvisorySheet() {
    const teamSites = S.sites.filter(s => supervisorOf(s.id));
    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');
    const [sev, setSev] = useState('Normal');
    const [sites, setSites] = useState(() => teamSites.map(s => s.id));

    const publish = () => {
      if (!title || !sites.length) return toast('Add a title and at least one site', 'bad');
      const chosen = teamSites.filter(s => sites.includes(s.id)).map(s => s.id);
      S.advisories.unshift({id: 'AD-' + pad(S.advisories.length + 1), d: TODAY, by: myName(), sev, title, body, sites: chosen});
      audit('Advisory published', title, chosen.map(sShort).join(', '));
      commit();
      closeSheet();
      toast('Advisory published to field teams');
    };

    return (
      <View>
        <Input label="Title" value={title} onChangeText={setTitle} placeholder="e.g. Early blight risk after rain" />
        <Input label="Advice for the field team" value={body} onChangeText={setBody} multiline />
        <Select label="Importance" value={sev} onChange={setSev} options={[['Normal', 'Information'], ['High', 'Important']]} />
        <Heading>Sites</Heading>
        {teamSites.map(s => (
          <Check key={s.id} label={s.name} value={sites.includes(s.id)}
            onChange={on => setSites(old => (on ? [...old, s.id] : old.filter(x => x !== s.id)))} />
        ))}
        <SheetButtons submit="Publish" onSubmit={publish} />
      </View>
    );
  });
}

function AdvisoriesTab() {
  return (
    <Screen>
      <Button title="+ New advisory" size="lg" onPress={advisorySheet} style={{marginBottom: 12}} />
      <Note tone="acc">Advisories appear on the supervisor's and field associates' home screens for the selected sites.</Note>
      {S.advisories.map(a => (
        <Card key={a.id}>
          <Row style={{alignItems: 'flex-start'}}>
            <View style={{flex: 1}}>
              <T weight="semi">{a.title}</T>
              <T size={12.5} mute>{`${fd(a.d)} · ${a.by} · ${a.sites.map(sShort).join(', ')}`}</T>
            </View>
            <Badge label={a.sev === 'High' ? 'Important' : 'Info'} tone={a.sev === 'High' ? 'warn' : 'info'} />
          </Row>
          <T size={14} style={{marginTop: 8}}>{a.body}</T>
          <Button title="Share" size="sm" variant="soft" onPress={() => shareAdvisory(a)} style={{alignSelf: 'flex-start', marginTop: 10}} />
        </Card>
      ))}
    </Screen>
  );
}

/* ---------- role ---------- */

export default {
  name: 'Crop Program',
  sub: () => `${S.programs.filter(p => p.status === 'Active').length} active protocols · ${S.ops.filter(o => o.d === TODAY && !o.skip).length} operations today`,
  tabs: [
    {key: 'calendar', title: 'Schedule', icon: 'cal', Component: ScheduleTab},
    {key: 'protocols', title: 'Protocols', icon: 'flask', Component: ProtocolsTab},
    {key: 'blocks', title: 'Blocks', icon: 'grid', Component: BlocksTab},
    {key: 'inputs', title: 'Inputs', icon: 'box', Component: InputsTab},
    {key: 'advisories', title: 'Advisories', icon: 'bell', Component: AdvisoriesTab},
  ],
  details: {
    protocol: {title: id => (tpl(id) || {}).name || 'Protocol', Component: ProtocolDetail},
    block: {title: id => (unit(id) ? where(unit(id).site, id) : 'Block'), Component: BlockDetail},
  },
};
