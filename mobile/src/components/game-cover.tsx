import { Ionicons } from "@expo/vector-icons";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

type GameCoverProps = {
  tone: string;
  children?: ReactNode;
  iconSize?: number;
  iconColor?: string;
  style?: StyleProp<ViewStyle>;
};

export function GameCover({
  tone,
  children,
  iconSize = 24,
  iconColor = "rgba(232, 242, 245, 0.28)",
  style,
}: GameCoverProps) {
  return (
    <View style={[styles.cover, { backgroundColor: tone }, style]}>
      <Ionicons
        name="game-controller"
        size={iconSize}
        color={iconColor}
        accessible={false}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  cover: {
    alignItems: "center",
    justifyContent: "center",
  },
});
