import React, {useState} from 'react';
import {View} from 'react-native';
import Svg, {Circle, G, Text as SvgText} from 'react-native-svg';
import {APP, S, T as TODAY, compliance, dAdd, fd, ft, fq, inr, inputCost, labourCost, leafAt, me, onHand, poStage, poVal, scopeIds, scopeSites, uLabel, sName, where} from './core/engine';
import * as native from './native';
import {activity, tasks} from './session';
import {Badge, Button, Empty, Heading, Input, KPIs, ListItem, Row, T, openSheet, closeSheet, useColors} from './ui';

function Search() {
  const [q, setQ] = useState('');
  const k = q.trim().toLowerCase();
  const has = s => String(s).toLowerCase().includes(k);
  const ids = scopeIds();
  const groups = k.length < 2 ? [] : [
    ['Sites', S.sites.filter(s => ids.has(s.id) && has(s.name)).map(s => ({key: s.id, icon: 'map', title: s.name, sub: s.acres + ' acres', right: <Badge label={s.status} />, onPress: () => openSite(s.id)}))],
    ['Blocks', S.units.filter(u => ids.has(u.site) && !u.to && (has(u.crop) || has(uLabel(u.id)))).map(u => ({key: u.id, icon: 'grid', title: where(u.site, u.id), sub: `${u.crop} · ${u.area} ac`}))],
    ['Jobs', S.jobs.filter(j => ids.has(j.site) && (APP !== 'field' || j.fa === me().id) && (has(j.act) || has(j.title) || has(j.id) || has(sName(j.site)))).slice(-30).reverse().map(j => ({key: j.id, icon: 'clip', title: `${j.act} · ${where(j.site, j.unit)}`, sub: `${j.id} · ${fd(j.d)} · ${j.title}`, right: <Badge label={j.st} />}))],
    ['Products', ['owner', 'store', 'program'].includes(APP) ? S.products.filter(p => has(p.name) || has(p.cat)).map(p => ({key: p.id, icon: 'box', title: p.name, sub: p.cat, right: fq(onHand(p.id), p.id)})) : []],
    ['People', (APP === 'owner' ? S.users : []).filter(u => has(u.name) || has(u.title)).map(u => ({key: u.id, icon: 'users', title: u.name, sub: u.title}))],
  ].filter(g => g[1].length);
  return (
    <View style={{minHeight: 320}}>
      <Input value={q} onChangeText={setQ} placeholder="Site, crop, job, product, person" autoFocus />
      {k.length < 2 ? <Empty>Type at least 2 letters.</Empty> : !groups.length ? <Empty>Nothing found</Empty> : null}
      {groups.map(([name, rows]) => (
        <View key={name}>
          <Heading>{`${name} · ${rows.length}`}</Heading>
          {rows.slice(0, 6).map(({key, ...r}) => <ListItem key={key} {...r} />)}
        </View>
      ))}
    </View>
  );
}
export const openSearch = () => openSheet('Search', Search);

/** Notifications: what is waiting on this person, then recent activity they may see. */
export const openActivity = go =>
  openSheet('Notifications', () => {
    const todo = tasks();
    const log = activity();
    return (
      <View>
        <Heading>Needs your attention</Heading>
        {todo.length ? todo.map(t => <ListItem key={t.title} icon={t.icon} title={t.title} right={<T mute>›</T>} onPress={() => { closeSheet(); go(t.tab); }} />) : <Empty>You are all caught up</Empty>}
        <Heading>Recent activity</Heading>
        {log.length ? log.slice(0, 40).map((a, i) => <ListItem key={i} title={a.action} sub={`${a.user} · ${ft(a.t)}${a.detail ? '\n' + a.detail : ''}`} />) : <Empty>Nothing yet</Empty>}
      </View>
    );
  });

function openSite(id) {
  const s = S.sites.find(x => x.id === id);
  openSheet(s.name, () => {
    const ids = new Set([id]);
    const from = dAdd(TODAY, -30);
    const k = compliance(ids, from, TODAY);
    return (
      <View>
        <KPIs items={[
          {label: 'On schedule', value: k.due ? k.pct + '%' : '—', sub: `${k.done} of ${k.due} · 30 days`},
          {label: 'Overdue', value: k.over, tone: k.over ? 'bad' : 'ok'},
          {label: 'Labour cost', value: inr(labourCost(ids, from, TODAY))},
          {label: 'Input cost', value: inr(inputCost(ids, from, TODAY))},
        ]} />
        <Heading>Blocks</Heading>
        {leafAt(id, TODAY).map(u => <ListItem key={u.id} title={uLabel(u.id)} sub={u.crop} right={u.area + ' ac'} />)}
        <Button title="Share location" variant="soft" style={{marginTop: 12}} onPress={() => native.shareText(s.name, `${s.name}\nhttps://maps.google.com/?q=${s.lat.toFixed(6)},${s.lng.toFixed(6)}`)} />
      </View>
    );
  });
}

