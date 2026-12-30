import React, {useEffect} from 'react';
import {Pressable, View} from 'react-native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {setApp} from './core/engine';
import {useDB} from './store';
import {getUser, tasks} from './session';
import {initials} from './Profile';
import {useTheme} from './theme';
import {Gradient, Ornament, mix} from './ui/fx';
import {Icon, RoleContext, Row, T, closeSheet} from './ui';
import {openActivity, openSearch, openTools} from './tools';
import owner from './roles/owner';
import program from './roles/program';
import supervisor from './roles/supervisor';
import field from './roles/field';
import store from './roles/store';

const ROLES = {owner, program, supervisor, field, store};
const Tab = createBottomTabNavigator();

function Header({role, title, sub, onBack, extra, onProfile, go, actions = true}) {
  const c = useTheme(role);
  const insets = useSafeAreaInsets();
  const btn = (name, onPress) => (
    <Pressable onPress={onPress} hitSlop={4} style={({pressed}) => ({width: 38, height: 38, borderRadius: 13, backgroundColor: pressed ? '#ffffff40' : '#ffffff1f', alignItems: 'center', justifyContent: 'center'})}>
      <Icon name={name} color="#fff" size={21} />
    </Pressable>
  );
  return (
    <View style={{backgroundColor: c.bg}}>
    <View style={{overflow: 'hidden', borderBottomLeftRadius: 26, borderBottomRightRadius: 26, backgroundColor: c.hdr, paddingTop: insets.top + 10, paddingBottom: 14, paddingHorizontal: 12}}>
      <Gradient colors={[c.hdr, mix(c.hdr, c.dark ? '#000000' : c.acc, c.dark ? 0.15 : 0.6)]} />
      <Ornament />
      <Row gap={4}>
        {onBack ? (
          btn('back', onBack)
        ) : (
          <Pressable onPress={onProfile} hitSlop={4} accessibilityLabel="My profile" style={{width: 42, height: 42, borderRadius: 21, backgroundColor: '#ffffff2b', borderWidth: 1.5, borderColor: '#ffffff66', alignItems: 'center', justifyContent: 'center'}}>
            <T size={14} weight="heavy" color="#fff">{initials(getUser()?.name || '')}</T>
          </Pressable>
        )}
        <View style={{flex: 1, paddingLeft: 4}}>
          <T size={10.5} weight="bold" color="#ffffffb0" style={{letterSpacing: 1}}>{ROLES[role].name.toUpperCase()}</T>
          <T size={19} weight={role === 'owner' ? 'display' : 'bold'} color="#fff" numberOfLines={1}>{title}</T>
          {sub ? <T size={12} color="#ffffffb0" numberOfLines={1}>{sub}</T> : null}
        </View>
        {actions ? btn('find', openSearch) : null}
        {actions ? (
          <View>
            {btn('bell', () => openActivity(go))}
            {tasks().length ? <View style={{position: 'absolute', top: 7, right: 8, width: 8, height: 8, borderRadius: 4, backgroundColor: '#ff6b6b'}} /> : null}
          </View>
        ) : null}
        {actions ? btn('more', openTools) : null}
      </Row>
      {extra ? <Row style={{justifyContent: 'flex-end', marginTop: 8, paddingHorizontal: 4}}>{extra}</Row> : null}
    </View>
    </View>
  );
}

const navFor = (role, navigation) => ({
  open: (view, arg) => navigation.push('Detail', {role, view, arg}),
  back: () => navigation.goBack(),
  tab: key => navigation.navigate('Role', {role, screen: key}, {pop: true}),
});

export function RoleScreen({route, navigation}) {
  const {role} = route.params;
  setApp(role);
  useDB();
  const c = useTheme(role);
  const insets = useSafeAreaInsets();
  const def = ROLES[role];
  const nav = navFor(role, navigation);
  const Extra = def.HeaderExtra;
  return (
    <RoleContext.Provider value={role}>
      <Tab.Navigator
        backBehavior="firstRoute"
        screenOptions={({route: r}) => {
          const t = def.tabs.find(x => x.key === r.name);
          const n = t.badge?.() || 0;
          return {
            // a plain Pressable: the default tab button draws an Android ripple
            tabBarButton: ({ref, href, pressColor, pressOpacity, hoverEffect, android_ripple, ...p}) => <Pressable {...p} ref={ref} />,
            header: () => <Header role={role} title={t.title} sub={def.sub?.()} onProfile={() => navigation.navigate('Profile')} go={nav.tab} extra={Extra ? <Extra /> : null} />,
            tabBarIcon: ({color, focused}) => (
              <View style={{width: 46, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: focused ? c.accSoft : 'transparent'}}>
                <Icon name={t.icon} color={color} size={21} />
              </View>
            ),
            tabBarLabel: t.label || t.title,
            tabBarBadge: n || undefined,
            tabBarBadgeStyle: {backgroundColor: c.bad, color: '#fff', fontSize: 10},
            tabBarActiveTintColor: c.acc,
            tabBarInactiveTintColor: c.mute,
            tabBarStyle: {backgroundColor: c.surface, borderTopWidth: 0, borderTopLeftRadius: 24, borderTopRightRadius: 24, height: 68 + insets.bottom, paddingTop: 7, elevation: 18},
            tabBarLabelStyle: {fontSize: 10.5, fontFamily: 'Figtree-SemiBold'},
            animation: 'fade',
          };
        }}>
        {def.tabs.map(t => (
          <Tab.Screen key={t.key} name={t.key}>
            {() => <Live role={role} Component={t.Component} nav={nav} />}
          </Tab.Screen>
        ))}
      </Tab.Navigator>
    </RoleContext.Provider>
  );
}

/** Redraws the screen whenever data changes. */
function Live({role, Component, ...props}) {
  setApp(role);
  useDB();
  return <Component {...props} />;
}

export function DetailScreen({route, navigation}) {
  const {role, view, arg} = route.params;
  setApp(role);
  useDB();
  const def = ROLES[role].details[view];
  const insets = useSafeAreaInsets();
  const c = useTheme(role);
  useEffect(() => {
    closeSheet();
  }, []);
  return (
    <RoleContext.Provider value={role}>
      <Header role={role} title={typeof def.title === 'function' ? def.title(arg) : def.title} go={navFor(role, navigation).tab} onBack={() => navigation.goBack()} extra={ROLES[role].HeaderExtra ? React.createElement(ROLES[role].HeaderExtra) : null} />
      {/* keeps content and action buttons clear of the phone's navigation bar */}
      <View style={{flex: 1, paddingBottom: insets.bottom, backgroundColor: c.surface}}>
        <Live role={role} Component={def.Component} arg={arg} nav={navFor(role, navigation)} />
      </View>
    </RoleContext.Provider>
  );
}

export function ProfileHeader({role, onBack}) {
  return (
    <RoleContext.Provider value={role}>
      <Header role={role} title="My profile" onBack={onBack} actions={false} />
    </RoleContext.Provider>
  );
}
