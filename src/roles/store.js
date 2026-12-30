/* Store & Purchase: FIFO issue, stock, purchasing, harvest receipts and sales dispatch. */
import React, {useState} from 'react';
import {Pressable, View} from 'react-native';
import {pick, types} from '@react-native-documents/picker';
import {
  S, T as TODAY, U, PO_LIMIT, SOST, audit,cust, expFor, expiring, fd, fq, ft, inr, inrS, isoD, issue, issueMR, job,
  lowStock, mrOf, myName, nowS, num, onHand, pad, plan, poStage, poVal, prod, r6, receipt, receiveHarvest, reserved,
  sName, stockVal, sum, supp, transfer, where, whs,
} from '../core/engine';
import {commit, refresh, useDB} from '../store';
import {
  Badge, Button, Card, Check, Chips, Empty, Field, Heading, Input, KPIs, ListItem, Note, Row, Screen, Search, Segmented,
  Select, SheetButtons, Stepper, T, Table, closeSheet, openSheet, toast, useColors,
} from '../ui';

/* ---------- helpers ---------- */

const byAge = (a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : a.seq - b.seq);
const poById = id => S.pos.find(o => o.id === id);
const soById = id => S.sos.find(o => o.id === id);
const nonProduce = () => S.products.filter(p => p.cat !== 'Produce');
const whOptions = pid => S.whs.map(w => [w.id, w.name + ' · ' + fq(onHand(pid, w.id), pid)]);
const whNames = () => S.whs.map(w => [w.id, w.name]);
const firstStoreWith = pid => (S.whs.find(w => onHand(pid, w.id) > 0) || S.whs[0]).id;
const validDate = v => /^\d{4}-\d{2}-\d{2}$/.test(v) && isoD(new Date(v + 'T00:00:00')) === v;

/** Key and value pairs. rows: [[label, value]]; falsy rows are skipped. */
function KV({rows, style}) {
  return (
    <View style={[{gap: 6}, style]}>
      {rows.filter(Boolean).map(([k, v]) => (
        <Row key={k} gap={10} style={{alignItems: 'flex-start'}}>
          <T size={13} mute style={{width: 112}}>{k}</T>
          <View style={{flex: 1}}>{typeof v === 'string' || typeof v === 'number' ? <T size={13.5}>{v}</T> : v}</View>
        </Row>
      ))}
    </View>
  );
}

/** Buttons at the foot of a detail sheet. actions: [[label, onPress, variant]] */
function Actions({actions}) {
  if (!actions.length) return null;
  return (
    <Row wrap style={{marginTop: 16}}>
      {actions.map(([label, onPress, variant]) => (
        <Button key={label} title={label} variant={variant} onPress={onPress} style={{flexGrow: 1, flexBasis: 90}} />
      ))}
    </Row>
  );
}

function FifoTable({p, w, q, mode = 'issue'}) {
  if (!p || !w || !(q > 0)) return null;
  const pr = prod(p);
  const pl = plan(p, w, q);
  const got = q - pl.short;
  return (
    <Card flat style={{marginTop: 12, marginBottom: 0}}>
      <T size={12} weight="bold" style={{marginBottom: 4}}>FIFO {mode} preview · oldest layer first</T>
      <Table
        head={['Layer', 'Qty', 'Rate', 'Cost']}
        widths={[108, 68, 52, 68]}
        rows={[
          ...pl.rows.map(r => [
            <View key="layer">
              <T size={13}>{fd(r.l.d)}</T>
              <T size={11} mute>{r.l.ref || ''}</T>
            </View>,
            fq(r.q, pr),
            inr(r.c),
            inr(r.q * r.c),
          ]),
          ['Total', fq(got, pr), got > 0 ? inr(pl.cost / got) : '', inr(pl.cost)],
        ]}
      />
      {pl.short ? (
        <View style={{marginTop: 8}}>
          <Note tone="bad">Short by {fq(pl.short, pr)} in {whs(w).name}</Note>
        </View>
      ) : (
        <T size={12} mute style={{marginTop: 8}}>Left in {whs(w).name} afterwards: {fq(Math.max(onHand(p, w) - q, 0), pr)}</T>
      )}
    </Card>
  );
}

/* ---------- material issue ---------- */

function issueSheet(m, pid, wPre) {
  const direct = !m;
  const p = prod(m ? m.p : pid);
  const w0 = wPre || (m ? (onHand(m.p, m.w) >= m.qty ? m.w : 'W0') : firstStoreWith(pid));
  const siteList = S.sites.filter(s => S.whs.some(w => w.site === s.id));

  openSheet(direct ? 'Issue · ' + p.name : 'Issue ' + m.id, function IssueBody() {
    useDB();
    const [w, setW] = useState(w0);
    const [q, setQ] = useState(m ? String(m.qty) : '');
    const [siteId, setSiteId] = useState(siteList[0]?.id);
    const [note, setNote] = useState('');

    const submit = () => {
      const qty = +q;
      if (!(qty > 0)) return toast('Enter a quantity', 'bad');
      if (m && qty > m.qty) return toast('Cannot issue more than requested', 'bad');
      try {
        let t;
        if (m) {
          t = issueMR(m, w, qty);
          audit('Material issued', m.id, fq(qty, m.p) + ' ' + p.name + ' from ' + whs(m.w).name + ' · ' + inr(t.cost));
        } else {
          t = issue(p.id, w, qty, TODAY, 'Direct', note || 'Direct issue');
          t.site = siteId;
          audit('Stock issued', t.id, fq(qty, p) + ' ' + p.name + ' · ' + inr(t.cost));
        }
        commit();
        closeSheet();
        toast('Issued · FIFO cost ' + inr(t.cost));
      } catch (e) {
        toast(e.message, 'bad');
      }
    };

    return (
      <View>
        <T size={12.5} mute>
          {m ? m.by + ' · ' + job(m.job).act + ' · ' + where(m.site, job(m.job).unit) : 'Direct issue without a field request, e.g. for a store-side job.'}
        </T>
        <Select label="From store" value={w} options={whOptions(p.id)} onChange={setW} />
        <Input label={'Quantity (' + p.uom + ')'} value={q} onChangeText={setQ} keyboardType="decimal-pad" />
        {direct ? (
          <>
            <Select label="Charge to site" value={siteId} options={siteList.map(s => [s.id, s.name])} onChange={setSiteId} />
            <Input label="Purpose" value={note} onChangeText={setNote} placeholder="e.g. Nursery drench" />
          </>
        ) : null}
        <FifoTable p={p.id} w={w} q={+q} />
        <SheetButtons submit="Issue" onSubmit={submit} />
      </View>
    );
  });
}