function SiteMap() {
  const c = useColors();
  const sites = scopeSites();
  const lats = sites.map(s => s.lat);
  const lngs = sites.map(s => s.lng);
  const [a, b, lo, hi] = [Math.min(...lats), Math.max(...lats), Math.min(...lngs), Math.max(...lngs)];
  const from = dAdd(TODAY, -30);
  return (
    <View>
      <View style={{backgroundColor: c.sunk, borderRadius: 14, marginBottom: 10}}>
        <Svg width="100%" height={300} viewBox="0 0 360 300">
          {sites.map(s => {
            const x = 24 + (hi === lo ? 0.5 : (s.lng - lo) / (hi - lo)) * 312;
            const y = 24 + (b === a ? 0.5 : (b - s.lat) / (b - a)) * 252;
            const k = compliance(new Set([s.id]), from, TODAY);
            const col = s.status !== 'Active' || !k.due ? c.mute : k.pct >= 80 ? c.ok : k.pct >= 60 ? c.warn : c.bad;
            return (
              <G key={s.id} onPress={() => openSite(s.id)}>
                <Circle cx={x} cy={y} r={Math.max(8, Math.min(16, Math.sqrt(s.acres) * 1.4))} fill={col} fillOpacity={0.85} stroke={c.surface} strokeWidth={2} />
                {/* names only when few enough to stay readable; the owner's 20 sites get numbers */}
                <SvgText x={x} y={sites.length > 6 ? y + 3.5 : y - 20} fontSize={sites.length > 6 ? 9 : 12} fontWeight="bold" textAnchor={x > 280 && sites.length <= 6 ? 'end' : x < 80 && sites.length <= 6 ? 'start' : 'middle'} fill={sites.length > 6 ? '#fff' : c.ink}>
                  {sites.length > 6 ? s.id.slice(1) : s.name}
                </SvgText>
              </G>
            );
          })}
        </Svg>
      </View>
      <T size={12} mute>Circle size is acreage, colour is on-schedule work in the last 30 days. Tap a circle for the site.</T>
      <Row wrap style={{marginTop: 8}}><Badge label="80% and above" tone="ok" /><Badge label="60–79%" tone="warn" /><Badge label="Under 60%" tone="bad" /></Row>
    </View>
  );
}

const REPORTS = {
  'Site performance (30 days)': () => {
    const from = dAdd(TODAY, -30);
    return [['Site', 'Acres', 'On schedule %', 'Overdue', 'Labour ₹', 'Input ₹'], scopeSites().map(s => {
      const ids = new Set([s.id]);
      const k = compliance(ids, from, TODAY);
      return [s.name, s.acres, k.pct, k.over, Math.round(labourCost(ids, from, TODAY)), Math.round(inputCost(ids, from, TODAY))];
    })];
  },
  'Jobs': () => [['Job', 'Date', 'Activity', 'Site', 'Status'], S.jobs.filter(j => scopeIds().has(j.site) && (APP !== 'field' || j.fa === me().id)).map(j => [j.id, j.d, j.act, where(j.site, j.unit), j.st])],
  'Stock on hand': () => [['Product', 'Category', 'On hand', 'Unit'], S.products.map(p => [p.name, p.cat, onHand(p.id), p.uom])],
  'Purchase orders': () => [['Order', 'Stage', 'Value ₹'], S.pos.map(o => [o.id, poStage(o), Math.round(poVal(o))])],
};

function Report({name}) {
  const run = fn => {
    const [head, rows] = REPORTS[name]();
    fn(head, rows);
  };
  return (
    <ListItem icon="list" title={name}>
      <Row style={{marginTop: 6}}>
        <Button title="Excel (CSV)" size="sm" variant="soft" onPress={() => run((h, r) => native.shareCsv(`${name}-${TODAY}.csv`, [h, ...r]))} />
        <Button title="PDF / Print" size="sm" variant="soft" onPress={() => run((h, r) => { closeSheet(); native.printTable(`${name} · ${fd(TODAY)}`, h, r); })} />
      </Row>
    </ListItem>
  );
}

export const openTools = () =>
  openSheet('Tools', () => {
    const list = {
      owner: Object.keys(REPORTS),
      program: ['Site performance (30 days)', 'Stock on hand'],
      supervisor: ['Site performance (30 days)', 'Jobs'],
      field: ['Jobs'],
      store: ['Stock on hand', 'Purchase orders'],
    }[APP];
    return (
      <View>
        {['owner', 'program', 'supervisor'].includes(APP) ? <ListItem icon="map" title="Site map" sub="All your sites, coloured by performance" onPress={() => openSheet('Site map', SiteMap)} /> : null}
        <Heading>Export and share</Heading>
        {list.map(n => <Report key={n} name={n} />)}
      </View>
    );
  });
