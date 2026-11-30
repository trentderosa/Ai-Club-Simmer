/**
 * Page scaffolding: safe-area screen, top bar, sticky footer, rules and
 * section heads. Hierarchy comes from rules and type, not cards or shadows.
 *
 * A phone-width window stays one full-bleed column. From WIDE_MIN up, the
 * page is a centered frame and screens set existing pieces side by side, so
 * a desktop browser is not a phone column in an empty window.
 */
import { Children, type ReactNode } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { color, space } from '../theme/tokens';
import { T } from './text';

/** Wide compositions start here. Narrower windows keep the phone column. */
export const WIDE_MIN = 840;
/**
 * Today stays one column until both the next-dish card and the path fit.
 * Just above WIDE_MIN the path column would squeeze the card.
 */
export const TODAY_SPLIT_MIN = 1040;
/** Desktop frame. Phone windows ignore it and use the full width. */
export const FRAME_MAX = 1120;

export function useFrame(): { wide: boolean; width: number; frame: ViewStyle } {
  const { width } = useWindowDimensions();
  const wide = width >= WIDE_MIN;
  return {
    wide,
    width,
    frame: wide
      ? { width: '100%', maxWidth: FRAME_MAX, alignSelf: 'center' }
      : { width: '100%', alignSelf: 'center' },
  };
}

const splitCol: ViewStyle = { flex: 1, minWidth: 0 };

/**
 * Phone: stack children in order. Wide: equal columns, so a headline and a
 * form (or a list and a card) share the frame without stretching either one.
 */
export function Split({ children, gap = space.s8 }: { children: ReactNode; gap?: number }) {
  const { wide } = useFrame();
  const items = Children.toArray(children);
  if (!wide || items.length < 2) return <>{children}</>;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap }}>
      {Children.map(items, (child) => (
        <View style={splitCol}>{child}</View>
      ))}
    </View>
  );
}

/**
 * Sticky-footer action. On a phone it is the whole bar. On a wide window it
 * sits in the right half so it lines up with a split form instead of spanning
 * the frame as one long slab.
 */
export function FrameFooter({ children }: { children: ReactNode }) {
  const { wide } = useFrame();
  if (!wide) return <>{children}</>;
  return (
    <>
      <View style={splitCol} />
      <View style={splitCol}>{children}</View>
    </>
  );
}

export function Screen({
  children,
  footer,
  background = color.paper,
  scroll = true,
  edges = ['top'],
  contentStyle,
}: {
  children: ReactNode;
  /** Sticky footer (primary action), sits on a hairline like the mockups. */
  footer?: ReactNode;
  background?: string;
  scroll?: boolean;
  edges?: ('top' | 'bottom')[];
  contentStyle?: StyleProp<ViewStyle>;
}) {
  const insets = useSafeAreaInsets();
  const { frame } = useFrame();
  return (
    <SafeAreaView edges={edges} style={[styles.fill, { backgroundColor: background }]}>
      {scroll ? (
        <ScrollView style={styles.fill} contentContainerStyle={[styles.content, frame, contentStyle]} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.fill, frame, contentStyle]}>{children}</View>
      )}
      {footer ? (
        <View style={[styles.footerBar, { backgroundColor: background, paddingBottom: Math.max(insets.bottom, space.s3) + space.s3 }]}>
          <View style={[styles.footer, frame]}>{footer}</View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

export function TopBar({ left, title, right }: { left?: ReactNode; title?: string; right?: ReactNode }) {
  return (
    <View style={styles.topbar}>
      <View style={styles.side}>{left}</View>
      {title ? (
        <T variant="byline" color="ink3" numberOfLines={1} style={styles.title}>
          {title}
        </T>
      ) : (
        <View style={styles.title} />
      )}
      <View style={[styles.side, styles.sideRight]}>{right}</View>
    </View>
  );
}

export function Rule({ strong, dashed, style }: { strong?: boolean; dashed?: boolean; style?: StyleProp<ViewStyle> }) {
  return (
    <View
      style={[
        dashed ? { borderTopWidth: 1, borderStyle: 'dashed', borderColor: color.rule } : { height: 1, backgroundColor: strong ? color.ink : color.rule },
        style,
      ]}
    />
  );
}

/** "Ingredients ...... 13 items" over a 1px ink rule. */
export function SectionHead({ title, aside }: { title: string; aside?: ReactNode }) {
  return (
    <View style={styles.sh}>
      <T variant="h2" accessibilityRole="header" style={styles.shTitle}>
        {title}
      </T>
      {typeof aside === 'string' ? (
        <T variant="caption">{aside}</T>
      ) : (
        aside
      )}
    </View>
  );
}

export const gutter = { paddingHorizontal: space.gutter } as const;

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { paddingBottom: space.s8, flexGrow: 1 },
  footerBar: { borderTopWidth: 1, borderTopColor: color.rule },
  footer: { paddingHorizontal: space.gutter, paddingTop: space.s3, flexDirection: 'row', gap: space.s3 },
  topbar: { height: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.s3 },
  side: { width: 48, alignItems: 'flex-start' },
  sideRight: { alignItems: 'flex-end' },
  title: { flex: 1, textAlign: 'center' },
  sh: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.s3, paddingBottom: space.s3, borderBottomWidth: 1, borderBottomColor: color.ink },
  shTitle: { flexShrink: 1 },
});