function rejectSheet(m) {
  openSheet('Cannot issue ' + m.id, function RejectBody() {
    const [r, setR] = useState('');
    const submit = () => {
      if (!r) return toast('Give a reason', 'bad');
      m.st = 'Rejected';
      m.note = r;
      audit('Material request declined', m.id, m.note);
      commit();
      closeSheet();
    };
    return (
      <View>
        <Input label="Reason (the associate sees this)" value={r} onChangeText={setR} placeholder="e.g. Out of stock, expected Friday" />
        <SheetButtons submit="Send back" onSubmit={submit} />
      </View>
    );
  });
}

/* ---------- stock movements ---------- */

function txSheet(id) {
  const t = S.txns.find(x => x.id === id);
  if (!t) return;
  const p = prod(t.p);
  openSheet(t.id + ' · ' + t.type, function TxBody() {
    return (
      <View>
        <KV
          rows={[
            ['Item', p.name],
            ['Quantity', fq(t.qty, p)],
            ['Date', fd(t.d)],
            t.from && ['From', whs(t.from).name],
            t.to && ['To', whs(t.to).name],
            ['Value', p.cat === 'Produce' ? 'Not costed yet' : inr(t.cost)],
            ['By', t.by],
            t.ref && ['Reference', t.ref],
            t.note && ['Note', t.note],
          ]}
        />
        {t.alloc ? (
          <>
            <Heading>Cost layers used</Heading>
            <Table head={['Layer', 'Qty', 'Rate', 'Cost']} widths={[86, 80, 60, 80]} rows={t.alloc.map(a => [fd(a.ld), fq(a.q, p), inr(a.c), inr(a.q * a.c)])} />
          </>
        ) : null}
      </View>
    );
  });
}

function prodSheet(pid) {
  const p = prod(pid);
  openSheet(p.name, function ProductBody() {
    useDB();
    const ws = S.whs.filter(w => onHand(pid, w.id) > 0);
    const actions = [
      ['Transfer', () => transferSheet(pid), 'soft'],
      ['Adjust', () => adjustSheet(pid), 'soft'],
    ];
    if (p.cat !== 'Produce') actions.push(['Issue', () => issueSheet(null, pid)]);
    return (
      <View>
        <KV
          rows={[
            ['Category', p.cat],
            ['Unit', p.uom],
            p.reorder ? ['Reorder level', fq(p.reorder, p)] : null,
            ['On hand', <T key="v" size={13.5} weight="bold">{fq(onHand(pid), p)}{p.cat === 'Produce' ? '' : ' · ' + inr(stockVal(pid))}</T>],
            p.sup ? ['Usual supplier', supp(p.sup).name] : null,
          ]}
        />
        {ws.map(w => (
          <View key={w.id}>
            <Heading right={<T size={12} mute>{fq(onHand(pid, w.id), p)}</T>}>{w.name}</Heading>
            <Table
              head={['Layer · FIFO order', 'Left', 'Rate']}
              widths={[160, 90, 60]}
              rows={S.layers
                .filter(l => l.p === pid && l.w === w.id && l.rem > 1e-9)
                .sort(byAge)
                .map((l, i) => [
                  <View key="layer">
                    <T size={13}>{(i === 0 ? '▶ ' : '') + fd(l.d)}</T>
                    <T size={11} mute>{l.ref}</T>
                  </View>,
                  fq(l.rem, p),
                  inr(l.c),
                ])}
            />
          </View>
        ))}
        {!ws.length ? <Empty>Out of stock everywhere</Empty> : null}
        <T size={12} mute style={{marginTop: 8}}>▶ is the layer used next.</T>
        <Actions actions={actions} />
      </View>
    );
  });
}

function transferSheet(pid) {
  const p = prod(pid);
  const from0 = firstStoreWith(pid);
  const to0 = S.whs.find(x => x.id !== from0).id;
  openSheet('Transfer · ' + p.name, function TransferBody() {
    useDB();
    const [from, setFrom] = useState(from0);
    const [to, setTo] = useState(to0);
    const [q, setQ] = useState('');
    const submit = () => {
      const qty = +q;
      if (from === to) return toast('Choose a different destination', 'bad');
      if (!(qty > 0)) return toast('Enter a quantity', 'bad');
      try {
        const t = transfer(pid, from, to, qty, TODAY, 'TRF-' + ++S.seq);
        audit('Stock transferred', t.id, fq(qty, p) + ' ' + p.name + ' ' + whs(t.from).name + ' → ' + whs(t.to).name + ' · ' + inr(t.cost));
        commit();
        closeSheet();
        toast('Transferred at cost ' + inr(t.cost));
      } catch (e) {
        toast(e.message, 'bad');
      }
    };
    return (
      <View>
        <Select label="From" value={from} options={whOptions(pid)} onChange={setFrom} />
        <Select label="To" value={to} options={whNames()} onChange={setTo} />
        <Input label={'Quantity (' + p.uom + ')'} value={q} onChangeText={setQ} keyboardType="decimal-pad" />
        <FifoTable p={pid} w={from} q={+q} mode="transfer" />
        <T size={12} mute style={{marginTop: 8}}>Cost and original layer dates move with the stock.</T>
        <SheetButtons submit="Transfer" onSubmit={submit} />
      </View>
    );
  });
}

const ADJUST_REASONS = ['Physical count difference', 'Damaged or spilled', 'Expired and disposed', 'Entry correction'];

function adjustSheet(pid) {
  const p = prod(pid);
  openSheet('Adjust · ' + p.name, function AdjustBody() {
    useDB();
    const [w, setW] = useState(S.whs[0].id);
    const [dir, setDir] = useState('-');
    const [q, setQ] = useState('');
    const [r, setR] = useState('');
    const submit = () => {
      const qty = +q;
      if (!(qty > 0) || !r) return toast('Quantity and reason are required', 'bad');
      try {
        let t;
        if (dir === '-') {
          t = issue(pid, w, qty, TODAY, 'ADJ', r, 'Adjustment');
        } else {
          const last = S.layers.filter(l => l.p === pid).sort((a, b) => (a.rd < b.rd ? 1 : -1))[0];
          t = receipt(pid, w, qty, last ? last.c : p.std, TODAY, 'ADJ+', 'Adjustment', {note: r});
        }
        audit('Stock adjustment', t.id, dir + fq(qty, p) + ' ' + p.name + ' · ' + whs(w).name + ' · ' + r);
        commit();
        closeSheet();
        toast('Adjustment posted');
      } catch (e) {
        toast(e.message, 'bad');
      }
    };
    return (
      <View>
        <Select label="Store" value={w} options={whOptions(pid)} onChange={setW} />
        <Field label="Direction">
          <Segmented options={[['-', 'Decrease'], ['+', 'Increase']]} value={dir} onChange={setDir} />
        </Field>
        <Input label={'Qty (' + p.uom + ')'} value={q} onChangeText={setQ} keyboardType="decimal-pad" />
        <Select label="Reason" value={r} options={ADJUST_REASONS.map(x => [x, x])} onChange={setR} />
        <View style={{marginTop: 12}}>
          <Note tone="warn">Policy still to agree: decreases use FIFO layers; increases are valued at the latest layer cost.</Note>
        </View>
        <SheetButtons submit="Post adjustment" onSubmit={submit} />
      </View>
    );
  });
}

