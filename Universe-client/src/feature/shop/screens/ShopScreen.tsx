
import axios from "axios";
import { useRef, useState } from "react";
import {
  Alert,
  Animated,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import HeaderBar from "@/components/ui/HeaderBar/HeaderBar";
import { useUserCoins } from "@/shared/hooks/useUserCoins";

import CategoryList from "../components/common/CategoryList";
import EmptyState from "../components/common/EmptyState";
import FilterList from "../components/common/FilterList";
import ProductGrid from "../components/common/ProductGrid";
import SearchBar from "../components/common/SearchBar";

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

import { uploadProductImages } from "../../../services/shop.service";

function getApiErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) {
    return error instanceof Error
      ? error.message
      : "An unexpected error occurred.";
  }

  if (!error.response) {
    return `Could not reach the server (${error.message}). Check that the API is running and the phone is on the same network.`;
  }

  const { status, data } = error.response;

  if (data && typeof data === "object") {
    const responseData = data as Record<string, unknown>;
    const errors = responseData.errors;

    if (errors && typeof errors === "object") {
      const messages = Object.values(errors)
        .flatMap((value) => (Array.isArray(value) ? value : [value]))
        .filter((value): value is string => typeof value === "string");

      if (messages.length > 0) {
        return `Request failed (${status}): ${messages.join(" ")}`;
      }
    }

    if (typeof responseData.message === "string") {
      return `Request failed (${status}): ${responseData.message}`;
    }

    if (typeof responseData.title === "string") {
      return `Request failed (${status}): ${responseData.title}`;
    }
  }

  return `The server rejected the request (HTTP ${status}).`;
}

