import React, {useEffect, useState} from 'react';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Switch, View} from 'react-native';
import {ROLE_N, S, sName} from './core/engine';
import {commit, resetData, useDB} from './store';
import {apply, getUser, mobileOf, signOut} from './session';
import * as native from './native';
import {Button, Card, Heading, ListItem, RoleContext, Row, Screen, Segmented, T, confirmDialog, toast, useColors} from './ui';

export const initials = name => name.replace(/^(Dr|Mr|Ms|Mrs)\.?\s+/i, '').split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();

function Body() {
  useDB();
  const c = useColors();
  const u = getUser();
  const [lock, setLockState] = useState(false);
  useEffect(() => {
    native.getLock().then(setLockState);
  }, []);
  if (!u) return null;

  return (
    <Screen>
      <Card style={{alignItems: 'center', paddingVertical: 22}}>
        <View style={{width: 76, height: 76, borderRadius: 38, backgroundColor: c.acc, alignItems: 'center', justifyContent: 'center'}}>
          <T size={26} weight="heavy" color={c.accInk}>{initials(u.name)}</T>
        </View>
        <T size={20} weight="heavy" style={{marginTop: 10}}>{u.name}</T>
        <T size={13} mute center>{u.title}</T>
      </Card>
      <Card>
        <ListItem icon="info" title="Role" sub={ROLE_N[u.role]} />
        <ListItem icon="users" title="Mobile" sub={mobileOf(u)} />
        <ListItem icon="map" title="Site access" sub={u.sites === '*' ? 'All sites' : u.sites.map(sName).join(', ')} last />
      </Card>

      <Heading>Preferences</Heading>
      <Card>
        <T weight="semi" style={{marginBottom: 8}}>Appearance</T>
        <Segmented options={[['light', 'Light'], ['dark', 'Dark'], ['system', 'Phone setting']]} value={S.theme || 'light'} onChange={v => { S.theme = v; commit(); }} />
        {u.role === 'field' ? (
          <>
            <T weight="semi" style={{marginBottom: 8}}>Language · భాష</T>
            <Segmented options={[['en', 'English'], ['te', 'తెలుగు']]} value={S.lang} onChange={v => { S.lang = v; commit(); }} />
          </>
        ) : null}
        <Row style={{justifyContent: 'space-between'}}>
          <T weight="semi">App lock (fingerprint / PIN)</T>
          <Switch value={lock} onValueChange={v => native.setLock(v).then(ok => (ok ? setLockState(v) : toast('Set a screen lock on this phone first', 'bad')))} />
        </Row>
      </Card>

      <Button title="Sign out" variant="bad" size="lg" onPress={() => confirmDialog({title: 'Sign out?', message: 'Your work is saved on this phone.', confirm: 'Sign out', tone: 'bad', onConfirm: signOut})} />
      <Button title="Restore sample data" variant="ghost" style={{marginTop: 8}}
        onPress={() => confirmDialog({title: 'Restore sample data?', message: 'All changes made in the app will be discarded.', confirm: 'Restore', onConfirm: () => { resetData(); apply(); commit(); toast('Sample data restored'); }})} />
      <T size={12} mute center style={{marginTop: 6}}>PlantOps 1.2 · works offline</T>
    </Screen>
  );
}

export default function Profile() {
  const role = getUser()?.role || 'home';
  const insets = useSafeAreaInsets();
  return (
    <RoleContext.Provider value={role}>
      {/* keeps Sign out clear of the phone's navigation bar */}
      <View style={{flex: 1, paddingBottom: insets.bottom}}>
        <Body />
      </View>
    </RoleContext.Provider>
  );
}
