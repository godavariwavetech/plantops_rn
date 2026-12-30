import AsyncStorage from '@react-native-async-storage/async-storage';
import {S, T as TODAY, opState, poStage, setApp, usr} from './core/engine';

const KEY = 'plantops-session';
let current = null;
const subs = new Set();
const emit = () => subs.forEach(f => f());

export const subscribe = f => {
  subs.add(f);
  return () => subs.delete(f);
};
export const getUser = () => current;

/* Static build: sign-in details are derived from the staff list. A live version would check them on a server. */
export const PIN = '1234';
export const mobileOf = u => '90000 000' + u.id.slice(1).padStart(2, '0');

/** Makes the engine act as this person. Call again after the data is reset. */
export function apply() {
  if (!current) return;
  S.me[current.role] = current.id;
  setApp(current.role);
}
export async function restore() {
  const id = await AsyncStorage.getItem(KEY).catch(() => null);
  current = (id && usr(id)) || null;
  apply();
}
export function signIn(mobile, pin) {
  const digits = mobile.replace(/\D/g, '');
  const u = S.users.find(x => mobileOf(x).replace(/\D/g, '') === digits);
  if (!u || pin !== PIN) return false;
  current = u;
  apply();
  AsyncStorage.setItem(KEY, u.id).catch(() => {});
  emit();
  return true;
}
export function signOut() {
  current = null;
  AsyncStorage.removeItem(KEY).catch(() => {});
  emit();
}

const mine = sid => current.sites === '*' || current.sites.includes(sid);
const item = (count, title, tab, icon) => (count ? {title: `${count} ${title}`, tab, icon} : null);

/** Things waiting on the signed-in person, each linking to the tab that handles it. */
export function tasks() {
  if (!current) return [];
  const jobs = S.jobs;
  return {
    owner: () => [item(S.pos.filter(o => ['Awaiting owner', 'Invoiced'].includes(poStage(o))).length, 'purchases or payments to approve', 'approvals', 'check')],
    program: () => [
      item(S.ops.filter(o => !o.hist && !o.skip && opState(o) === 'Overdue').length, 'schedule steps overdue', 'calendar', 'warn'),
    ],
    supervisor: () => [
      item(jobs.filter(j => j.st === 'Submitted' && mine(j.site)).length, 'jobs waiting for your check', 'verify', 'check'),
      item(S.ops.filter(o => !o.job && !o.skip && !o.hist && o.d <= TODAY && mine(o.site)).length, 'tasks not yet assigned', 'today', 'clip'),
    ],
    field: () => [
      item(jobs.filter(j => j.fa === current.id && j.d <= TODAY && ['Assigned', 'Accepted', 'In Progress'].includes(j.st)).length, 'jobs to do today', 'today', 'clip'),
      item(jobs.filter(j => j.fa === current.id && j.st === 'Rejected').length, 'jobs sent back to you', 'today', 'warn'),
    ],
    store: () => [
      item(S.mrs.filter(m => m.st === 'Requested').length, 'material requests from the field', 'requests', 'inbox'),
      item(S.indents.filter(i => i.st === 'Open').length, 'purchase requests to raise', 'purchase', 'cart'),
      item(S.harvests.filter(h => h.st === 'Pending').length, 'harvests to weigh in', 'receipts', 'basket'),
    ],
  }[current.role]().filter(Boolean);
}

/** Activity the signed-in person is allowed to see. */
export function activity() {
  if (!current) return [];
  if (current.role === 'owner' || current.role === 'program') return S.audit;
  const jobRefs = new Set(S.jobs.filter(j => (current.role === 'field' ? j.fa === current.id : mine(j.site))).map(j => j.id));
  S.mrs.forEach(m => jobRefs.has(m.job) && jobRefs.add(m.id));
  return S.audit.filter(a => a.user === current.name || jobRefs.has(a.ref) || (current.role === 'store' && /^(MR|PO|IND|SO|GRN|HV)/.test(String(a.ref))));
}
