import { useCallback, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import * as ImagePicker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { useNotification } from "@/components/ui/NotificationBanner/NotificationContext";
import type { ListingImage, ShopModalBanner } from "../types";

const MAX_PHOTOS = 5;
const MAX_DIMENSION = 1600;

type NotifyPayload = Omit<ShopModalBanner, "id">;

export default function useImagePicker(
  images: ListingImage[],
  setImages: Dispatch<SetStateAction<ListingImage[]>>,
  onNotify?: (payload: NotifyPayload) => void,
) {
  const { showNotification } = useNotification();
  const [isPickingImages, setIsPickingImages] = useState(false);
  const pickingRef = useRef(false);

  const notify = useCallback(
    (payload: NotifyPayload) => {
      if (onNotify) {
        onNotify(payload);
      } else {
        showNotification({
          title: payload.title,
          message: payload.message,
          variant: payload.variant ?? "error",
        });
      }
    },
    [onNotify, showNotification],
  );

  const pickImages = useCallback(async () => {
    if (pickingRef.current) return;

    const remaining = MAX_PHOTOS - images.length;
    if (remaining <= 0) {
      notify({
        title: "Photo limit reached",
        message: `You can add up to ${MAX_PHOTOS} photos per listing.`,
        variant: "warning",
      });
      return;
    }

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      notify({
        title: "Permission required",
        message: "Allow access to your photo library to attach listing photos.",
        variant: "warning",
      });
      return;
    }

    pickingRef.current = true;
    setIsPickingImages(true);

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: true,
        selectionLimit: remaining,
        quality: 0.85,
      });

      if (result.canceled || result.assets.length === 0) return;

      const selectedImages: ListingImage[] = [];

      for (const [index, asset] of result.assets.entries()) {
        const context = ImageManipulator.manipulate(asset.uri);

        if (asset.width > MAX_DIMENSION || asset.height > MAX_DIMENSION) {
          if (asset.width >= asset.height) {
            context.resize({ width: MAX_DIMENSION });
          } else {
            context.resize({ height: MAX_DIMENSION });
          }
        }

        const rendered = await context.renderAsync();
        const compressed = await rendered.saveAsync({
          compress: 0.7,
          format: SaveFormat.JPEG,
        });

        selectedImages.push({
          uri: compressed.uri,
          fileName: `photo_${Date.now()}_${index + 1}.jpg`,
          mimeType: "image/jpeg",
        });
      }

      setImages((previous) =>
        [...previous, ...selectedImages].slice(0, MAX_PHOTOS),
      );
    } catch (error) {
      notify({
        title: "Photo processing failed",
        message:
          error instanceof Error
            ? error.message
            : "Could not compress the selected photo.",
        variant: "error",
      });
    } finally {
      pickingRef.current = false;
      setIsPickingImages(false);
    }
  }, [images.length, notify, setImages]);

  const removeImage = useCallback(
    (uri: string) => {
      setImages((previous) => previous.filter((image) => image.uri !== uri));
    },
    [setImages],
  );

  return {
    pickImages,
    removeImage,
    isPickingImages,
  };
}
