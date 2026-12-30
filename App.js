import React, {useCallback, useEffect, useState, useSyncExternalStore} from 'react';
import {StatusBar, View} from 'react-native';
import {DarkTheme, DefaultTheme, NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {loadData, useDB} from './src/store';
import {getUser, restore, subscribe} from './src/session';
import {useTheme} from './src/theme';
import * as native from './src/native';
import {Button, OverlayHost, T, closeSheet} from './src/ui';
import Login from './src/Login';
import Profile from './src/Profile';
import Splash from './src/Splash';
import {DetailScreen, ProfileHeader, RoleScreen} from './src/Shell';

const Stack = createNativeStackNavigator();

function Root() {
  useDB();
  const user = useSyncExternalStore(subscribe, getUser);
  const c = useTheme(user?.role);
  const base = c.dark ? DarkTheme : DefaultTheme;
  useEffect(() => {
    closeSheet();
  }, [user?.id]);
  return (
    // remounts on sign-in and sign-out, so nothing from the previous person stays on screen
    <NavigationContainer key={user?.id || 'signed-out'} theme={{...base, colors: {...base.colors, background: c.bg, card: c.surface, text: c.ink, border: c.line, primary: c.acc}}}>
      <StatusBar barStyle="light-content" />
      <Stack.Navigator screenOptions={{headerShown: false, animation: 'slide_from_right'}}>
        {user ? (
          <>
            <Stack.Screen name="Role" component={RoleScreen} initialParams={{role: user.role}} />
            <Stack.Screen name="Detail" component={DetailScreen} />
            <Stack.Screen name="Profile" component={Profile} options={{headerShown: true, header: ({navigation}) => <ProfileHeader role={user.role} onBack={navigation.goBack} />}} />
          </>
        ) : (
          <Stack.Screen name="Login" component={Login} options={{animation: 'fade'}} />
        )}
      </Stack.Navigator>
      <OverlayHost role={user?.role || 'home'} />
    </NavigationContainer>
  );
}

export default function App() {
  const [splash, setSplash] = useState(true);
  const hideSplash = useCallback(() => setSplash(false), []);
  const [ready, setReady] = useState(false);
  const [locked, setLocked] = useState(false);
  const c = useTheme();
  const tryUnlock = () => native.unlock().then(ok => ok && setLocked(false));

  useEffect(() => {
    (async () => {
      await loadData();
      await restore();
      const lock = await native.getLock();
      setLocked(lock);
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    if (!splash && locked) tryUnlock();
    // only when the splash closes
  }, [splash]);

  let screen = null;
  if (ready && locked) {
    screen = (
      <View style={{flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, backgroundColor: c.bg}}>
        <T size={22} weight="bold">PlantOps is locked</T>
        <Button title="Unlock" onPress={tryUnlock} />
      </View>
    );
  } else if (ready) {
    screen = <Root />;
  }
  return (
    <SafeAreaProvider>
      <View style={{flex: 1, backgroundColor: '#14241b'}}>
        {screen}
        {splash ? <Splash ready={ready} onDone={hideSplash} /> : null}
      </View>
    </SafeAreaProvider>
  );
}
