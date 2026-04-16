/**
 * Approval Requests — native iOS–feel example
 *
 * Drop into an app with: react-native-reanimated@3, react-native-gesture-handler,
 * react-native-safe-area-context, @react-navigation/native-stack, react-native-screens.
 *
 * Root app must wrap with GestureHandlerRootView (see INTEGRATION.txt in this folder).
 */

import React, { useCallback, useMemo, useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  StatusBar,
  Platform,
  ListRenderItem,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Animated, {
  useAnimatedScrollHandler,
  useSharedValue,
} from "react-native-reanimated";

const AnimatedFlatList = Animated.FlatList;

// —— Types —— //

type RequestStatus = "pending" | "approved" | "rejected";

type MyRequest = {
  id: string;
  typeName: string;
  submittedAt: string;
  status: RequestStatus;
  message?: string;
};

type RequestTypeRow = { id: string; title: string; subtitle: string };

type Row =
  | { key: string; kind: "sticky"; title: string }
  | { key: string; kind: "myCard"; data: MyRequest }
  | { key: string; kind: "typeRow"; data: RequestTypeRow };

// —— Demo data —— //

const DEMO_MY: MyRequest[] = [
  {
    id: "1",
    typeName: "New Structure on Property",
    submittedAt: "Nov 29, 2025",
    status: "approved",
  },
  {
    id: "2",
    typeName: "Home Architectural Change",
    submittedAt: "Sept 8, 2025",
    status: "rejected",
    message:
      "Hi Tom, the paint color of the deck that you selected is not allowed. Please reference the community bylaws for the approved options of paint color.",
  },
];

const DEMO_TYPES: RequestTypeRow[] = [
  {
    id: "arch",
    title: "Home Architectural Change",
    subtitle: "Submit plans for additions like decks, pools or windows for review",
  },
  {
    id: "paint",
    title: "Home Paint Color Change",
    subtitle: "Request approval for a new exterior color for your home",
  },
];

function buildRows(hasMy: boolean): { data: Row[]; stickyIndices: number[] } {
  const data: Row[] = [];
  const stickyIndices: number[] = [];

  if (hasMy) {
    stickyIndices.push(data.length);
    data.push({ key: "sticky-my", kind: "sticky", title: "My Requests" });
    DEMO_MY.forEach((r) => {
      data.push({ key: r.id, kind: "myCard", data: r });
    });
  }

  stickyIndices.push(data.length);
  data.push({
    key: "sticky-new",
    kind: "sticky",
    title: "Select a new request to get started",
  });
  DEMO_TYPES.forEach((t) => {
    data.push({ key: t.id, kind: "typeRow", data: t });
  });

  return { data, stickyIndices };
}

// —— Screen —— //

export default function ApprovalRequestsScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<Record<string, object | undefined>>>();

  const [myRequests] = useState<MyRequest[]>(DEMO_MY);
  const scrollY = useSharedValue(0);

  const { data, stickyIndices } = useMemo(
    () => buildRows(myRequests.length > 0),
    [myRequests.length]
  );

  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      "worklet";
      scrollY.value = e.contentOffset.y;
    },
  });

  const renderItem: ListRenderItem<Row> = useCallback(({ item }) => {
    switch (item.kind) {
      case "sticky":
        return (
          <View style={styles.stickyHeaderInner}>
            <Text style={styles.stickyTitle}>{item.title}</Text>
          </View>
        );
      case "myCard":
        return <MyRequestCard request={item.data} />;
      case "typeRow":
        return (
          <Pressable
            style={({ pressed }) => [styles.typeCard, pressed && styles.pressed]}
            onPress={() => {
              /* navigate to NewRequest with item.data */
            }}
          >
            <View style={styles.typeTextWrap}>
              <Text style={styles.typeTitle}>{item.data.title}</Text>
              <Text style={styles.typeSubtitle}>{item.data.subtitle}</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        );
      default:
        return null;
    }
  }, []);

  const keyExtractor = useCallback((item: Row) => item.key, []);

  return (
    <View style={styles.root} pointerEvents="box-none">
      <StatusBar barStyle="dark-content" />
      {/* Locked top bar — not inside FlatList; no scale, no pan */}
      <View
        style={[
          styles.topBar,
          {
            paddingTop: insets.top + 8,
            paddingBottom: 12,
          },
        ]}
        pointerEvents="box-none"
      >
        <View style={styles.topBarRow} pointerEvents="box-none">
          <Pressable
            hitSlop={12}
            onPress={() => navigation.goBack()}
            style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
          >
            <Text style={styles.backGlyph}>‹</Text>
          </Pressable>
          <Text style={styles.screenTitle} numberOfLines={1}>
            Approval Requests
          </Text>
          <View style={styles.topBarSpacer} />
        </View>
      </View>

      <AnimatedFlatList
        data={data}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        stickyHeaderIndices={stickyIndices}
        // iOS scroll feel
        bounces
        alwaysBounceVertical
        decelerationRate="normal"
        scrollEventThrottle={16}
        {...(Platform.OS === "ios" && {
          contentInsetAdjustmentBehavior: "automatic" as const,
        })}
        onScroll={onScroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + 24 },
        ]}
        // Performance: windowing
        initialNumToRender={12}
        maxToRenderPerBatch={8}
        windowSize={7}
        removeClippedSubviews={Platform.OS === "android"}
        // Background must not steal touches
        style={styles.list}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={<View style={styles.listTopSpacer} />}
      />
    </View>
  );
}

