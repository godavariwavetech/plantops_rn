import React, {createContext, useContext, useEffect, useRef, useState, useSyncExternalStore} from 'react';
import {Animated, Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text as RNText, TextInput, Vibration, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Svg, {Circle, Path, Rect} from 'react-native-svg';
import {ICON, TONE} from '../core/engine';
import {photoUri} from '../native';
import {font, useTheme} from '../theme';
import {Appear, Gradient, lift, mix} from './fx';

export const RoleContext = createContext('home');
export const useColors = () => useTheme(useContext(RoleContext));

const EXTRA = {
  find: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  more: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  right: '<path d="M9 5l7 7-7 7"/>',
  camera: '<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/>',
  voice: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9a4 4 0 010 6M19.5 6.5a8 8 0 010 11"/>',
};

/** Line icon by name (ICON names from the engine plus back, down, right, find, more, camera, voice). */
export function Icon({name, size = 22, color}) {
  const c = useColors();
  const src = EXTRA[name] || ICON[name] || '';
  const nodes = [...src.matchAll(/<(path|circle|rect)([^>]*?)\/?>/g)].map((m, i) => {
    const p = {};
    for (const [, k, v] of m[2].matchAll(/([a-z]+)="([^"]*)"/g)) p[k] = v;
    const Shape = m[1] === 'path' ? Path : m[1] === 'circle' ? Circle : Rect;
    return <Shape key={i} {...p} />;
  });
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color || c.ink} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      {nodes}
    </Svg>
  );
}

/** Themed text. Props: size, weight ('regular'|'semi'|'bold'|'heavy'|'display'), color, mute, center. */
export function T({size = 15, weight = 'regular', color, mute, center, style, ...p}) {
  const c = useColors();
  return <RNText {...p} style={[{fontFamily: font[weight], fontSize: size, color: color || (mute ? c.mute : c.ink)}, center && {textAlign: 'center'}, style]} />;
}

export function Row({children, gap = 8, wrap, style}) {
  return <View style={[{flexDirection: 'row', alignItems: 'center', gap}, wrap && {flexWrap: 'wrap'}, style]}>{children}</View>;
}

export function Screen({children, footer}) {
  const c = useColors();
  return (
    <KeyboardAvoidingView behavior="padding" style={{flex: 1, backgroundColor: c.bg}}>
      <ScrollView contentContainerStyle={{padding: 15, paddingBottom: 36}} keyboardShouldPersistTaps="handled">
        <Appear>{children}</Appear>
      </ScrollView>
      {footer ? <View style={{padding: 12, gap: 6, backgroundColor: c.surface, borderTopWidth: 1, borderColor: c.line}}>{footer}</View> : null}
    </KeyboardAvoidingView>
  );
}

export function Card({children, onPress, flat, style}) {
  const c = useColors();
  const base = [s.card, {backgroundColor: flat ? c.sunk : c.surface, borderColor: flat || !c.dark ? 'transparent' : c.line}, !flat && lift(c.dark), style];
  return onPress ? (
    <Pressable onPress={onPress} style={({pressed}) => [base, pressed && s.pressed]}>{children}</Pressable>
  ) : (
    <View style={base}>{children}</View>
  );
}

/** Section heading with optional element on the right. */
export function Heading({children, right}) {
  const c = useColors();
  return (
    <Row style={{justifyContent: 'space-between', marginTop: 14, marginBottom: 8, marginHorizontal: 2}}>
      <Row gap={8} style={{flex: 1}}>
        <View style={{width: 4, height: 14, borderRadius: 2, backgroundColor: c.acc}} />
        <T size={12} weight="heavy" style={{textTransform: 'uppercase', letterSpacing: 0.9, flex: 1}}>{children}</T>
      </Row>
      {right}
    </Row>
  );
}

