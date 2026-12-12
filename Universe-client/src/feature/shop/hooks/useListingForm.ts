
import { useState } from "react";

import type { ProductType } from "../types/product";
import type { ListingImage } from "../types/shop";

export default function useListingForm() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Food");
  const [type, setType] = useState<ProductType>("sale");
  const [price, setPrice] = useState("");
  const [condition, setCondition] = useState("Good");
  const [location, setLocation] = useState("");
  const [phone, setPhone] = useState("");
  const [images, setImages] = useState<ListingImage[]>([]);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setCategory("Food");
    setType("sale");
    setPrice("");
    setCondition("Good");
    setLocation("");
    setPhone("");
    setImages([]);
  };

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
  };
}
