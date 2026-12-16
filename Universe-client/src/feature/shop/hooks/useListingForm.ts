import { useCallback, useState } from "react";
import type { ListingFormData, ListingImage, ProductType } from "../types";

const DEFAULT_CATEGORY = "Food";
const DEFAULT_CONDITION = "Good";

export default function useListingForm() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(DEFAULT_CATEGORY);
  const [type, setType] = useState<ProductType>("sale");
  const [price, setPrice] = useState("");
  const [condition, setCondition] = useState(DEFAULT_CONDITION);
  const [location, setLocation] = useState("");
  const [phone, setPhone] = useState("");
  const [images, setImages] = useState<ListingImage[]>([]);

  const resetForm = useCallback(() => {
    setTitle("");
    setDescription("");
    setCategory(DEFAULT_CATEGORY);
    setType("sale");
    setPrice("");
    setCondition(DEFAULT_CONDITION);
    setLocation("");
    setPhone("");
    setImages([]);
  }, []);

  const getFormData = useCallback(
    (): ListingFormData => ({
      title,
      description,
      category,
      type,
      price,
      condition,
      location,
      phone,
      images,
    }),
    [
      title,
      description,
      category,
      type,
      price,
      condition,
      location,
      phone,
      images,
    ],
  );

  return {
    title,
    setTitle,
    description,
    setDescription,
    category,
    setCategory,
    type,
    setType,
    price,
    setPrice,
    condition,
    setCondition,
    location,
    setLocation,
    phone,
    setPhone,
    images,
    setImages,
    resetForm,
    getFormData,
  };
}