/* ---------- purchasing ---------- */

function newPrSheet({ind: indId, low} = {}) {
  const ind = indId && S.indents.find(i => i.id === indId);
  const ins = nonProduce();
  const lines = ind
    ? ind.lines
    : low
    ? lowStock().slice(0, 6).map(p => ({p: p.id, qty: Math.ceil(p.reorder * 2 - onHand(p.id))}))
    : [{p: ins[0].id, qty: ''}];
  const initial = [...lines, {p: '', qty: ''}, {p: '', qty: ''}]
    .slice(0, Math.max(3, lines.length + 1))
    .map(l => ({p: l.p, q: String(l.qty), r: l.p ? String(prod(l.p).std) : ''}));

  openSheet(ind ? 'Purchase request · ' + ind.id : 'Purchase request', function PurchaseRequestBody() {
    const [sup, setSup] = useState(ind ? prod(ind.lines[0].p).sup : 'SP2');
    const [w, setW] = useState(ind ? ind.w : 'W0');
    const [rows, setRows] = useState(initial);
    const setRow = (i, patch) => setRows(cur => cur.map((row, j) => (j === i ? {...row, ...patch} : row)));
    const value = rows.reduce((s, row) => s + (row.p ? (+row.q || 0) * (+row.r || 0) : 0), 0);

    const submit = () => {
      const chosen = rows.filter(row => row.p && +row.q > 0);
      if (!chosen.length) return toast('Add at least one item with a quantity', 'bad');
      const o = {
        id: 'PO-' + pad(S.pos.length + 1, 4),
        sup,
        d: TODAY,
        w,
        lines: chosen.map(row => ({p: row.p, qty: +row.q, rate: +row.r || prod(row.p).std, recv: 0})),
        approved: false,
        grns: [],
        inv: null,
        paid: null,
        ret: [],
        by: myName(),
        ind: ind ? ind.id : null,
      };
      o.approved = poVal(o) <= PO_LIMIT;
      S.pos.push(o);
      if (ind) {
        ind.st = 'PO raised';
        ind.po = o.id;
      }
      audit(o.approved ? 'Purchase order placed' : 'Purchase request sent for approval', o.id, supp(o.sup).name + ' · ' + inr(poVal(o)));
      U.st_pt = 'orders';
      U.st_ps = 'all';
      commit();
      closeSheet();
      toast(o.approved ? o.id + ' placed with supplier' : o.id + ' sent to the owner for approval');
    };

    return (
      <View>
        <Select label="Supplier" value={sup} options={S.suppliers.map(s => [s.id, s.name])} onChange={setSup} />
        <Select label="Deliver to" value={w} options={whNames()} onChange={setW} />
        {rows.map((row, i) => (
          <View key={i}>
            <Select
              label={i ? 'Item ' + (i + 1) : 'Item'}
              value={row.p}
              options={[...(i ? [['', '—']] : []), ...ins.map(p => [p.id, p.name])]}
              onChange={v => setRow(i, v ? {p: v, r: String(prod(v).std)} : {p: v})}
            />
            <Row gap={10}>
              <View style={{flex: 1}}>
                <Input label="Qty" value={row.q} onChangeText={v => setRow(i, {q: v})} keyboardType="decimal-pad" />
              </View>
              <View style={{flex: 1}}>
                <Input label="Rate ₹" value={row.r} onChangeText={v => setRow(i, {r: v})} keyboardType="decimal-pad" />
              </View>
            </Row>
          </View>
        ))}
        <View style={{marginTop: 14}}>
          <Note>
            Order value {inr(value)} · {value > PO_LIMIT ? 'needs owner approval (above ' + inr(PO_LIMIT) + ')' : 'within your limit, goes straight to the supplier'}
          </Note>
        </View>
        <SheetButtons submit="Submit" onSubmit={submit} />
      </View>
    );
  });
}

function poSheet(id) {
  openSheet(id, function OrderBody() {
    useDB();
    const o = poById(id);
    const stage = poStage(o);
    const received = sum(o.lines, l => l.recv * l.rate);
    const actions = [];
    if (['Ordered', 'Part received'].includes(stage)) actions.push(['Receive goods', () => grnSheet(id)]);
    if (['Received', 'Part received'].includes(stage) && !o.inv) actions.push(['Add invoice', () => invoiceSheet(id), 'soft']);
    if (o.grns.length && !o.paid) actions.push(['Return', () => returnSheet(id), 'bad']);
    return (
      <View>
        <Stepper
          steps={['Approval', 'Ordered', 'Received', 'Invoiced', 'Paid']}
          current={stage === 'Awaiting owner' || stage === 'Rejected' ? 'Approval' : stage === 'Part received' ? 'Received' : stage}
          rejected={stage === 'Rejected'}
        />
        {o.rej ? <Note tone="bad">Rejected by owner: {o.rej}</Note> : null}
        <KV
          style={{marginTop: 8}}
          rows={[
            ['Supplier', supp(o.sup).name],
            ['Date', fd(o.d)],
            ['Deliver to', whs(o.w).name],
            ['Status', (
              <Row key="s" wrap>
                <Badge label={stage} />
                {o.apprBy ? <T size={13}>approved by {o.apprBy}</T> : null}
              </Row>
            )],
            o.ind ? ['Indent', o.ind] : null,
          ]}
        />
        <Heading>Lines</Heading>
        <Table
          head={['Item', 'Ordered', 'Received', 'Rate']}
          widths={[104, 74, 74, 62]}
          rows={[
            ...o.lines.map(l => [prod(l.p).name, fq(l.qty, l.p), fq(l.recv, l.p), inr(l.rate)]),
            [<T key="t" size={13} weight="bold">Order value</T>, '', '', <T key="v" size={13} weight="bold">{inr(poVal(o))}</T>],
          ]}
        />
        {o.grns.length ? (
          <>
            <Heading>Goods receipts</Heading>
            {o.grns.map(g => <T key={g.no} size={13} mute>{g.no} · {fd(g.d)}</T>)}
          </>
        ) : null}
        {o.inv ? (
          <>
            <Heading>Supplier invoice</Heading>
            <KV
              rows={[
                ['Number', o.inv.no],
                ['Amount', inr(o.inv.amt)],
                ['File', o.inv.file],
                ['Match', Math.abs(o.inv.amt - received) < 1
                  ? <Badge key="m" label="Matches goods received" tone="ok" />
                  : <Badge key="m" label={'Differs by ' + inr(o.inv.amt - received)} tone="warn" />],
              ]}
            />
          </>
        ) : null}
        <View style={{marginTop: 10}}>
          {o.paid ? <Note tone="ok">Paid {fd(o.paid.d)} · {o.paid.ref}</Note> : null}
          {(o.ret || []).map((r, i) => (
            <Note key={i} tone="warn">Returned {fq(r.q, r.p)} {prod(r.p).name} on {fd(r.d)} · {r.reason}</Note>
          ))}
        </View>
        <Actions actions={actions} />
      </View>
    );
  });
}

