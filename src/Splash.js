import React, {useEffect, useRef, useState} from 'react';
import {Animated, Easing, StatusBar, StyleSheet, Text, View} from 'react-native';
import Svg, {Path} from 'react-native-svg';
import {font} from './theme';
import {Fields, Gradient, Ornament} from './ui/fx';

const FILL_MS = 1500;
const HOLD_MS = 500;

/** Launch screen: the logo grows in, the name follows, then the whole screen fades into the app. */
export default function Splash({ready, onDone}) {
  const logo = useRef(new Animated.Value(0)).current;
  const words = useRef(new Animated.Value(0)).current;
  const bar = useRef(new Animated.Value(0)).current;
  const out = useRef(new Animated.Value(1)).current;
  const [played, setPlayed] = useState(false);

  useEffect(() => {
    Animated.parallel([
      Animated.spring(logo, {toValue: 1, useNativeDriver: true, speed: 6, bounciness: 9}),
      Animated.timing(words, {toValue: 1, duration: 450, delay: 150, useNativeDriver: true}),
      Animated.timing(bar, {toValue: 1, duration: FILL_MS, easing: Easing.inOut(Easing.cubic), useNativeDriver: true}),
    ]).start(() => setPlayed(true));
  }, [logo, words, bar]);

  // leave only after the animation has really played, however slow the phone
  useEffect(() => {
    if (!ready || !played) return;
    const timer = setTimeout(() => {
      Animated.timing(out, {toValue: 0, duration: 350, useNativeDriver: true}).start(onDone);
    }, HOLD_MS);
    return () => clearTimeout(timer);
  }, [ready, played, out, onDone]);

  return (
    <Animated.View style={[StyleSheet.absoluteFill, s.screen, {opacity: out}]}>
      <StatusBar barStyle="light-content" />
      <Gradient colors={['#0b2016', '#14452c', '#2f8657']} />
      <Ornament size={300} top={-40} right={-90} />
      <Fields />
      <Animated.View style={[s.halo, {transform: [{scale: logo.interpolate({inputRange: [0, 1], outputRange: [0.8, 1]})}]}]}>
        <View style={s.tile}>
          {/* same mark as the app icon */}
          <Svg width={96} height={96} viewBox="18 20 72 72" fill="none">
            <Path d="M54 58C54 42 64 31 80 30C80 47 70 58 54 58Z" fill="#7FD99A" />
            <Path d="M54 58C54 46 46 38 30 37C30 50 39 58 54 58Z" fill="#E8C46A" />
            <Path d="M54 74L54 52" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
            <Path d="M32 76Q54 68 76 76M38 82Q54 77 70 82" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
          </Svg>
        </View>
      </Animated.View>
      <Animated.View style={{alignItems: 'center', opacity: words, transform: [{translateY: words.interpolate({inputRange: [0, 1], outputRange: [14, 0]})}]}}>
        <Text style={s.name}>PlantOps</Text>
        <Text style={s.tag}>From plan to harvest</Text>
      </Animated.View>
      <View style={s.track}>
        <Animated.View style={[s.fill, {transform: [{translateX: bar.interpolate({inputRange: [0, 1], outputRange: [-140, 0]})}]}]} />
      </View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  screen: {alignItems: 'center', justifyContent: 'center', backgroundColor: '#14241b'},
  halo: {width: 168, height: 168, borderRadius: 56, backgroundColor: '#ffffff14', alignItems: 'center', justifyContent: 'center', marginBottom: 26},
  tile: {width: 132, height: 132, borderRadius: 42, backgroundColor: '#14241b', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#ffffff2e', elevation: 12},
  name: {fontFamily: font.display, fontSize: 42, color: '#fff'},
  tag: {fontFamily: font.semi, fontSize: 15, color: '#bfe0cc', letterSpacing: 1.5, marginTop: 2},
  track: {position: 'absolute', bottom: 90, width: 140, height: 4, borderRadius: 2, backgroundColor: '#ffffff26', overflow: 'hidden'},
  fill: {width: 140, height: 4, borderRadius: 2, backgroundColor: '#E8C46A'},
});
