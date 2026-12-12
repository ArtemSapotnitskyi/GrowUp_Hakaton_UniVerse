
import * as ImagePicker from "expo-image-picker";
import { Alert } from "react-native";

import type { Dispatch, SetStateAction } from "react";

export default function useImagePicker(
  images: string[],
  setImages: Dispatch<SetStateAction<string[]>>
) {
  const pickImages = async () => {
    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        "Permission required",
        "Please allow access to your photo library."
      );
      return;
    }

    const remaining = 5 - images.length;

    if (remaining <= 0) {
      Alert.alert(
        "Photo limit",
        "You can add up to 5 photos."
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      selectionLimit: remaining,
      quality: 0.8,
    });

    if (!result.canceled) {
      const selectedImages = result.assets.map(
        (asset) => asset.uri
      );

      setImages((previous) =>
        [...previous, ...selectedImages].slice(0, 5)
      );
    }
  };

  const removeImage = (uri: string) => {
    setImages((previous) =>
      previous.filter((image) => image !== uri)
    );
  };

  return {
    pickImages,
    removeImage,
  };
}