function grnSheet(id) {
  const o = poById(id);
  openSheet('Goods receipt · ' + o.id, function ReceiptBody() {
    const [qtys, setQtys] = useState(() => o.lines.map(l => String(r6(l.qty - l.recv))));
    const [ref, setRef] = useState('');
    const [date, setDate] = useState(TODAY);

    const submit = () => {
      const qs = o.lines.map((l, i) => Math.max(0, Math.min(+qtys[i] || 0, l.qty - l.recv)));
      if (!qs.some(q => q > 0)) return toast('Nothing to receive', 'bad');
      if (!validDate(date) || date > TODAY) return toast('Receipt date must be YYYY-MM-DD, not after today', 'bad');
      const no = 'GRN-' + pad(S.pos.reduce((a, x) => a + x.grns.length, 0) + 1, 4);
      o.lines.forEach((l, i) => {
        if (qs[i] > 0) {
          receipt(l.p, o.w, qs[i], l.rate, date, o.id + ' / ' + no, 'Receipt', {exp: expFor(l.p, date), note: ref});
          l.recv += qs[i];
        }
      });
      o.grns.push({no, d: date});
      audit('Goods received', o.id + ' / ' + no, qs.map((q, i) => (q ? fq(q, o.lines[i].p) + ' ' + prod(o.lines[i].p).name : '')).filter(Boolean).join(', '));
      commit();
      toast(no + ' posted · new cost layers created');
      poSheet(o.id);
    };

    return (
      <View>
        <T size={12.5} mute>Into <T size={12.5} weight="bold">{whs(o.w).name}</T>. Part deliveries are fine.</T>
        {o.lines.map((l, i) => (
          <Input
            key={i}
            label={prod(l.p).name + ' · pending ' + fq(l.qty - l.recv, l.p)}
            value={qtys[i]}
            onChangeText={v => setQtys(cur => cur.map((x, j) => (j === i ? v : x)))}
            keyboardType="decimal-pad"
          />
        ))}
        <Input label="Supplier delivery note" value={ref} onChangeText={setRef} placeholder="DN-…" />
        <Input label="Receipt date (YYYY-MM-DD)" value={date} onChangeText={setDate} keyboardType="numbers-and-punctuation" />
        <SheetButtons submit="Post receipt" onSubmit={submit} />
      </View>
    );
  });
}

function invoiceSheet(id) {
  const o = poById(id);
  const received = sum(o.lines, l => l.recv * l.rate);
  openSheet('Supplier invoice · ' + o.id, function InvoiceBody() {
    const [no, setNo] = useState('');
    const [amt, setAmt] = useState(String(r6(received)));
    const [date, setDate] = useState(TODAY);
    const [file, setFile] = useState('');

    const attach = async () => {
      try {
        const [f] = await pick({type: [types.images, types.pdf]});
        setFile(f.name || 'Attached file');
      } catch (e) {
        if (e?.code !== 'OPERATION_CANCELED') toast('Could not attach the file', 'bad');
      }
    };
    const submit = () => {
      if (!no) return toast('Invoice number is required', 'bad');
      if (!validDate(date)) return toast('Invoice date must be YYYY-MM-DD', 'bad');
      o.inv = {no, amt: +amt, d: date, file: file || 'No file attached'};
      audit('Supplier invoice', o.id, o.inv.no + ' · ' + inr(o.inv.amt));
      commit();
      toast('Invoice saved · owner can now pay it');
      poSheet(o.id);
    };

    return (
      <View>
        <Input label="Invoice number" value={no} onChangeText={setNo} placeholder="e.g. NAI/2026/1182" autoCapitalize="characters" />
        <Input label="Amount (₹)" value={amt} onChangeText={setAmt} keyboardType="decimal-pad" />
        <T size={12} mute style={{marginTop: 6}}>Value of goods received: {inr(received)}</T>
        <Input label="Invoice date (YYYY-MM-DD)" value={date} onChangeText={setDate} keyboardType="numbers-and-punctuation" />
        <Field label="Attach invoice">
          <Button title={file || 'Choose file'} variant="soft" onPress={attach} />
        </Field>
        <SheetButtons submit="Save invoice" onSubmit={submit} />
      </View>
    );
  });
}

function returnSheet(id) {
  const o = poById(id);
  const received = o.lines.map((l, i) => ({l, i})).filter(x => x.l.recv > 0);
  openSheet('Return to supplier · ' + o.id, function SupplierReturnBody() {
    const [line, setLine] = useState(received.length ? received[0].i : 0);
    const [q, setQ] = useState('');
    const [r, setR] = useState('Damaged on arrival');

    const submit = () => {
      const l = o.lines[line];
      const qty = +q;
      if (!(qty > 0) || qty > l.recv) return toast('Check the quantity', 'bad');
      try {
        issue(l.p, o.w, qty, TODAY, o.id, r, 'Purchase Return');
        l.recv -= qty;
        o.ret.push({p: l.p, q: qty, d: TODAY, reason: r});
        audit('Purchase return', o.id, fq(qty, l.p) + ' ' + prod(l.p).name);
        commit();
        poSheet(o.id);
      } catch (e) {
        toast(e.message, 'bad');
      }
    };

    return (
      <View>
        <Select label="Item" value={line} options={received.map(({l, i}) => [i, prod(l.p).name + ' · received ' + fq(l.recv, l.p)])} onChange={setLine} />
        <Input label="Quantity" value={q} onChangeText={setQ} keyboardType="decimal-pad" />
        <Input label="Reason" value={r} onChangeText={setR} />
        <SheetButtons submit="Post return" onSubmit={submit} />
      </View>
    );
  });
}

