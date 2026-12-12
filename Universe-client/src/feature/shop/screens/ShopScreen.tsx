
import { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import HeaderBar from "@/components/ui/HeaderBar/HeaderBar";

import CategoryList from "../components/common/CategoryList";
import EmptyState from "../components/common/EmptyState";
import FilterList from "../components/common/FilterList";
import ProductGrid from "../components/common/ProductGrid";
import SearchBar from "../components/common/SearchBar";
import ShopHeader from "../components/common/ShopHeader";

import MyOfferCard from "../components/cards/MyOfferCard";

import CreateListingModal from "../components/modals/CreateListingModal";
import OfferModal from "../components/modals/OfferModal";
import ProductDetailsModal from "../components/modals/ProductDetailsModal";
import SwapMatchesModal from "../components/modals/SwapMatchesModal";

import useImagePicker from "../hooks/useImagePicker";
import useListingForm from "../hooks/useListingForm";
import useProductFilters from "../hooks/useProductFilters";
import useProducts from "../hooks/useProducts";
import useSwapOffers from "../hooks/useSwapOffers";

import { CATEGORIES } from "../data/categories";

import type { Product } from "../types/product";
import type { ShopTab } from "../types/shop";

import {
  getPriceLabel,
  getTypeLabel,
} from "../utils/formatters";
import { validateListing } from "../utils/validation";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1542838132-92c53300491e?w=600";

export default function ShopScreen() {
  const { width } = useWindowDimensions();

  // Products
  const {
    products,
    addProduct,
    myProducts,
    swapProducts,
  } = useProducts();

  // Search and filters
  const {
    search,
    setSearch,
    selectedCategory,
    setSelectedCategory,
    selectedFilter,
    setSelectedFilter,
    filteredProducts,
  } = useProductFilters(products);

  // Listing form
  const form = useListingForm();

  // Image picker
  const { pickImages, removeImage } = useImagePicker(
    form.images,
    form.setImages
  );

  // Exchange offers
  const {
    offerVisible,
    offerTarget,
    selectedOfferId,
    openOffer,
    closeOffer,
    selectOffer,
    getSelectedOffer,
  } = useSwapOffers();

  // Screen state
  const [activeTab, setActiveTab] =
    useState<ShopTab>("marketplace");

  const [createListingVisible, setCreateListingVisible] =
    useState(false);

  const [productDetailsVisible, setProductDetailsVisible] =
    useState(false);

  const [swapMatchesVisible, setSwapMatchesVisible] =
    useState(false);

  const [selectedProduct, setSelectedProduct] =
    useState<Product | null>(null);

  const [newSwapProduct, setNewSwapProduct] =
    useState<Product | null>(null);

  // Open create listing modal
  const openCreateModal = () => {
    setCreateListingVisible(true);
  };

  const closeCreateModal = () => {
    setCreateListingVisible(false);
  };

  // Open product details
  const openProductDetails = (product: Product) => {
    setSelectedProduct(product);
    setProductDetailsVisible(true);
  };

  const closeProductDetails = () => {
    setProductDetailsVisible(false);
    setSelectedProduct(null);
  };

  // Start exchange offer
  const startOffer = (product: Product) => {
    closeProductDetails();

    if (myProducts.length === 0) {
      Alert.alert(
        "Your listing is needed",
        "To propose an exchange, first publish your own listing with the type Swap.",
        [
          {
            text: "Not now",
            style: "cancel",
          },
          {
            text: "Create listing",
            onPress: openCreateModal,
          },
        ]
      );

      return;
    }

    openOffer(product);
  };

  // Send exchange offer
  const sendOffer = () => {
    if (!offerTarget || selectedOfferId === null) {
      Alert.alert(
        "Choose your item",
        "Select the listing you want to offer in exchange."
      );

      return;
    }

    const offeredProduct = getSelectedOffer(myProducts);

    if (!offeredProduct) {
      Alert.alert(
        "Listing not found",
        "The selected listing is no longer available."
      );

      return;
    }

    const target = offerTarget;

    closeOffer();

    Alert.alert(
      "Exchange proposal sent",
      `You offered "${offeredProduct.title}" to ${target.seller} in exchange for "${target.title}".`
    );
  };

  // Publish listing
  const publishListing = () => {
    const validation = validateListing({
      title: form.title,
      description: form.description,
      category: form.category,
      type: form.type,
      price: form.price,
      condition: form.condition,
      location: form.location,
      phone: form.phone,
      images: form.images,
    });

    if (!validation.isValid) {
      Alert.alert(
        validation.errorTitle ?? "Invalid listing",
        validation.errorMessage ?? "Please check the form."
      );

      return;
    }

    const newProduct: Product = {
      id: Date.now(),
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      price:
        form.type === "sale"
          ? Number(form.price)
          : 0,
      type: form.type,
      condition: form.condition,
      location: form.location.trim(),
      images:
        form.images.length > 0
          ? form.images
          : [FALLBACK_IMAGE],
      seller: "You",
      phone: form.phone.trim(),
    };

    addProduct(newProduct);

    // Reset search and filters
    setSearch("");
    setSelectedCategory("All");
    setSelectedFilter("all");

    // Reset form and close modal
    closeCreateModal();
    form.resetForm();

    Alert.alert(
      "Published",
      "Your listing is now visible to students."
    );
  };

  // Close exchange matches
  const closeSwapMatches = () => {
    setSwapMatchesVisible(false);
    setNewSwapProduct(null);

    Alert.alert(
      "Published",
      "Your swap listing is now visible to students."
    );
  };

  // Open offer from exchange matches
  const openOfferFromSwapModal = (product: Product) => {
    setSwapMatchesVisible(false);
    startOffer(product);
  };

  // Product action
  const handleProductAction = (product: Product) => {
    if (product.type === "swap") {
      startOffer(product);
      return;
    }

    closeProductDetails();

    Alert.alert(
      "Contact seller",
      `Contact ${product.seller}:\n${product.phone}`
    );
  };

  return (
    <View style={styles.screen}>
      <HeaderBar
        title="Flea Market"
        coins={233}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Tabs */}
        <View style={styles.tabs}>
          <Text
            style={[
              styles.tab,
              activeTab === "marketplace" && styles.activeTab,
            ]}
            onPress={() => setActiveTab("marketplace")}
          >
            Marketplace
          </Text>

          <Text
            style={[
              styles.tab,
              activeTab === "myOffers" && styles.activeTab,
            ]}
            onPress={() => setActiveTab("myOffers")}
          >
            My offers ({myProducts.length})
          </Text>
        </View>

        {activeTab === "marketplace" ? (
          <>
            <ShopHeader onAddListing={openCreateModal} />

            <SearchBar
              value={search}
              onChangeText={setSearch}
            />

            <CategoryList
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />

            <FilterList
              selectedFilter={selectedFilter}
              onSelectFilter={setSelectedFilter}
            />

            <Text style={styles.sectionTitle}>
              Latest listings
            </Text>

            {filteredProducts.length > 0 ? (
              <ProductGrid
                products={filteredProducts}
                onProductPress={openProductDetails}
                getPriceLabel={getPriceLabel}
              />
            ) : (
              <EmptyState />
            )}
          </>
        ) : (
          <>
            <Text style={styles.myOffersTitle}>
              My listings
            </Text>

            <Text style={styles.myOffersSubtitle}>
              Manage the products you have published.
            </Text>

            {myProducts.length > 0 ? (
              myProducts.map((product) => (
                <MyOfferCard
                  key={product.id}
                  product={product}
                  selected={false}
                  onPress={() => openProductDetails(product)}
                />
              ))
            ) : (
              <EmptyState
                title="No listings yet"
                message="Publish your first product to see it here."
              />
            )}

            <ShopHeader onAddListing={openCreateModal} />
          </>
        )}
      </ScrollView>

      {/* Create listing */}
      <CreateListingModal
        visible={createListingVisible}
        onClose={closeCreateModal}
        onPublish={publishListing}
        categories={CATEGORIES}
        images={form.images}
        onPickImages={pickImages}
        onRemoveImage={removeImage}
        title={form.title}
        onChangeTitle={form.setTitle}
        description={form.description}
        onChangeDescription={form.setDescription}
        category={form.category}
        onChangeCategory={form.setCategory}
        type={form.type}
        onChangeType={form.setType}
        getTypeLabel={getTypeLabel}
        price={form.price}
        onChangePrice={form.setPrice}
        condition={form.condition}
        onChangeCondition={form.setCondition}
        location={form.location}
        onChangeLocation={form.setLocation}
        phone={form.phone}
        onChangePhone={form.setPhone}
      />

      {/* Product details */}
      <ProductDetailsModal
        visible={productDetailsVisible}
        product={selectedProduct}
        imageWidth={width - 66}
        onClose={closeProductDetails}
        onAction={handleProductAction}
        getPriceLabel={getPriceLabel}
        getTypeLabel={getTypeLabel}
      />

      {/* Exchange matches */}
      <SwapMatchesModal
        visible={swapMatchesVisible}
        product={newSwapProduct}
        matches={swapProducts}
        onClose={closeSwapMatches}
        onProposeExchange={openOfferFromSwapModal}
      />

      {/* Exchange offer */}
      <OfferModal
        visible={offerVisible}
        targetProduct={offerTarget}
        myProducts={myProducts}
        selectedOfferId={selectedOfferId}
        onSelectOffer={selectOffer}
        onClose={closeOffer}
        onSendOffer={sendOffer}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F6F5F0",
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 35,
  },
  tabs: {
    flexDirection: "row",
    gap: 22,
    marginBottom: 22,
    borderBottomWidth: 1,
    borderBottomColor: "#E4E0D9",
  },
  tab: {
    color: "#77716B",
    fontSize: 13,
    fontWeight: "600",
    paddingBottom: 12,
  },
  activeTab: {
    color: "#003C7D",
    borderBottomWidth: 2,
    borderBottomColor: "#003C7D",
  },
  sectionTitle: {
    color: "#17161A",
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 14,
  },
  myOffersTitle: {
    color: "#17161A",
    fontSize: 23,
    fontWeight: "800",
    marginBottom: 5,
  },
  myOffersSubtitle: {
    color: "#77716B",
    fontSize: 12,
    marginBottom: 20,
  },
});
