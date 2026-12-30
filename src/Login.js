import React, {useState} from 'react';
import {KeyboardAvoidingView, Pressable, ScrollView, StatusBar, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {ROLE_N, S} from './core/engine';
import {PIN, mobileOf, signIn} from './session';
import {useTheme} from './theme';
import {Fields, Gradient, Ornament, lift} from './ui/fx';
import {Button, Icon, Input, Row, T} from './ui';

const ICONS = {owner: 'chart', program: 'flask', supervisor: 'clip', field: 'users', store: 'box'};

export default function Login() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const [mobile, setMobile] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [help, setHelp] = useState(false);
  // one account per role, so each kind of user can be tried
  const samples = ['owner', 'program', 'supervisor', 'field', 'store'].map(r => S.users.find(u => u.role === r));
  const submit = () => {
    if (mobile.replace(/\D/g, '').length !== 10) return setError('Enter your 10-digit mobile number');
    if (!pin) return setError('Enter your PIN');
    if (!signIn(mobile, pin)) setError('That mobile number and PIN do not match');
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{flex: 1, backgroundColor: c.bg}}>
      <StatusBar barStyle="light-content" />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{paddingBottom: insets.bottom + 24}}>
        <View style={{overflow: 'hidden', backgroundColor: '#14241b', paddingTop: insets.top + 44, paddingBottom: 86, paddingHorizontal: 24, borderBottomLeftRadius: 36, borderBottomRightRadius: 36}}>
          <Gradient colors={['#0f2a1d', '#1d5a3a', '#2f8657']} />
          <Ornament size={260} top={-20} right={-60} />
          <Fields />
          <View style={{width: 62, height: 62, borderRadius: 20, backgroundColor: '#ffffff26', alignItems: 'center', justifyContent: 'center'}}>
            <Icon name="leaf" color="#c9f5d6" size={34} />
          </View>
          <T size={36} weight="display" color="#fff" style={{marginTop: 16}}>PlantOps</T>
          <T size={14.5} color="#cfe6d8">Plantation operations, from plan to harvest</T>
        </View>

        <View style={{paddingHorizontal: 18, marginTop: -52}}>
          <View style={[{backgroundColor: c.surface, borderRadius: 26, padding: 20, borderWidth: 1, borderColor: c.dark ? c.line : 'transparent'}, lift(c.dark)]}>
            <T size={20} weight="heavy">Sign in</T>
            <T size={13} mute>Use the mobile number registered with your estate.</T>
            <Input label="Mobile number" value={mobile} onChangeText={v => { setMobile(v.replace(/\D/g, '')); setError(''); }} keyboardType="number-pad" maxLength={10} placeholder="10-digit number" />
            <Input label="PIN" value={pin} onChangeText={v => { setPin(v); setError(''); }} keyboardType="number-pad" secureTextEntry maxLength={4} placeholder="4 digits" />
            {error ? <T size={13} weight="semi" color={c.bad} style={{marginTop: 8}}>{error}</T> : null}
            <Button title="Sign in" size="lg" onPress={submit} style={{marginTop: 18}} />
          </View>

          <Pressable onPress={() => setHelp(!help)} style={{paddingVertical: 18}}>
            <Row style={{justifyContent: 'center'}}>
              <T size={13.5} weight="bold" color={c.acc}>Trial accounts</T>
              <Icon name={help ? 'down' : 'right'} size={14} color={c.acc} />
            </Row>
          </Pressable>
          {help
            ? samples.map(u => (
                <Pressable key={u.id} onPress={() => { setMobile(mobileOf(u).replace(/\D/g, '')); setPin(PIN); setError(''); }}
                  style={[{flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: c.surface, borderRadius: 16, padding: 12, marginBottom: 8}, lift(c.dark)]}>
                  <View style={{width: 38, height: 38, borderRadius: 12, backgroundColor: c.accSoft, alignItems: 'center', justifyContent: 'center'}}>
                    <Icon name={ICONS[u.role]} color={c.acc} size={20} />
                  </View>
                  <View style={{flex: 1}}>
                    <T weight="bold">{ROLE_N[u.role]}</T>
                    <T size={12} mute>{u.name} · {mobileOf(u)} · PIN {PIN}</T>
                  </View>
                </Pressable>
              ))
            : null}
        </View>
      </ScrollView>
      {/* keeps the clock readable while content scrolls underneath */}
      <View style={{position: 'absolute', top: 0, left: 0, right: 0, height: insets.top, backgroundColor: '#0f2a1d'}} />
    </KeyboardAvoidingView>
  );
}