/* ---------- harvest receipts ---------- */

function harvestSheet(id) {
  const h = S.harvests.find(x => x.id === id);
  openSheet('Receive ' + h.id, function HarvestBody() {
    const [a, setA] = useState(String(h.acc));
    const [w, setW] = useState(h.w);
    const [edited, setEdited] = useState(false);
    const df = +a - h.acc;

    const submit = () => {
      const acc = +a;
      if (!(acc >= 0) || acc > h.qty) return toast('Accepted must be between 0 and ' + num(h.qty) + ' kg', 'bad');
      h.w = w;
      receiveHarvest(h, acc);
      audit('Harvest received', h.id, num(acc) + ' kg ' + h.crop + ' → ' + whs(h.w).name);
      commit();
      closeSheet();
      toast(num(acc) + ' kg ' + h.crop + ' added to ' + whs(h.w).name);
    };

    return (
      <View>
        <KV
          rows={[
            ['Crop', h.crop + ' · grade ' + h.grade],
            ['From', where(h.site, h.unit) + ' · ' + h.by],
            ['Field count', num(h.qty) + ' kg harvested · ' + num(h.acc) + ' kg accepted'],
          ]}
        />
        <Input
          label="Weighed and accepted (kg)"
          value={a}
          onChangeText={v => {
            setA(v);
            setEdited(true);
          }}
          keyboardType="decimal-pad"
        />
        {edited ? <WeighDifference df={df} h={h} /> : null}
        <Select label="Store" value={w} options={whNames()} onChange={setW} />
        <SheetButtons submit="Post production receipt" onSubmit={submit} />
      </View>
    );
  });
}

function WeighDifference({df, h}) {
  const c = useColors();
  return (
    <T size={12} color={df && Math.abs(df) / h.qty > 0.05 ? c.warn : c.mute} style={{marginTop: 6}}>
      {df ? (df > 0 ? '+' : '') + num(df) + ' kg against the field count (' + num(h.acc) + ' kg)' : 'Matches the field count'}
    </T>
  );
}

/* ---------- sales ---------- */

function moveSO(o, stage) {
  o.stage = stage;
  o.h.push({st: stage, at: nowS(), by: myName()});
}

function allocate(id) {
  const o = soById(id);
  const free = onHand(o.p, o.w) - reserved(o.p, o.w, o.id);
  if (free < o.qty) return toast('Only ' + num(free) + ' kg free in ' + whs(o.w).name, 'bad');
  moveSO(o, 'Allocated');
  audit('Stock allocated', o.id, num(o.qty) + ' kg reserved');
  commit();
}

function soSheet(id) {
  openSheet(id, function SalesOrderBody() {
    useDB();
    const o = soById(id);
    const free = onHand(o.p, o.w) - reserved(o.p, o.w, o.id);
    const actions = [];
    if (o.stage === 'Order') actions.push(['Allocate stock', () => allocate(id)]);
    if (o.stage === 'Allocated') actions.push(['Dispatch', () => dispatchSheet(id)]);
    if (o.stage === 'Dispatched') actions.push(['Confirm delivery', () => deliverSheet(id)]);
    if (o.stage === 'Delivered' && (o.ret || 0) < o.qty) actions.push(['Sales return', () => salesReturnSheet(id), 'soft']);
    return (
      <View>
        <Stepper steps={SOST} current={o.stage} />
        <KV
          style={{marginTop: 8}}
          rows={[
            ['Customer', cust(o.cust).name],
            ['Product', num(o.qty) + ' kg ' + prod(o.p).name],
            ['From', whs(o.w).name + ' · ' + num(free) + ' kg free'],
            o.dc ? ['Dispatch', o.dc + ' · ' + o.veh] : null,
            o.del != null ? ['Delivered', num(o.del) + ' kg'] : null,
          ]}
        />
        {o.stage === 'Order' && free < o.qty ? (
          <View style={{marginTop: 12}}>
            <Note tone="bad">Only {num(free)} kg free in {whs(o.w).name}.</Note>
          </View>
        ) : null}
        <Actions actions={actions} />
      </View>
    );
  });
}

function dispatchSheet(id) {
  const o = soById(id);
  openSheet('Dispatch ' + o.id, function DispatchBody() {
    const [veh, setVeh] = useState('');
    const [drv, setDrv] = useState('');
    const [date, setDate] = useState(TODAY);

    const submit = () => {
      if (!veh) return toast('Vehicle number is required', 'bad');
      if (!validDate(date)) return toast('Dispatch date must be YYYY-MM-DD', 'bad');
      try {
        const tx = issue(o.p, o.w, o.qty, date, o.id, 'Dispatch to ' + cust(o.cust).name, 'Dispatch');
        o.tx = tx.id;
        o.dc = 'DC-' + (301 + S.sos.indexOf(o));
        o.veh = veh;
        moveSO(o, 'Dispatched');
        audit('Dispatched', o.id, o.dc + ' · ' + o.veh);
        commit();
        soSheet(o.id);
      } catch (e) {
        toast(e.message, 'bad');
      }
    };

    return (
      <View>
        <Input label="Vehicle number" value={veh} onChangeText={setVeh} placeholder="TS 08 UB 1234" autoCapitalize="characters" />
        <Input label="Driver" value={drv} onChangeText={setDrv} />
        <Input label="Dispatch date (YYYY-MM-DD)" value={date} onChangeText={setDate} keyboardType="numbers-and-punctuation" />
        <T size={12} mute style={{marginTop: 8}}>{num(o.qty)} kg leaves {whs(o.w).name} now, oldest lots first.</T>
        <SheetButtons submit="Dispatch" onSubmit={submit} />
      </View>
    );
  });
}

function deliverSheet(id) {
  const o = soById(id);
  openSheet('Confirm delivery · ' + o.id, function DeliveryBody() {
    const [q, setQ] = useState(String(o.qty));
    const [rem, setRem] = useState('');

    const submit = () => {
      const qty = +q;
      if (!(qty >= 0) || qty > o.qty) return toast('Check the quantity', 'bad');
      o.del = qty;
      moveSO(o, 'Delivered');
      audit('Delivery confirmed', o.id, num(qty) + ' kg');
      commit();
      soSheet(o.id);
    };

    return (
      <View>
        <Input label="Quantity the customer accepted (kg)" value={q} onChangeText={setQ} keyboardType="decimal-pad" />
        <Input label="Customer receipt or remarks" value={rem} onChangeText={setRem} />
        <SheetButtons submit="Confirm" onSubmit={submit} />
      </View>
    );
  });
}

