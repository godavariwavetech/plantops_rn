import React, {useEffect, useId, useRef, useState} from 'react';
import {Animated, StyleSheet, View} from 'react-native';
import Svg, {Circle, Defs, LinearGradient, Path, Rect, Stop} from 'react-native-svg';

/** Soft, layered shadow used by every raised surface. */
export const lift = dark => (dark ? {} : {boxShadow: '0px 2px 4px rgba(16,42,30,0.04), 0px 10px 24px rgba(16,42,30,0.08)'});

/** Fills its parent with a diagonal gradient. Put it first inside a View with overflow hidden. */
export function Gradient({colors}) {
  const id = 'g' + useId().replace(/[^a-zA-Z0-9]/g, '');
  // Sized from the real layout: percentage sizes leave gaps when the parent grows after first paint.
  const [box, setBox] = useState(null);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} onLayout={e => setBox(e.nativeEvent.layout)}>
      {box ? (
        <Svg width={box.width} height={box.height}>
          <Defs>
            <LinearGradient id={id} x1="0" y1="0" x2={box.width} y2={box.height} gradientUnits="userSpaceOnUse">
              {colors.map((col, i) => <Stop key={i} offset={i / (colors.length - 1)} stopColor={col} />)}
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width={box.width} height={box.height} fill={`url(#${id})`} />
        </Svg>
      ) : null}
    </View>
  );
}

/** Mixes two #rrggbb colours; t = how much of b. */
export function mix(a, b, t) {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const x = p(a);
  const y = p(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

/** Decorative rings and a leaf in the top-right corner of headers. */
export function Ornament({size = 190, top = -40, right = -30}) {
  return (
    <View pointerEvents="none" style={{position: 'absolute', top, right, opacity: 0.16}}>
      <Svg width={size} height={size} viewBox="0 0 200 200" fill="none" stroke="#fff">
        <Circle cx="120" cy="80" r="78" strokeWidth="1.5" />
        <Circle cx="120" cy="80" r="54" strokeWidth="1.5" />
        <Path d="M92 112c0-40 28-62 68-62 0 40-24 66-68 62zm0 0l34-32" strokeWidth="3" strokeLinecap="round" />
      </Svg>
    </View>
  );
}

/** Layered field rows along the bottom of the home banner. */
export function Fields() {
  return (
    <Svg style={{position: 'absolute', left: 0, right: 0, bottom: 0}} width="100%" height={90} viewBox="0 0 360 90" preserveAspectRatio="none">
      <Path d="M0 50C70 18 150 62 230 36s100-20 130-4v58H0z" fill="#ffffff" opacity="0.07" />
      <Path d="M0 70c80-30 140 8 220-10s100-12 140 2v28H0z" fill="#ffffff" opacity="0.08" />
    </Svg>
  );
}

/** Circular percentage gauge. */
export function Ring({pct, size = 74, stroke = 8, color, track, children}) {
  const r = (size - stroke) / 2;
  const len = 2 * Math.PI * r;
  return (
    <View style={{width: size, height: size, alignItems: 'center', justifyContent: 'center'}}>
      <Svg width={size} height={size} style={{position: 'absolute', transform: [{rotate: '-90deg'}]}}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={`${(len * Math.min(100, pct)) / 100} ${len}`} />
      </Svg>
      {children}
    </View>
  );
}

/** Fades and slides its children in once. */
export function Appear({children, delay = 0, style}) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(a, {toValue: 1, delay, useNativeDriver: true, speed: 14, bounciness: 4}).start();
  }, [a, delay]);
  return (
    <Animated.View style={[style, {opacity: a, transform: [{translateY: a.interpolate({inputRange: [0, 1], outputRange: [16, 0]})}]}]}>
      {children}
    </Animated.View>
  );
}