export default function ShopScreen() {
  const { width } = useWindowDimensions();
  const { coins } = useUserCoins();

  const {
    products,
    addProduct,
    setProducts,
    removeProduct,
    myProducts,
    swapProducts,
    isLoading,
    isCreating,
    error,
  } = useProducts();

  const {
    search,
    setSearch,
    selectedCategory,
    setSelectedCategory,
    selectedFilter,
    setSelectedFilter,
    filteredProducts,
  } = useProductFilters(products);

  const form = useListingForm();

  const { pickImages, removeImage } = useImagePicker(
    form.images,
    form.setImages
  );

  const {
    offerVisible,
    offerTarget,
    selectedOfferId,
    openOffer,
    closeOffer,
    selectOffer,
    getSelectedOffer,
  } = useSwapOffers();

  const [activeTab, setActiveTab] =
    useState<ShopTab>("marketplace");

  const activeTabRef = useRef<ShopTab>("marketplace");

  // Widths of tab labels.
  const [marketplaceTextWidth, setMarketplaceTextWidth] = useState(0);
  const [myOffersTextWidth, setMyOffersTextWidth] = useState(0);

  const [pageWidth, setPageWidth] = useState(width - 40);

  const pageWidthRef = useRef(width - 40);
  const gestureStartX = useRef(0);

  // Position of the complete two-page container.
  const pagePosition = useRef(
    new Animated.Value(0)
  ).current;

  // Move to the selected page.
  const switchTab = (tab: ShopTab) => {
    activeTabRef.current = tab;
    setActiveTab(tab);

    Animated.spring(pagePosition, {
      toValue: tab === "myOffers" ? -pageWidthRef.current : 0,
      tension: 75,
      friction: 14,
      useNativeDriver: true,
    }).start();
  };

  // Move the underline together with the page animation.
  const indicatorPosition = pagePosition.interpolate({
    inputRange: [
      -Math.max(pageWidth, 1),
      0,
    ],
    outputRange: [
      marketplaceTextWidth + 24,
      0,
    ],
    extrapolate: "clamp",
  });

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) =>
        Math.abs(gestureState.dx) > 10 &&
        Math.abs(gestureState.dx) >
          Math.abs(gestureState.dy) * 1.3,

      onPanResponderGrant: () => {
        pagePosition.stopAnimation((value) => {
          gestureStartX.current = value;
        });
      },

      onPanResponderMove: (_, gestureState) => {
        const nextPosition =
          gestureStartX.current + gestureState.dx;

        const clampedPosition = Math.max(
          -pageWidthRef.current,
          Math.min(0, nextPosition)
        );

        pagePosition.setValue(clampedPosition);
      },

      onPanResponderRelease: (_, gestureState) => {
        const currentWidth = pageWidthRef.current;

        let nextTab: ShopTab;

        if (gestureState.dx < -50) {
          nextTab = "myOffers";
        } else if (gestureState.dx > 50) {
          nextTab = "marketplace";
        } else {
          nextTab =
            Math.abs(gestureStartX.current + gestureState.dx) >
            currentWidth / 2
              ? "myOffers"
              : "marketplace";
        }

        switchTab(nextTab);
      },

      onPanResponderTerminate: () => {
        switchTab(activeTabRef.current);
      },
    })
  ).current;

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

  const [deletingProductId, setDeletingProductId] =
    useState<string | null>(null);

  const openCreateModal = () => {
    setCreateListingVisible(true);
  };

  const closeCreateModal = () => {
    setCreateListingVisible(false);
  };

  const openProductDetails = (product: Product) => {
    setSelectedProduct(product);
    setProductDetailsVisible(true);
  };

  const closeProductDetails = () => {
    setProductDetailsVisible(false);
    setSelectedProduct(null);
  };

  const deleteListing = async (product: Product) => {
    try {
      setDeletingProductId(product.id);
      await removeProduct(product.id);
      Alert.alert("Listing deleted", "Your listing has been removed.");
    } catch (error) {
      Alert.alert("Deletion failed", getApiErrorMessage(error));
    } finally {
      setDeletingProductId(null);
    }
  };

  const confirmDeleteListing = (product: Product) => {
    Alert.alert(
      "Delete listing?",
      `Are you sure you want to delete "${product.title}"? This cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            void deleteListing(product);
          },
        },
      ]
    );
  };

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

  const publishListing = async () => {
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

    try {
      const createdProduct = await addProduct({
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        price: form.type === "sale" ? Number(form.price) : 0,
        type: form.type,
        condition: form.condition,
        location: form.location.trim(),
        phone: form.phone.trim(),
      });

      let imagesUploaded = true;
      let imageUploadError: unknown = null;

      try {
        const uploadedImages = await uploadProductImages(
          createdProduct.id,
          form.images
        );

        setProducts((currentProducts) =>
          currentProducts.map((product) =>
            product.id === createdProduct.id
              ? { ...product, images: uploadedImages }
              : product
          )
        );
      } catch (error) {
        imagesUploaded = false;
        imageUploadError = error;
      }

      setSearch("");
      setSelectedCategory("All");
      setSelectedFilter("all");

      closeCreateModal();
      form.resetForm();

      if (imagesUploaded) {
        Alert.alert(
          "Published",
          "Your listing and photos are now visible to students."
        );
      } else {
        Alert.alert(
          "Listing published",
          `Your listing was created, but photo upload failed.${imageUploadError ? `\n\n${getApiErrorMessage(imageUploadError)}` : ""}`
        );
      }
    } catch (error) {
      Alert.alert("Publication failed", getApiErrorMessage(error));
    }
  };

  const closeSwapMatches = () => {
    setSwapMatchesVisible(false);
    setNewSwapProduct(null);

    Alert.alert(
      "Published",
      "Your swap listing is now visible to students."
    );
  };

  const openOfferFromSwapModal = (product: Product) => {
    setSwapMatchesVisible(false);
    startOffer(product);
  };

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

  const renderMarketplace = () => (
    <ScrollView
      style={{ width: pageWidth, flexShrink: 0 }}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled
    >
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

      {isLoading ? (
        <Text style={styles.statusText}>
          Loading products...
        </Text>
      ) : error ? (
        <Text style={styles.errorText}>
          {error}
        </Text>
      ) : filteredProducts.length > 0 ? (
        <ProductGrid
          products={filteredProducts}
          onProductPress={openProductDetails}
          getPriceLabel={getPriceLabel}
        />
      ) : (
        <EmptyState />
      )}
    </ScrollView>
  );

  const renderMyOffers = () => (
    <ScrollView
      style={{ width: pageWidth, flexShrink: 0 }}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled
    >
      <Text style={styles.myOffersTitle}>
        My listings
      </Text>

      <Text style={styles.myOffersSubtitle}>
        Manage the products you have published.
      </Text>

      {isLoading ? (
        <Text style={styles.statusText}>
          Loading products...
        </Text>
      ) : error ? (
        <Text style={styles.errorText}>
          {error}
        </Text>
      ) : myProducts.length > 0 ? (
        myProducts.map((product) => (
          <MyOfferCard
            key={product.id}
            product={product}
            selected={false}
            onPress={() => openProductDetails(product)}
            onDelete={() => confirmDeleteListing(product)}
            isDeleting={deletingProductId === product.id}
          />
        ))
      ) : (
        <EmptyState
          title="No listings yet"
          message="Publish your first product to see it here."
        />
      )}
    </ScrollView>
  );

  return (
    <View style={styles.screen}>
      <HeaderBar title="Flea Market" coins={coins} />

      <View style={styles.content}>
        {/* Tabs */}
        <View style={styles.tabs}>
          <View style={styles.tabButtons}>
            <Pressable
              style={styles.tabButton}
              onPress={() => switchTab("marketplace")}
              accessibilityRole="tab"
              accessibilityState={{
                selected: activeTab === "marketplace",
              }}
            >
              <Text
                onLayout={(event) =>
                  setMarketplaceTextWidth(event.nativeEvent.layout.width)
                }
                style={[
                  styles.tab,
                  activeTab === "marketplace" && styles.activeTab,
                ]}
              >
                Marketplace
              </Text>
            </Pressable>

            <Pressable
              style={styles.tabButton}
              onPress={() => switchTab("myOffers")}
              accessibilityRole="tab"
              accessibilityState={{
                selected: activeTab === "myOffers",
              }}
            >
              <Text
                onLayout={(event) =>
                  setMyOffersTextWidth(event.nativeEvent.layout.width)
                }
                style={[
                  styles.tab,
                  activeTab === "myOffers" && styles.activeTab,
                ]}
              >
                My offers ({myProducts.length})
              </Text>
            </Pressable>

            {marketplaceTextWidth > 0 && myOffersTextWidth > 0 && (
              <Animated.View
                style={[
                  styles.tabIndicator,
                  {
                    width:
                      activeTab === "marketplace"
                        ? marketplaceTextWidth
                        : myOffersTextWidth,
                    transform: [
                      { translateX: indicatorPosition },
                    ],
                  },
                ]}
              />
            )}
          </View>

          <Pressable
            style={styles.addListingButton}
            onPress={openCreateModal}
          >
            <Text style={styles.addListingButtonText}>
              + Add listing
            </Text>
          </Pressable>
        </View>

        {/* Animated pages viewport */}
        <View
          style={styles.pagesViewport}
          onLayout={(event) => {
            const measuredWidth = event.nativeEvent.layout.width;

            if (measuredWidth > 0) {
              pageWidthRef.current = measuredWidth;
              setPageWidth(measuredWidth);

              pagePosition.setValue(
                activeTabRef.current === "myOffers"
                  ? -measuredWidth
                  : 0
              );
            }
          }}
          {...panResponder.panHandlers}
        >
          <Animated.View
            style={[
              styles.pagesTrack,
              {
                width: pageWidth * 2,
                transform: [
                  { translateX: pagePosition },
                ],
              },
            ]}
          >
            {renderMarketplace()}
            {renderMyOffers()}
          </Animated.View>
        </View>
      </View>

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
        isPublishing={isCreating}
      />

      <ProductDetailsModal
        visible={productDetailsVisible}
        product={selectedProduct}
        imageWidth={width - 66}
        onClose={closeProductDetails}
        onAction={handleProductAction}
        getPriceLabel={getPriceLabel}
        getTypeLabel={getTypeLabel}
      />

      <SwapMatchesModal
        visible={swapMatchesVisible}
        product={newSwapProduct}
        matches={swapProducts}
        onClose={closeSwapMatches}
        onProposeExchange={openOfferFromSwapModal}
      />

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
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  tabs: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 22,
    borderBottomWidth: 1,
    borderBottomColor: "#E4E0D9",
  },
  tabButtons: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
    position: "relative",
  },
  tabButton: {
    alignItems: "flex-start",
    justifyContent: "flex-start",
    paddingHorizontal: 6,
    marginRight: 12,
  },
  tab: {
    color: "#77716B",
    fontSize: 13,
    fontWeight: "600",
    paddingBottom: 12,
    paddingTop: 2,
  },
  activeTab: {
    color: "#003C7D",
  },
  tabIndicator: {
    position: "absolute",
    bottom: 0,
    left: 6,
    height: 3,
    backgroundColor: "#003C7D",
    borderRadius: 2,
  },
  addListingButton: {
    backgroundColor: "#003C7D",
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 10,
    marginBottom: 8,
    marginLeft: 12,
  },
  addListingButtonText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
  },
  pagesViewport: {
    flex: 1,
    overflow: "hidden",
    width: "100%",
  },
  pagesTrack: {
    flexDirection: "row",
    alignItems: "stretch",
    height: "100%",
    flexShrink: 0,
  },
  scrollContent: {
    paddingBottom: 35,
  },
  sectionTitle: {
    color: "#17161A",
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 14,
  },
  statusText: {
    color: "#77716B",
    fontSize: 14,
    marginVertical: 16,
  },
  errorText: {
    color: "#C62828",
    fontSize: 14,
    marginVertical: 16,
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
