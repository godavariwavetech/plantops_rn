import {useColorScheme} from 'react-native';
import {S} from './core/engine';

const light = {
  dark: false, bg: '#f2f5f3', surface: '#ffffff', sunk: '#ebede8', ink: '#18201b', mute: '#5b665f', line: '#e6ebe7',
  ok: '#1b6b3e', okbg: '#e0f0e6', warn: '#8a560a', warnbg: '#faedd5', bad: '#ad2e1e', badbg: '#f9e3df', info: '#225797', infobg: '#e1ebf7',
  roles: {
    owner: ['#8a5d0f', '#f5ecda', '#14213a'], program: ['#0b6767', '#dcefee', '#0b3f42'], supervisor: ['#a84d09', '#fbe7d4', '#33240f'],
    field: ['#1b7339', '#ddefe2', '#135127'], store: ['#2a5784', '#e0e9f3', '#1c3048'], home: ['#1b7339', '#ddefe2', '#14241b'],
  },
};
const dark = {
  dark: true, bg: '#0e1210', surface: '#171d19', sunk: '#111612', ink: '#e4eae5', mute: '#97a49b', line: '#29322c',
  ok: '#62c48b', okbg: '#14301f', warn: '#e6ad55', warnbg: '#382a12', bad: '#f17d6c', badbg: '#3b1c17', info: '#7fb0ea', infobg: '#16283d',
  roles: {
    owner: ['#dcae55', '#33291a', '#14213a'], program: ['#57c5c0', '#133533', '#0b3f42'], supervisor: ['#f29a52', '#3b2716', '#33240f'],
    field: ['#64c98a', '#16331f', '#135127'], store: ['#86b5e3', '#182a3d', '#1c3048'], home: ['#64c98a', '#16331f', '#14241b'],
  },
};

export const font = {regular: 'Figtree-Regular', semi: 'Figtree-SemiBold', bold: 'Figtree-Bold', heavy: 'Figtree-ExtraBold', display: 'Fraunces-SemiBold'};

export function useTheme(role = 'home') {
  const scheme = useColorScheme();
  const isDark = (S?.theme === 'system' ? scheme : S?.theme) === 'dark';
  const c = isDark ? dark : light;
  const [acc, accSoft, hdr] = c.roles[role] || c.roles.home;
  return {...c, acc, accSoft, hdr, accInk: isDark ? '#0e1210' : '#ffffff'};
}