function MyRequestCard({ request }: { request: MyRequest }) {
  return (
    <View style={styles.myCard}>
      <View style={styles.myCardTop}>
        <View style={styles.flex}>
          <Text style={styles.cardTitle}>{request.typeName}</Text>
          <Text style={styles.cardMeta}>Submitted {request.submittedAt}</Text>
        </View>
        <Pressable hitSlop={8}>
          <Text style={styles.viewLink}>View</Text>
        </Pressable>
      </View>
      <View style={styles.hairline} />
      <Text
        style={[
          styles.statusText,
          request.status === "approved" && styles.statusApproved,
          request.status === "rejected" && styles.statusRejected,
        ]}
      >
        {request.status === "approved" && "Your request has been approved"}
        {request.status === "rejected" && "Your request has been rejected"}
        {request.status === "pending" && "Your request has been submitted"}
      </Text>
      {request.message ? <Text style={styles.bodyNote}>{request.message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#F8F7F6",
  },
  topBar: {
    backgroundColor: "#F8F7F6",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E9E5E2",
    zIndex: 10,
  },
  topBarRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    gap: 8,
  },
  backBtn: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  backGlyph: {
    fontSize: 28,
    color: "#1C1917",
    marginTop: -2,
  },
  screenTitle: {
    flex: 1,
    fontSize: 23,
    fontWeight: "600",
    lineHeight: 25.3,
    color: "#1C1917",
  },
  topBarSpacer: {
    width: 30,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
  },
  listTopSpacer: {
    height: 8,
  },
  stickyHeaderInner: {
    backgroundColor: "#F8F7F6",
    paddingTop: 8,
    paddingBottom: 10,
  },
  stickyTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1C1917",
  },
  myCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E9E5E2",
    padding: 16,
    marginBottom: 10,
  },
  myCardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  flex: { flex: 1 },
  cardTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1C1917",
  },
  cardMeta: {
    marginTop: 2,
    fontSize: 14,
    color: "#6E6B68",
  },
  viewLink: {
    fontSize: 15,
    fontWeight: "600",
    color: "#024644",
  },
  hairline: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: "#DDD8D3",
    marginVertical: 14,
  },
  statusText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#024644",
  },
  statusApproved: { color: "#024644" },
  statusRejected: { color: "#D34B1F" },
  bodyNote: {
    marginTop: 10,
    fontSize: 14,
    lineHeight: 20,
    color: "#6F6962",
  },
  typeCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E9E5E2",
    padding: 16,
    marginBottom: 10,
  },
  typeTextWrap: { flex: 1, paddingRight: 8 },
  typeTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1C1917",
  },
  typeSubtitle: {
    marginTop: 4,
    fontSize: 14,
    color: "#6E6B68",
    lineHeight: 19,
  },
  chevron: {
    fontSize: 22,
    fontWeight: "700",
    color: "#3B3633",
  },
  pressed: { opacity: 0.7 },
});
