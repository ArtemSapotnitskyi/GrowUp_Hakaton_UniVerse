import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path, Rect } from "react-native-svg";
import NotificationBanner from "@/components/ui/NotificationBanner/NotificationBanner";
import { QuestItem } from "../types/index";

interface QrScannerModalProps {
  visible: boolean;
  quest: QuestItem | null;
  onScanSuccess: (questId: string, code: string) => void;
  onClose: () => void;
}

const CloseIcon = ({ color = "#FFFFFF" }: { color?: string }) => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M6 6L18 18M18 6L6 18"
      stroke={color}
      strokeWidth={2.3}
      strokeLinecap="round"
    />
  </Svg>
);

const QrIcon = ({
  color = "#FFFFFF",
  size = 18,
}: {
  color?: string;
  size?: number;
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect
      x={3}
      y={3}
      width={7}
      height={7}
      rx={1.5}
      stroke={color}
      strokeWidth={2}
    />
    <Rect
      x={14}
      y={3}
      width={7}
      height={7}
      rx={1.5}
      stroke={color}
      strokeWidth={2}
    />
    <Rect
      x={3}
      y={14}
      width={7}
      height={7}
      rx={1.5}
      stroke={color}
      strokeWidth={2}
    />
    <Path
      d="M14 14H17V17H14V14ZM18 18H21V21H18V18ZM14 20H16M20 14H21"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const CheckCircleIcon = () => (
  <Svg width={44} height={44} viewBox="0 0 24 24" fill="none">
    <Path
      d="M20 6L9 17L4 12"
      stroke="#FFFFFF"
      strokeWidth={2.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const PinIcon = () => (
  <Svg width={25} height={25} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 21C12 21 18 15.6 18 10.5C18 7.19 15.31 4.5 12 4.5C8.69 4.5 6 7.19 6 10.5C6 15.6 12 21 12 21Z"
      stroke="#003C7D"
      strokeWidth={2}
      strokeLinejoin="round"
    />
    <Path
      d="M12 12.2C12.94 12.2 13.7 11.44 13.7 10.5C13.7 9.56 12.94 8.8 12 8.8C11.06 8.8 10.3 9.56 10.3 10.5C10.3 11.44 11.06 12.2 12 12.2Z"
      fill="#003C7D"
    />
  </Svg>
);

export default function QrScannerModal({
  visible,
  quest,
  onScanSuccess,
  onClose,
}: QrScannerModalProps) {
  const insets = useSafeAreaInsets();
  const scanLineY = useRef(new Animated.Value(0)).current;
  const scanTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [scanState, setScanState] = useState<"scanning" | "success">(
    "scanning",
  );
  const [cameraNoticeKey, setCameraNoticeKey] = useState<number | null>(null);

  const clearScanTimer = useCallback(() => {
    if (scanTimerRef.current) {
      clearTimeout(scanTimerRef.current);
      scanTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!visible) {
      clearScanTimer();
      setScanState("scanning");
      setCameraNoticeKey(null);
      return;
    }

    setScanState("scanning");
    setCameraNoticeKey(null);
    scanLineY.setValue(0);

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scanLineY, {
          toValue: 204,
          duration: 1700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(scanLineY, {
          toValue: 0,
          duration: 1700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    loop.start();
    return () => {
      loop.stop();
      clearScanTimer();
    };
  }, [visible, scanLineY, clearScanTimer]);

  const hideCameraNotice = useCallback(() => {
    setCameraNoticeKey(null);
  }, []);

  if (!quest) return null;

  const completedCount = quest.steps.filter((s) => s.completed).length;
  const nextStep = quest.steps.find((s) => !s.completed);
  const stepIndex = Math.min(completedCount + 1, quest.steps.length);

  const handleClose = () => {
    clearScanTimer();
    onClose();
  };

  const handleFramePress = () => {
    if (scanState === "success") return;
    setCameraNoticeKey(Date.now());
  };

  const handleSimulatedScan = () => {
    if (scanState === "success") return;
    setCameraNoticeKey(null);
    setScanState("success");

    const scannedCode = nextStep?.qrCode ?? "";
    clearScanTimer();
    scanTimerRef.current = setTimeout(() => {
      scanTimerRef.current = null;
      onScanSuccess(quest.id, scannedCode);
    }, 520);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <View style={styles.root}>
        {/*
          Replace this dark backdrop with expo-camera <CameraView /> when running on a physical device:
          <CameraView
            style={StyleSheet.absoluteFill}
            barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
            onBarcodeScanned={({ data }) => handleSimulatedScan()}
          />
        */}
        <View style={styles.cameraBackdrop} />

        {/* Top Bar */}
        <View
          style={[styles.topBar, { paddingTop: Math.max(insets.top, 16) + 8 }]}
        >
          <View style={styles.topPill}>
            <View style={styles.topPillDot} />
            <Text style={styles.topPillText}>
              STEP {stepIndex} OF {quest.steps.length}
            </Text>
          </View>

          <Pressable
            onPress={handleClose}
            accessibilityRole="button"
            accessibilityLabel="Close scanner"
            style={({ pressed }) => [
              styles.closeBtn,
              pressed && styles.pressed,
            ]}
          >
            <CloseIcon color="#FFFFFF" />
          </Pressable>
        </View>

        {/* Center Viewfinder */}
        <View style={styles.scannerStage}>
          <Text style={styles.stageTitle} numberOfLines={1}>
            {quest.title}
          </Text>
          <Text style={styles.stageSubtitle}>
            Align the campus QR plaque inside the frame
          </Text>

          <Pressable
            onPress={handleFramePress}
            accessibilityRole="button"
            accessibilityLabel="QR camera viewfinder"
            style={styles.frameWrap}
          >
            <View style={[styles.corner, styles.cornerTL]} />
            <View style={[styles.corner, styles.cornerTR]} />
            <View style={[styles.corner, styles.cornerBL]} />
            <View style={[styles.corner, styles.cornerBR]} />

            {scanState === "scanning" ? (
              <Animated.View
                style={[
                  styles.laserLine,
                  { transform: [{ translateY: scanLineY }] },
                ]}
              />
            ) : (
              <View style={styles.successOverlay}>
                <View style={styles.successCircle}>
                  <CheckCircleIcon />
                </View>
                <Text style={styles.successText}>Verified!</Text>
              </View>
            )}
          </Pressable>
        </View>

        {/* Bottom Sheet Info */}
        <View
          style={[
            styles.bottomSheet,
            { paddingBottom: Math.max(insets.bottom, 16) + 8 },
          ]}
        >
          <View style={styles.handle} />

          {nextStep && (
            <View style={styles.targetCard}>
              <View style={styles.targetIconWrap}>
                <PinIcon />
              </View>
              <View style={styles.targetInfo}>
                <Text style={styles.targetLabel} numberOfLines={1}>
                  {nextStep.label}
                </Text>
                <Text style={styles.targetHint} numberOfLines={1}>
                  {nextStep.locationHint}
                </Text>
              </View>
            </View>
          )}

          <View style={styles.actions}>
            <Pressable
              onPress={handleClose}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.secondaryBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.secondaryBtnText}>Cancel</Text>
            </Pressable>

            <Pressable
              onPress={handleSimulatedScan}
              disabled={scanState === "success"}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.primaryBtn,
                scanState === "success" && styles.primaryBtnSuccess,
                pressed && styles.pressed,
              ]}
            >
              <QrIcon color="#FFFFFF" size={17} />
              <Text style={styles.primaryBtnText}>
                {scanState === "success" ? "Scanned!" : "Simulate QR scan"}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* In-modal banner since native Modal renders above root provider */}
        <NotificationBanner
          triggerKey={cameraNoticeKey ?? undefined}
          visible={cameraNoticeKey !== null}
          title="Camera scanner coming soon"
          message="Live camera scanning will arrive in an upcoming update. Use Simulate QR scan below."
          variant="warning"
          onHide={hideCameraNotice}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: "space-between",
  },
  cameraBackdrop: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "#141317",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  topPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: "rgba(255, 255, 255, 0.14)",
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
  },
  topPillDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#D0E5FB",
  },
  topPillText: {
    fontFamily: "Onest_700Bold",
    fontSize: 11.5,
    letterSpacing: 0.7,
    color: "#FFFFFF",
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.16)",
    alignItems: "center",
    justifyContent: "center",
  },
  scannerStage: {
    alignItems: "center",
    paddingHorizontal: 24,
  },
  stageTitle: {
    fontFamily: "Onest_800ExtraBold",
    fontSize: 21,
    color: "#FFFFFF",
    letterSpacing: -0.4,
    marginBottom: 4,
    textAlign: "center",
  },
  stageSubtitle: {
    fontFamily: "Onest_400Regular",
    fontSize: 13.5,
    color: "rgba(255, 255, 255, 0.68)",
    marginBottom: 28,
    textAlign: "center",
  },
  frameWrap: {
    width: 244,
    height: 244,
    borderRadius: 28,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    padding: 18,
    overflow: "hidden",
    position: "relative",
    justifyContent: "flex-start",
  },
  corner: {
    position: "absolute",
    width: 34,
    height: 34,
    borderColor: "#003C7D",
  },
  cornerTL: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 24,
  },
  cornerTR: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 24,
  },
  cornerBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 24,
  },
  cornerBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 24,
  },
  laserLine: {
    height: 3,
    width: "100%",
    borderRadius: 999,
    backgroundColor: "#003C7D",
    shadowColor: "#003C7D",
    shadowOpacity: 0.9,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
  successOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(30, 107, 58, 0.88)",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  successCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: "rgba(255, 255, 255, 0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  successText: {
    fontFamily: "Onest_700Bold",
    fontSize: 16,
    color: "#FFFFFF",
  },
  bottomSheet: {
    backgroundColor: "#F6F5F0",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 18,
    paddingTop: 10,
    gap: 14,
  },
  handle: {
    alignSelf: "center",
    width: 38,
    height: 4.5,
    borderRadius: 999,
    backgroundColor: "#DDD8CF",
    marginBottom: 2,
  },
  targetCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#ECE8E1",
    borderRadius: 18,
    padding: 13,
    gap: 12,
  },
  targetIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#EBF3FC",
    alignItems: "center",
    justifyContent: "center",
  },
  targetInfo: {
    flex: 1,
    gap: 2,
  },
  targetLabel: {
    fontFamily: "Onest_700Bold",
    fontSize: 14.5,
    color: "#17161A",
  },
  targetHint: {
    fontFamily: "Onest_400Regular",
    fontSize: 12.5,
    color: "#6B665F",
  },
  actions: {
    flexDirection: "row",
    gap: 10,
  },
  secondaryBtn: {
    paddingHorizontal: 20,
    height: 50,
    borderRadius: 16,
    backgroundColor: "#EAE6DE",
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryBtnText: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 15,
    color: "#17161A",
  },
  primaryBtn: {
    flex: 1,
    flexDirection: "row",
    gap: 8,
    height: 50,
    borderRadius: 16,
    backgroundColor: "#003C7D",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#082a4f",
    shadowOpacity: 0.24,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  primaryBtnSuccess: {
    backgroundColor: "#1E6B3A",
  },
  primaryBtnText: {
    fontFamily: "Onest_700Bold",
    fontSize: 15,
    color: "#FFFFFF",
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.975 }],
  },
});
