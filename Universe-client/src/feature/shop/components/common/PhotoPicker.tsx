
import {
    Image,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

type PhotoPickerProps = {
  images: string[];
  onPickImages: () => void;
  onRemoveImage: (index: number) => void;
};

export default function PhotoPicker({
  images,
  onPickImages,
  onRemoveImage,
}: PhotoPickerProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Photos</Text>

      <View style={styles.imagesContainer}>
        {images.map((uri, index) => (
          <View key={`${uri}-${index}`} style={styles.imageWrapper}>
            <Image
              source={{ uri }}
              style={styles.image}
              resizeMode="cover"
            />

            <Pressable
              style={styles.removeButton}
              onPress={() => onRemoveImage(index)}
            >
              <Text style={styles.removeButtonText}>×</Text>
            </Pressable>
          </View>
        ))}

        <Pressable
          style={styles.addButton}
          onPress={onPickImages}
        >
          <Text style={styles.addIcon}>+</Text>
          <Text style={styles.addText}>Add photo</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 18,
  },
  label: {
    color: "#17161A",
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 10,
  },
  imagesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  imageWrapper: {
    width: 82,
    height: 82,
    borderRadius: 10,
    overflow: "hidden",
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  removeButton: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 23,
    height: 23,
    borderRadius: 12,
    backgroundColor: "rgba(0,0,0,0.7)",
    alignItems: "center",
    justifyContent: "center",
  },
  removeButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    lineHeight: 21,
  },
  addButton: {
    width: 82,
    height: 82,
    borderWidth: 1,
    borderColor: "#D5DCE5",
    borderStyle: "dashed",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F8F9FB",
  },
  addIcon: {
    color: "#003C7D",
    fontSize: 25,
    fontWeight: "500",
  },
  addText: {
    color: "#77716B",
    fontSize: 10,
    marginTop: 2,
  },
});