const KPI_ICONS = [
  [/overdue|missed|below|expir|outside/i, 'warn'], [/wait|approval|verify|pending|not marked|not assigned/i, 'clock'],
  [/compliance|schedule|approved|done/i, 'check'], [/labour|crew|present|worker|half|absent|people/i, 'users'],
  [/harvest|kg|picked|yield/i, 'basket'], [/sales|dispatch|deliver/i, 'truck'], [/cost|value|spend|amount|order/i, 'chart'],
  [/input|stock|material|item|store/i, 'box'], [/site|area|acre|block/i, 'map'], [/job|work|due|field|logged|operation/i, 'clip'],
];

/** items: [{label, value, sub, tone:'ok'|'warn'|'bad', onPress}] */
export function KPIs({items, columns = 2}) {
  const c = useColors();
  const small = columns > 2;
  return (
    <View style={{flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -5, marginBottom: 6}}>
      {items.map((k, i) => {
        const col = k.tone ? c[k.tone] : c.acc;
        const soft = k.tone ? c[k.tone + 'bg'] : c.accSoft;
        const icon = (KPI_ICONS.find(([re]) => re.test(String(k.label))) || [null, 'leaf'])[1];
        return (
          <Appear key={i} delay={i * 40} style={{width: `${100 / columns}%`, padding: 5}}>
            <Pressable disabled={!k.onPress} onPress={k.onPress} style={[s.card, lift(c.dark), {flexGrow: 1, marginBottom: 0, padding: small ? 11 : 14, overflow: 'hidden', backgroundColor: c.surface, borderColor: c.dark ? c.line : 'transparent'}]}>
              {!small ? <View style={{position: 'absolute', top: -26, right: -26, width: 82, height: 82, borderRadius: 41, backgroundColor: soft, opacity: 0.7}} /> : null}
              {!small ? <View style={{position: 'absolute', top: 10, right: 10}}><Icon name={icon} size={19} color={col} /></View> : null}
              <T size={12} weight="semi" mute style={!small && {paddingRight: 30}}>{k.label}</T>
              <T size={small ? 20 : 26} weight="heavy" color={k.tone ? col : undefined} numberOfLines={1} adjustsFontSizeToFit style={{marginTop: 4}}>{k.value}</T>
              {k.sub ? <T size={11} mute>{k.sub}</T> : null}
              <View style={{width: 26, height: 3, borderRadius: 2, backgroundColor: col, marginTop: 8}} />
            </Pressable>
          </Appear>
        );
      })}
    </View>
  );
}

export function Badge({label, tone}) {
  const c = useColors();
  const t = tone || TONE[label] || 'mute';
  const [bg, fg] = t === 'mute' ? [c.sunk, c.mute] : t === 'acc' ? [c.accSoft, c.acc] : [c[t + 'bg'], c[t]];
  return (
    <View style={{backgroundColor: bg, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 2, alignSelf: 'flex-start'}}>
      <T size={11} weight="bold" color={fg}>{label}</T>
    </View>
  );
}

/** Stack ListItems inside a Card. icon = icon name or emoji. right = any element or string. */
export function ListItem({icon, title, sub, right, onPress, last, children}) {
  const c = useColors();
  return (
    <Pressable disabled={!onPress} onPress={onPress} style={({pressed}) => [s.li, {borderColor: c.line}, last && {borderBottomWidth: 0}, pressed && s.pressed]}>
      {icon ? (
        <View style={[s.ic, {backgroundColor: c.accSoft, borderWidth: 1, borderColor: c.surface}]}>
          {ICON[icon] || EXTRA[icon] ? <Icon name={icon} color={c.acc} size={20} /> : <T size={18}>{icon}</T>}
        </View>
      ) : null}
      <View style={{flex: 1, minWidth: 0}}>
        <T weight="semi">{title}</T>
        {sub ? <T size={12.5} mute>{sub}</T> : null}
        {children}
      </View>
      {right != null ? <View style={{alignItems: 'flex-end', gap: 4, maxWidth: '40%'}}>{typeof right === 'string' || typeof right === 'number' ? <T size={13}>{right}</T> : right}</View> : null}
    </Pressable>
  );
}