function salesReturnSheet(id) {
  const o = soById(id);
  openSheet('Sales return · ' + o.id, function SalesReturnBody() {
    const [q, setQ] = useState('');
    const [w, setW] = useState(o.w);
    const [r, setR] = useState('Quality rejection at customer');

    const submit = () => {
      const qty = +q;
      if (!(qty > 0) || qty > o.qty - (o.ret || 0)) return toast('Check the quantity', 'bad');
      receipt(o.p, w, qty, 0, TODAY, o.id, 'Sales Return', {note: r});
      o.ret = (o.ret || 0) + qty;
      audit('Sales return', o.id, num(qty) + ' kg · ' + r);
      commit();
      soSheet(o.id);
    };

    return (
      <View>
        <Input label="Returned quantity (kg)" value={q} onChangeText={setQ} keyboardType="decimal-pad" />
        <Select label="Return to" value={w} options={whNames()} onChange={setW} />
        <Input label="Reason" value={r} onChangeText={setR} />
        <SheetButtons submit="Receive return" onSubmit={submit} />
      </View>
    );
  });
}

/* ---------- Requests tab ---------- */

function RequestCard({m}) {
  const c = useColors();
  const j = job(m.job);
  const p = prod(m.p);
  const a = onHand(m.p, m.w);
  const central = onHand(m.p, 'W0');
  const store = whs(m.w).name;
  return (
    <Card>
      <Row style={{alignItems: 'flex-start'}}>
        <View style={{flex: 1}}>
          <T size={16} weight="semi">{fq(m.qty, p)} · {p.name}</T>
          <T size={12.5} mute>{m.id} · {m.by} · {ft(m.at)}</T>
          <T size={12.5} mute>{j.act} · {where(m.site, j.unit)} · {j.id}</T>
        </View>
        <Badge label="Requested" />
      </Row>
      <Row wrap gap={14} style={{marginTop: 10}}>
        <T size={13} weight="semi" color={a < m.qty ? c.bad : c.ink}>{store}: {fq(a, p)}</T>
        {m.w !== 'W0' ? <T size={13} weight="semi" color={central < m.qty ? c.bad : c.ink}>Central: {fq(central, p)}</T> : null}
      </Row>
      {a < m.qty ? (
        <View style={{marginTop: 10}}>
          <Note tone="warn">Not enough at {store}. Issue from Central, issue part, or transfer stock first.</Note>
        </View>
      ) : null}
      <Row style={{marginTop: 10}}>
        <Button title="Can't issue" variant="bad" onPress={() => rejectSheet(mrOf(m.id))} />
        <Button
          title={a >= m.qty ? 'Issue from ' + store.replace(' Store', '') : central >= m.qty ? 'Issue from Central' : 'Issue part'}
          onPress={() => issueSheet(mrOf(m.id), null, a >= m.qty ? m.w : central >= m.qty ? 'W0' : undefined)}
          style={{flex: 1}}
        />
      </Row>
    </Card>
  );
}

function Requests() {
  const [view, setView] = useState('pending');
  const pend = S.mrs.filter(m => m.st === 'Requested');
  const done = S.mrs.filter(m => m.st === 'Issued').slice(0, 30);
  return (
    <Screen>
      <Segmented options={[['pending', 'Waiting (' + pend.length + ')'], ['issued', 'Issued']]} value={view} onChange={setView} />
      {view === 'pending' ? (
        <>
          <Note tone="acc">Field associates request material against a job. Issuing takes stock from the oldest cost layer first (FIFO) and charges it to that block.</Note>
          {pend.map(m => <RequestCard key={m.id} m={m} />)}
          {!pend.length ? (
            <Card>
              <T weight="bold" center style={{paddingTop: 8}}>No requests waiting</T>
              <Empty>Field associates send requests from their jobs. They appear here the moment they are sent.</Empty>
            </Card>
          ) : null}
        </>
      ) : (
        <Card>
          {done.map((m, i) => {
            const t = S.txns.find(x => x.id === m.tx);
            return (
              <ListItem
                key={m.id}
                title={fq(m.iss, m.p) + ' ' + prod(m.p).name}
                sub={m.id + ' · ' + where(m.site, job(m.job).unit) + ' · to ' + m.by}
                right={<T size={13} weight="bold">{inr(t ? t.cost : 0)}</T>}
                onPress={() => txSheet(m.tx)}
                last={i === done.length - 1}>
                <T size={12.5} mute>{whs(m.w).name} · {ft(m.issuedAt)}{m.ret ? ' · ' + fq(m.ret, m.p) + ' returned' : ''}</T>
              </ListItem>
            );
          })}
          {!done.length ? <Empty>None</Empty> : null}
        </Card>
      )}
    </Screen>
  );
}

/* ---------- Stock tab ---------- */

const COLS = [1.7, 1.15, 0.85, 1];

function StockRow({cells, onPress, head}) {
  const c = useColors();
  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      style={({pressed}) => [{flexDirection: 'row', gap: 6, alignItems: 'center', paddingVertical: head ? 4 : 11, borderBottomWidth: 1, borderColor: c.line}, pressed && {opacity: 0.7}]}>
      {cells.map((v, i) => (
        <View key={i} style={{flex: COLS[i], alignItems: i ? 'flex-end' : 'flex-start', gap: 3}}>
          {typeof v === 'string' ? <T size={head ? 11 : 13} weight={head ? 'bold' : 'regular'} mute={head}>{v}</T> : v}
        </View>
      ))}
    </Pressable>
  );
}

