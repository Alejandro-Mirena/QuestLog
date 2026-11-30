import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, View } from "react-native";

import { Colors } from "@/constants/colors";

type RatingInputProps = {
  value: number;
  onChange: (rating: number) => void;
};

export function RatingInput({ value, onChange }: RatingInputProps) {
  return (
    <View style={styles.row}>
      {Array.from({ length: 5 }, (_, index) => {
        const star = index + 1;
        const filled = star <= value;

        return (
          <Pressable
            key={star}
            onPress={() => onChange(star)}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel={`Puntuar con ${star} ${
              star === 1 ? "estrella" : "estrellas"
            }`}
            accessibilityState={{ selected: filled }}
            style={styles.star}
          >
            <Ionicons
              name={filled ? "star" : "star-outline"}
              size={28}
              color={filled ? Colors.rating : Colors.textMuted}
              accessible={false}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 4,
  },
  star: {
    padding: 2,
  },
});