/** variant: 'primary'|'soft'|'bad'|'ghost'. size: 'sm'|'md'|'lg'. */
export function Button({title, onPress, variant = 'primary', size = 'md', icon, disabled, style}) {
  const c = useColors();
  const [bg, fg] = {primary: [c.acc, c.accInk], soft: [c.accSoft, c.acc], bad: [c.badbg, c.bad], ghost: ['transparent', c.acc]}[variant];
  const pad = size === 'sm' ? 7 : size === 'lg' ? 15 : 11;
  return (
    <Pressable
      disabled={disabled}
      onPress={() => {
        // iOS ignores the duration and buzzes for much longer, so tap feedback is Android only
        if (Platform.OS === 'android') Vibration.vibrate(8);
        onPress && onPress();
      }}
      style={({pressed}) => [variant === 'primary' && !disabled && !c.dark && {boxShadow: `0px 6px 14px ${c.acc}40`}, {overflow: 'hidden', backgroundColor: bg, borderRadius: size === 'lg' ? 16 : 12, paddingVertical: pad, paddingHorizontal: size === 'sm' ? 11 : 14, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.45 : 1}, pressed && s.pressed, style]}>
      {variant === 'primary' ? <Gradient colors={[mix(c.acc, '#ffffff', 0.14), c.acc, mix(c.acc, '#000000', 0.12)]} /> : null}
      {icon ? <Icon name={icon} color={fg} size={18} /> : null}
      <T weight="bold" color={fg} size={size === 'sm' ? 13 : size === 'lg' ? 17 : 15} center>{title}</T>
    </Pressable>
  );
}

