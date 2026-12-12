
import * as ImagePicker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { Alert } from "react-native";

import type { Dispatch, SetStateAction } from "react";
import type { ListingImage } from "../types/shop";

export default function useImagePicker(
  images: ListingImage[],
  setImages: Dispatch<SetStateAction<ListingImage[]>>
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
      try {
        const selectedImages: ListingImage[] = [];

        for (const asset of result.assets) {
          const renderedImage = await ImageManipulator.manipulate(
            asset.uri,
            { maxWidth: 1600, maxHeight: 1600 }
          ).renderAsync();
          const compressedImage = await renderedImage.saveAsync({
            compress: 0.7,
            format: SaveFormat.JPEG,
          });

          selectedImages.push({
            uri: compressedImage.uri,
            fileName: "photo.jpg",
            mimeType: "image/jpeg",
          });
        }

        setImages((previous) =>
          [...previous, ...selectedImages].slice(0, 5)
        );
      } catch (error) {
        Alert.alert(
          "Photo processing failed",
          error instanceof Error
            ? error.message
            : "Could not compress the selected photo."
        );
      }
    }
  };

  const removeImage = (uri: string) => {
    setImages((previous) =>
      previous.filter((image) => image.uri !== uri)
    );
  };

  return {
    pickImages,
    removeImage,
  };
}
