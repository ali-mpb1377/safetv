import React, { useRef, useState } from "react";
import { Modal, View, ScrollView, Pressable, StyleSheet, Platform } from "react-native";

import { ThemedText } from "@/components/ThemedText";
import { TVFocusablePressable } from "@/components/TVFocusablePressable";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import type { Channel } from "@/types/playlist";

const ROW = 52;
// Only rows near the focused one are rendered, so big categories stay smooth.
const AROUND = 25;

/** Glass channel list on the right side of the full-screen player. */
export function ChannelListPanel({
  channels,
  currentId,
  onSelect,
  onClose,
}: {
  channels: Channel[];
  currentId?: string;
  onSelect: (id: string) => void;
  onClose: () => void;
}) {
  const { theme } = useTheme();
  const current = Math.max(0, channels.findIndex((c) => c.id === currentId));
  const [center, setCenter] = useState(current);
  const scrollRef = useRef<ScrollView>(null);
  const start = Math.max(0, center - AROUND);
  const end = Math.min(channels.length, center + AROUND);

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.root}>
        <Pressable style={styles.outside} onPress={onClose} focusable={false} />
        <View style={styles.panel}>
          <ThemedText type="h4" style={styles.title} numberOfLines={1}>
            {channels[current]?.group ?? "Channels"}
          </ThemedText>
          <ScrollView
            ref={scrollRef}
            onLayout={() =>
              scrollRef.current?.scrollTo({ y: Math.max(0, current - 3) * ROW, animated: false })
            }
            scrollEventThrottle={100}
            onScroll={(e) => {
              // Touch scrolling moves the rendered window too.
              const i = Math.round(e.nativeEvent.contentOffset.y / ROW) + 5;
              if (Math.abs(i - center) > 10) setCenter(i);
            }}
          >
            <View style={{ height: start * ROW }} />
            {channels.slice(start, end).map((ch, k) => (
              <TVFocusablePressable
                key={ch.id}
                onPress={() => onSelect(ch.id)}
                hasTVPreferredFocus={Platform.isTV && ch.id === currentId}
                onFocusChange={(f: boolean) => {
                  if (f && Math.abs(start + k - center) > 10) setCenter(start + k);
                }}
                accessibilityLabel={ch.name}
                baseStyle={[
                  styles.row,
                  ch.id === currentId && { backgroundColor: theme.primary + "40" },
                ]}
                focusedStyle={{ borderColor: theme.primary, backgroundColor: theme.primary + "66" }}
              >
                <ThemedText type="body" numberOfLines={1} style={styles.name}>
                  {start + k + 1}. {ch.name}
                </ThemedText>
              </TVFocusablePressable>
            ))}
            <View style={{ height: (channels.length - end) * ROW }} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, flexDirection: "row" },
  outside: { flex: 1 },
  panel: {
    width: "34%",
    minWidth: 260,
    backgroundColor: "rgba(10,14,28,0.62)",
    borderLeftWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    padding: Spacing.md,
  },
  title: { color: "#fff", marginBottom: Spacing.sm },
  row: {
    height: ROW - 4,
    marginBottom: 4,
    justifyContent: "center",
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderWidth: 2,
    borderColor: "transparent",
  },
  name: { color: "#fff" },
});