/** Horizontal filter chips. options: [[value,label]] */
export function Chips({options, value, onChange}) {
  const c = useColors();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginBottom: 12, flexGrow: 0}} contentContainerStyle={{gap: 6}}>
      {options.map(([v, l]) => {
        const on = String(v) === String(value);
        return (
          <Pressable key={v} onPress={() => onChange(v)} style={{borderWidth: 1, borderColor: on ? c.acc : c.line, backgroundColor: on ? c.acc : c.surface, borderRadius: 99, paddingHorizontal: 15, paddingVertical: 8}}>
            <T size={13} weight={on ? 'bold' : 'regular'} color={on ? c.accInk : c.ink}>{l}</T>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/** Segmented control. options: [[value,label]] */
export function Segmented({options, value, onChange}) {
  const c = useColors();
  return (
    <View style={{flexDirection: 'row', backgroundColor: c.sunk, borderRadius: 14, padding: 4, gap: 3, marginBottom: 12}}>
      {options.map(([v, l]) => (
        <Pressable key={v} onPress={() => onChange(v)} style={[{flex: 1, paddingVertical: 9, borderRadius: 11, backgroundColor: v === value ? c.surface : 'transparent'}, v === value && lift(c.dark)]}>
          <T size={13} center numberOfLines={1} weight={v === value ? 'bold' : 'regular'} mute={v !== value} color={v === value ? c.acc : undefined}>{l}</T>
        </Pressable>
      ))}
    </View>
  );
}

export function Field({label, children}) {
  return (
    <View style={{marginTop: 10}}>
      {label ? <T size={12.5} weight="semi" mute style={{marginBottom: 4}}>{label}</T> : null}
      {children}
    </View>
  );
}

export function Input({label, style, multiline, ...p}) {
  const c = useColors();
  return (
    <Field label={label}>
      <TextInput
        placeholderTextColor={c.mute}
        multiline={multiline}
        {...p}
        value={p.value == null ? p.value : String(p.value)}
        style={[s.input, {borderColor: c.line, backgroundColor: c.sunk, color: c.ink}, multiline && {minHeight: 90, textAlignVertical: 'top'}, style]}
      />
    </Field>
  );
}

/** Dropdown. options: [[value,label]] */
export function Select({label, value, options, onChange, placeholder = 'Choose…'}) {
  const c = useColors();
  const [open, setOpen] = useState(false);
  const cur = options.find(o => String(o[0]) === String(value));
  return (
    <Field label={label}>
      <Pressable onPress={() => setOpen(true)} style={[s.input, {borderColor: c.line, backgroundColor: c.sunk, flexDirection: 'row', alignItems: 'center', gap: 8}]}>
        <T size={16} style={{flex: 1}} numberOfLines={1} mute={!cur}>{cur ? cur[1] : placeholder}</T>
        <Icon name="down" size={16} color={c.mute} />
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={s.scrim} onPress={() => setOpen(false)}>
          <View style={{margin: 24, maxHeight: '75%', backgroundColor: c.surface, borderRadius: 16, paddingVertical: 6}}>
            <ScrollView>
              {options.map(([v, l]) => (
                <Pressable key={v} onPress={() => { setOpen(false); onChange(v); }} style={{paddingHorizontal: 18, paddingVertical: 13}}>
                  <T size={16} weight={String(v) === String(value) ? 'bold' : 'regular'} color={String(v) === String(value) ? c.acc : c.ink}>{l}</T>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </Field>
  );
}

export function Check({label, sub, value, onChange, disabled}) {
  const c = useColors();
  return (
    <Pressable disabled={disabled} onPress={() => onChange(!value)} style={{flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, opacity: disabled ? 0.45 : 1}}>
      <View style={{width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: value ? c.acc : c.line, backgroundColor: value ? c.acc : 'transparent', alignItems: 'center', justifyContent: 'center'}}>
        {value ? <Icon name="check" size={14} color={c.accInk} /> : null}
      </View>
      <View style={{flex: 1}}>
        <T weight="semi">{label}</T>
        {sub ? <T size={12} mute>{sub}</T> : null}
      </View>
    </Pressable>
  );
}

export function Search({value, onChange, placeholder}) {
  return <View style={{marginBottom: 10}}><Input value={value} onChangeText={onChange} placeholder={placeholder} /></View>;
}

/** tone: 'info'|'warn'|'ok'|'bad'|'acc' */
export function Note({tone = 'info', children}) {
  const c = useColors();
  const bg = tone === 'acc' ? c.accSoft : c[tone + 'bg'];
  return (
    <View style={{backgroundColor: bg, borderRadius: 14, padding: 13, marginBottom: 12, borderLeftWidth: 4, borderLeftColor: tone === 'acc' ? c.acc : c[tone]}}>
      <T size={13.5} color={tone === 'acc' ? c.ink : c[tone]}>{children}</T>
    </View>
  );
}

export const Empty = ({children}) => <T mute center size={13.5} style={{padding: 18}}>{children}</T>;

/** Horizontal bar chart. rows: [{l:label, v:number, tone}] , fmt formats the value. */
export function Bars({rows, fmt = String}) {
  const c = useColors();
  if (!rows.length) return <Empty>No data for this filter</Empty>;
  const max = Math.max(1, ...rows.map(r => r.v));
  return rows.map((r, i) => (
    <View key={i} style={{marginBottom: 9}}>
      <Row style={{justifyContent: 'space-between'}}>
        <T size={13} numberOfLines={1} style={{flex: 1}}>{r.l}</T>
        <T size={13} weight="bold">{fmt(r.v)}</T>
      </Row>
      <View style={{height: 10, borderRadius: 5, backgroundColor: c.sunk, marginTop: 4}}>
        <View style={{height: 10, borderRadius: 5, overflow: 'hidden', width: `${Math.max(3, (r.v / max) * 100)}%`, backgroundColor: r.tone ? c[r.tone] : c.acc}}>
          <Gradient colors={[mix(r.tone ? c[r.tone] : c.acc, '#ffffff', 0.35), r.tone ? c[r.tone] : c.acc]} />
        </View>
      </View>
    </View>
  ));
}

/** Small column chart. values: [{v, tone, label}] */
export function Trend({values, height = 64}) {
  const c = useColors();
  const max = Math.max(1, ...values.map(x => x.v));
  return (
    <View style={{flexDirection: 'row', alignItems: 'flex-end', gap: 3, height}}>
      {values.map((x, i) => (
        <View key={i} style={{flex: 1, height: Math.max(3, (x.v / max) * height), borderRadius: 3, backgroundColor: x.tone ? c[x.tone] : c.acc, opacity: i === values.length - 1 ? 1 : 0.65}} />
      ))}
    </View>
  );
}

/** Progress through named steps; rejected marks the current one red. */
export function Stepper({steps, current, rejected}) {
  const c = useColors();
  const ci = steps.indexOf(current);
  return (
    <Row gap={4} style={{marginVertical: 8}}>
      {steps.map((st, i) => {
        const col = i < ci ? c.acc : i === ci ? (rejected ? c.bad : c.acc) : c.line;
        return (
          <View key={st} style={{flex: 1}}>
            <View style={{height: 4, borderRadius: 2, backgroundColor: col}} />
            <T size={9.5} center mute={i !== ci} weight={i === ci ? 'bold' : 'regular'} numberOfLines={1}>{st}</T>
          </View>
        );
      })}
    </Row>
  );
}

/** head: [string], rows: [[cell]] (string/number/element). Scrolls sideways. widths optional. */
export function Table({head, rows, widths}) {
  const c = useColors();
  const w = i => widths?.[i] || (i === 0 ? 104 : 74);
  const line = (cells, k, isHead) => (
    <View key={k} style={{flexDirection: 'row', borderBottomWidth: 1, borderColor: c.line}}>
      {cells.map((v, i) => (
        <View key={i} style={{width: w(i), paddingVertical: 7, paddingHorizontal: 5}}>
          {typeof v === 'string' || typeof v === 'number' ? <T size={isHead ? 11 : 13} weight={isHead ? 'bold' : 'regular'} mute={isHead}>{v}</T> : v}
        </View>
      ))}
    </View>
  );
  return (
    <ScrollView horizontal>
      <View>{line(head, 'h', true)}{rows.map((r, i) => line(r, i))}</View>
    </ScrollView>
  );
}

export function Photo({uri}) {
  return uri ? <Image source={{uri: photoUri(uri)}} style={{width: '100%', height: 190, borderRadius: 12, marginTop: 8}} resizeMode="cover" /> : null;
}

/* ---------- bottom sheet and toast (one host, mounted by App) ---------- */
let sheetState = null;
let toastState = null;
let confirmState = null;
const subs = new Set();
const ping = () => subs.forEach(f => f());
let n = 0;

/**
 * openSheet(title, Body) — Body is a React component receiving {close}; it keeps its own form state
 * and renders its own buttons at the end (use <SheetButtons/>).
 */
export function openSheet(title, Body) {
  sheetState = {title, Body, id: ++n};
  ping();
}
export function closeSheet() {
  sheetState = null;
  ping();
}
export function toast(message, tone) {
  const t = {message, tone, id: ++n};
  toastState = t;
  ping();
  setTimeout(() => {
    if (toastState === t) {
      toastState = null;
      ping();
    }
  }, 2800);
}
/** App-styled replacement for the system alert. options: {title, message, confirm, onConfirm, tone:'bad'|'acc', icon} */
export function confirmDialog(options) {
  confirmState = {...options, id: ++n};
  ping();
}
const closeConfirm = () => {
  confirmState = null;
  ping();
};

function Confirm() {
  const c = useColors();
  useSyncExternalStore(f => (subs.add(f), () => subs.delete(f)), () => confirmState?.id || 0);
  const d = confirmState;
  const bad = d?.tone === 'bad';
  return (
    <Modal visible={!!d} transparent animationType="fade" onRequestClose={closeConfirm} statusBarTranslucent navigationBarTranslucent>
      <View style={[s.scrim, {paddingHorizontal: 30}]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={closeConfirm} />
        {d ? (
          <Appear>
            <View style={{backgroundColor: c.surface, borderRadius: 26, padding: 22, alignItems: 'center'}}>
              <View style={{width: 62, height: 62, borderRadius: 31, backgroundColor: bad ? c.badbg : c.accSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 12}}>
                <Icon name={d.icon || (bad ? 'warn' : 'info')} size={30} color={bad ? c.bad : c.acc} />
              </View>
              <T size={19} weight="heavy" center>{d.title}</T>
              <T size={14} mute center style={{marginTop: 6}}>{d.message}</T>
              <Row gap={10} style={{marginTop: 20}}>
                <Button title="Cancel" variant="soft" size="lg" onPress={closeConfirm} style={{flex: 1}} />
                <Button title={d.confirm || 'OK'} variant={bad ? 'bad' : 'primary'} size="lg" onPress={() => { closeConfirm(); d.onConfirm(); }} style={{flex: 1}} />
              </Row>
            </View>
          </Appear>
        ) : null}
      </View>
    </Modal>
  );
}

/** Cancel + confirm row for forms in a sheet. */
export function SheetButtons({submit = 'Save', onSubmit, cancel = 'Cancel', variant = 'primary'}) {
  return (
    <Row style={{marginTop: 16}}>
      <Button title={cancel} variant="soft" onPress={closeSheet} style={{flex: 1}} />
      {onSubmit ? <Button title={submit} variant={variant} onPress={onSubmit} style={{flex: 1}} /> : null}
    </Row>
  );
}

export function OverlayHost({role}) {
  return <RoleContext.Provider value={role}><Overlay /><Confirm /></RoleContext.Provider>;
}
function Overlay() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  useSyncExternalStore(f => (subs.add(f), () => subs.delete(f)), () => `${sheetState?.id}|${toastState?.id}|${confirmState?.id}`);
  const slide = useRef(new Animated.Value(0)).current;
  const sid = sheetState?.id;
  useEffect(() => {
    if (sid) {
      slide.setValue(60);
      Animated.spring(slide, {toValue: 0, useNativeDriver: true, bounciness: 2}).start();
    }
  }, [sid, slide]);
  const toastView = toastState ? (
    <View pointerEvents="none" style={{position: 'absolute', left: 20, right: 20, bottom: insets.bottom + 84, backgroundColor: toastState.tone === 'bad' ? '#ad2e1e' : '#1d2822', borderRadius: 12, padding: 13}}>
      <T color="#fff" weight="semi" center>{toastState.message}</T>
    </View>
  ) : null;
  const sh = sheetState;
  return (
    <>
      <Modal visible={!!sh} transparent animationType="fade" onRequestClose={closeSheet} statusBarTranslucent navigationBarTranslucent>
        <KeyboardAvoidingView behavior="padding" style={{flex: 1}}>
          <View style={[s.scrim, {justifyContent: 'flex-end'}]}>
            <Pressable style={{flex: 1}} onPress={closeSheet} />
            <Animated.View style={{maxHeight: '88%', backgroundColor: c.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, transform: [{translateY: slide}]}}>
              <View style={{alignSelf: 'center', width: 42, height: 5, borderRadius: 3, backgroundColor: c.line, marginTop: 10}} />
              <Row style={{padding: 16, paddingBottom: 6}}>
                <T size={18} weight="bold" style={{flex: 1}}>{sh?.title}</T>
                <Pressable onPress={closeSheet} hitSlop={12}><T size={18} mute>✕</T></Pressable>
              </Row>
              <ScrollView key={sh?.id} keyboardShouldPersistTaps="handled" contentContainerStyle={{padding: 16, paddingTop: 4, paddingBottom: insets.bottom + 18}}>
                {sh ? <sh.Body close={closeSheet} /> : null}
              </ScrollView>
            </Animated.View>
          </View>
        </KeyboardAvoidingView>
        {toastView}
      </Modal>
      {!sh ? toastView : null}
    </>
  );
}

const s = StyleSheet.create({
  card: {borderRadius: 20, borderWidth: 1, padding: 15, marginBottom: 13},
  li: {flexDirection: 'row', gap: 12, alignItems: 'center', paddingVertical: 11, borderBottomWidth: 1},
  ic: {width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center'},
  input: {borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, fontFamily: font.regular},
  pressed: {transform: [{scale: 0.98}], opacity: 0.85},
  scrim: {flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center'},
});