function StockList({wh}) {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('all');
  const cats = [...new Set(S.products.map(p => p.cat))];
  const low = lowStock();
  const exp = expiring();
  const q = query.toLowerCase();
  return (
    <>
      <KPIs
        columns={3}
        items={[
          {label: 'Stock value', value: inrS(stockVal(null, wh)), sub: 'at FIFO cost'},
          {label: 'Below reorder', value: low.length, sub: 'all stores', tone: low.length ? 'warn' : undefined},
          {label: 'Expiring · 45 days', value: exp.length, sub: 'layers'},
        ]}
      />
      {low.length ? (
        <Card>
          <T weight="bold">{low.length} items below reorder level</T>
          <T size={12.5} mute style={{marginBottom: 10}}>{low.slice(0, 4).map(p => p.name).join(', ') + (low.length > 4 ? '…' : '')}</T>
          <Button title="Raise purchase request" size="sm" variant="soft" onPress={() => newPrSheet({low: true})} />
        </Card>
      ) : null}
      <Search value={query} onChange={setQuery} placeholder="Search items" />
      <Chips options={[['all', 'All'], ...cats.map(c => [c, c])]} value={cat} onChange={setCat} />
      {cats
        .filter(c => cat === 'all' || cat === c)
        .map(c => {
          const ps = S.products.filter(
            p => p.cat === c && (!q || p.name.toLowerCase().includes(q)) && (onHand(p.id, wh) > 0 || (p.reorder && wh === 'all')),
          );
          if (!ps.length) return null;
          return (
            <View key={c}>
              <Heading>{c}</Heading>
              <Card>
                <StockRow head cells={['Item', 'On hand', 'Avg cost', 'Value']} />
                {ps.map(p => {
                  const qty = onHand(p.id, wh);
                  const v = stockVal(p.id, wh);
                  const isLow = p.reorder && onHand(p.id) < p.reorder;
                  const isExpiring = exp.some(l => l.p === p.id && (wh === 'all' || l.w === wh));
                  return (
                    <StockRow
                      key={p.id}
                      onPress={() => prodSheet(p.id)}
                      cells={[
                        <View key="n" style={{gap: 3}}>
                          <T size={13} weight="semi">{p.name}</T>
                          {isLow ? <Badge label="Low" tone="warn" /> : null}
                          {isExpiring ? <Badge label="Expiring" tone="bad" /> : null}
                        </View>,
                        fq(qty, p),
                        c === 'Produce' || !qty ? '—' : inr(v / qty),
                        c === 'Produce' ? '—' : inr(v),
                      ]}
                    />
                  );
                })}
              </Card>
            </View>
          );
        })}
    </>
  );
}

function LayerList({wh}) {
  const [consumed, setConsumed] = useState(false);
  const ls = S.layers
    .filter(l => (wh === 'all' || l.w === wh) && (consumed || l.rem > 1e-9))
    .sort((a, b) => (a.p < b.p ? -1 : a.p > b.p ? 1 : a.w < b.w ? -1 : a.w > b.w ? 1 : byAge(a, b)));
  const groups = [];
  ls.forEach(l => {
    const key = l.p + l.w;
    if (!groups.length || groups[groups.length - 1].key !== key) groups.push({key, p: l.p, w: l.w, layers: []});
    groups[groups.length - 1].layers.push(l);
  });
  return (
    <>
      <Check label="Show used-up layers" value={consumed} onChange={setConsumed} />
      <Card>
        {groups.map((g, i) => (
          <View key={g.key} style={{marginTop: i ? 14 : 0}}>
            <T size={12.5} weight="bold" style={{marginBottom: 2}}>{prod(g.p).name} · {whs(g.w).name}</T>
            <Table
              head={['Layer date', 'Source', 'Left / in', 'Rate']}
              widths={[78, 92, 82, 56]}
              rows={g.layers.map(l => [
                <View key="d">
                  <T size={13}>{fd(l.d)}</T>
                  {l.exp ? <T size={11} mute>expires {fd(l.exp)}</T> : null}
                </View>,
                <T key="s" size={11} mute>{l.ref}</T>,
                fq(l.rem, l.p) + ' / ' + fq(l.q, l.p),
                inr(l.c),
              ])}
            />
          </View>
        ))}
        {!groups.length ? <Empty>No layers</Empty> : null}
      </Card>
      <T size={12} mute>Each receipt creates a cost layer. Transfers carry the original date and cost to the destination store, so FIFO order is kept.</T>
    </>
  );
}

function Movements({wh}) {
  const tx = S.txns.filter(t => wh === 'all' || t.from === wh || t.to === wh).slice(0, 80);
  return (
    <Card>
      {tx.map((t, i) => (
        <ListItem
          key={t.id}
          title={prod(t.p).name}
          sub={(t.from ? whs(t.from).name : '') + (t.from && t.to ? ' → ' : '') + (t.to ? whs(t.to).name : '') + (t.ref ? ' · ' + t.ref : '')}
          right={
            <>
              <T size={13} weight="bold">{(t.to && !t.from ? '+' : t.from && !t.to ? '−' : '') + fq(t.qty, t.p)}</T>
              {prod(t.p).cat === 'Produce' ? null : <T size={11} mute>{inr(t.cost)}</T>}
            </>
          }
          onPress={() => txSheet(t.id)}
          last={i === tx.length - 1}>
          <Row style={{marginTop: 3}}>
            <Badge label={t.type} />
            <T size={12} mute>{fd(t.d)} · {t.by}</T>
          </Row>
        </ListItem>
      ))}
      {!tx.length ? <Empty>No movements</Empty> : null}
    </Card>
  );
}

function Stock() {
  const [picked, setWh] = useState('all');
  const [view, setView] = useState('stock');
  const wh = picked !== 'all' && !whs(picked) ? 'all' : picked;
  return (
    <Screen>
      <Chips options={[['all', 'All stores'], ...whNames()]} value={wh} onChange={setWh} />
      <Segmented options={[['stock', 'Stock'], ['layers', 'FIFO layers'], ['moves', 'Movements']]} value={view} onChange={setView} />
      {view === 'stock' ? <StockList wh={wh} /> : view === 'layers' ? <LayerList wh={wh} /> : <Movements wh={wh} />}
    </Screen>
  );
}

/* ---------- Purchase tab ---------- */

const PO_STAGES = ['Awaiting owner', 'Ordered', 'Part received', 'Received', 'Invoiced', 'Paid', 'Rejected'];

function Suppliers() {
  return S.suppliers.map(s => {
    const ps = S.pos.filter(o => o.sup === s.id);
    const out = ps.filter(o => o.inv && !o.paid);
    return (
      <Card key={s.id}>
        <T weight="bold">{s.name}</T>
        <T size={12.5} mute>{s.contact} · {s.city}</T>
        <KV
          style={{marginTop: 10}}
          rows={[
            ['Supplies', s.cats],
            ['Terms', s.terms],
            ['Orders', ps.length + ' · ' + inr(sum(ps, poVal))],
            ['Unpaid invoices', out.length ? inr(sum(out, o => o.inv.amt)) : 'None'],
          ]}
        />
      </Card>
    );
  });
}

function Indents() {
  return (
    <>
      <Note tone="acc">Indents come from the program manager: inputs the crop protocols need that the site store does not hold.</Note>
      {S.indents.map(i => (
        <Card key={i.id}>
          <Row style={{alignItems: 'flex-start'}}>
            <View style={{flex: 1}}>
              <T weight="bold">{i.id} · {sName(i.site)}</T>
              <T size={12.5} mute>{i.by} · {fd(i.d)} · deliver to {whs(i.w).name}</T>
            </View>
            <Badge label={i.st} />
          </Row>
          <T size={13} mute style={{marginVertical: 8}}>{i.note}</T>
          <Table
            head={['Item', 'Qty', 'In store']}
            widths={[140, 80, 80]}
            rows={i.lines.map(l => [prod(l.p).name, fq(l.qty, l.p), fq(onHand(l.p, i.w), l.p)])}
          />
          {i.st === 'Open' ? (
            <Button title="Create purchase request" onPress={() => newPrSheet({ind: i.id})} style={{marginTop: 10}} />
          ) : i.po ? (
            <T size={12} mute style={{marginTop: 8}}>{i.po} · {poStage(poById(i.po))}</T>
          ) : null}
        </Card>
      ))}
    </>
  );
}

function Orders() {
  const count = s => S.pos.filter(o => poStage(o) === s).length;
  const list = S.pos.filter(o => U.st_ps === 'all' || poStage(o) === U.st_ps).slice().reverse();
  return (
    <>
      <Button title="+ Purchase request" onPress={() => newPrSheet()} style={{marginBottom: 12}} />
      <Chips
        options={[['all', 'All ' + S.pos.length], ...PO_STAGES.filter(s => count(s)).map(s => [s, s + ' ' + count(s)])]}
        value={U.st_ps}
        onChange={v => {
          U.st_ps = v;
          refresh();
        }}
      />
      <Card>
        {list.map((o, i) => (
          <ListItem
            key={o.id}
            title={o.id + ' · ' + supp(o.sup).name}
            sub={o.lines.map(l => prod(l.p).name).join(', ')}
            right={
              <>
                <Badge label={poStage(o)} />
                <T size={12} mute>{inr(poVal(o))}</T>
              </>
            }
            onPress={() => poSheet(o.id)}
            last={i === list.length - 1}>
            <T size={12.5} mute>{fd(o.d)} · to {whs(o.w).name}</T>
          </ListItem>
        ))}
      </Card>
      <T size={12} mute>Orders above {inr(PO_LIMIT)} wait for the owner's approval in Estate HQ. The owner also records supplier payments.</T>
    </>
  );
}

function Purchase() {
  const open = S.indents.filter(i => i.st === 'Open').length;
  return (
    <Screen>
      <Segmented
        options={[['orders', 'Orders'], ['indents', 'Indents (' + open + ')'], ['suppliers', 'Suppliers']]}
        value={U.st_pt}
        onChange={v => {
          U.st_pt = v;
          refresh();
        }}
      />
      {U.st_pt === 'suppliers' ? <Suppliers /> : U.st_pt === 'indents' ? <Indents /> : <Orders />}
    </Screen>
  );
}

/* ---------- Receipts tab ---------- */

function Receipts() {
  const pend = S.harvests.filter(h => h.st === 'Pending');
  const rec = S.txns.filter(t => t.type === 'Production Receipt' || t.type === 'Receipt' || t.type === 'Field Return').slice(0, 25);
  return (
    <Screen>
      <Note tone="acc">Harvest arrives from the field with the associate's count. Weigh it and confirm the accepted quantity to post it into stock. This is a production receipt, not a sale.</Note>
      <Heading>Harvest waiting to be weighed · {pend.length}</Heading>
      {pend.map(h => (
        <Card key={h.id}>
          <Row style={{alignItems: 'flex-start'}}>
            <View style={{flex: 1}}>
              <T size={16} weight="semi">{num(h.qty)} kg {h.crop} · grade {h.grade}</T>
              <T size={12.5} mute>{h.id} · {where(h.site, h.unit)} · {h.by} · {fd(h.d)}</T>
              <T size={12.5} mute>Field count: {num(h.acc)} kg accepted · {num(h.rej)} kg rejected{h.crates ? ' · ' + h.crates + ' crates' : ''}</T>
            </View>
            <Badge label="Pending" />
          </Row>
          <Button title="Weigh and receive" onPress={() => harvestSheet(h.id)} style={{marginTop: 10}} />
        </Card>
      ))}
      {!pend.length ? (
        <Card>
          <Empty>Nothing waiting</Empty>
        </Card>
      ) : null}
      <Heading>Recent receipts</Heading>
      <Card>
        {rec.map((t, i) => (
          <ListItem
            key={t.id}
            title={prod(t.p).name}
            sub={whs(t.to).name + ' · ' + (t.ref || '') + ' · ' + fd(t.d)}
            right={<T size={13} weight="bold">+{fq(t.qty, t.p)}</T>}
            onPress={() => txSheet(t.id)}
            last={i === rec.length - 1}>
            <View style={{marginTop: 3}}>
              <Badge label={t.type} />
            </View>
          </ListItem>
        ))}
      </Card>
    </Screen>
  );
}

/* ---------- Dispatch tab ---------- */

function Dispatch() {
  const os = S.sos.filter(o => o.stage !== 'Invoiced').slice().reverse();
  return (
    <Screen>
      <Note tone="acc">Sales orders come from the owner. Allocate stock, dispatch with a vehicle number (stock leaves at that point, oldest lots first), then confirm delivery.</Note>
      <Card>
        {os.map((o, i) => (
          <ListItem
            key={o.id}
            icon="truck"
            title={o.id + ' · ' + cust(o.cust).name}
            sub={num(o.qty) + ' kg ' + prod(o.p).name + ' from ' + whs(o.w).name + ' · ' + num(onHand(o.p, o.w)) + ' kg on hand'}
            right={<Badge label={o.stage} />}
            onPress={() => soSheet(o.id)}
            last={i === os.length - 1}>
            <T size={12.5} mute>{fd(o.d)}{o.veh ? ' · ' + o.veh : ''}</T>
          </ListItem>
        ))}
        {!os.length ? <Empty>No open orders</Empty> : null}
      </Card>
    </Screen>
  );
}

export default {
  name: 'Store & Purchase',
  sub: () => S.whs.length + ' stores · ' + inrS(stockVal()) + ' at FIFO',
  tabs: [
    {key: 'requests', title: 'Requests', icon: 'inbox', badge: () => S.mrs.filter(m => m.st === 'Requested').length, Component: Requests},
    {key: 'stock', title: 'Stock', icon: 'box', Component: Stock},
    {key: 'purchase', title: 'Purchase', icon: 'cart', badge: () => S.indents.filter(i => i.st === 'Open').length, Component: Purchase},
    {key: 'receipts', title: 'Receipts', icon: 'basket', badge: () => S.harvests.filter(h => h.st === 'Pending').length, Component: Receipts},
    {key: 'dispatch', title: 'Dispatch', icon: 'truck', badge: () => S.sos.filter(o => ['Order', 'Allocated', 'Dispatched'].includes(o.stage)).length, Component: Dispatch},
  ],
  details: {},
};
