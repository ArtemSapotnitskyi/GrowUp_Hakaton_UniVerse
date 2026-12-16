
import { useFocusEffect } from "expo-router";
import { Plus, RefreshCw } from "lucide-react-native";
import { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Linking,
  PanResponder,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import HeaderBar from "@/components/ui/HeaderBar/HeaderBar";
import { useNotification } from "@/components/ui/NotificationBanner/NotificationContext";
import { authService } from "@/services/auth.service";
import { getShopErrorMessage, shopService } from "@/services/shop.service";
import { useUserCoins } from "@/shared/hooks/useUserCoins";

import CreateListingModal from "../components/CreateListingModal";
import MyOfferCard from "../components/MyOfferCard";
import OfferModal from "../components/OfferModal";
import { ProductGrid } from "../components/ProductCard";
import ProductDetailsModal from "../components/ProductDetailsModal";
import ShopFiltersBar from "../components/ShopFiltersBar";
import { ShopEmptyState } from "../components/ShopShared";
import useImagePicker from "../hooks/useImagePicker";
import useListingForm from "../hooks/useListingForm";
import useProductFilters from "../hooks/useProductFilters";
import useProducts from "../hooks/useProducts";
import useSwapOffers from "../hooks/useSwapOffers";
import type { Product, ShopModalBanner, ShopTab } from "../types";
import { validateListing } from "../utils/shopHelpers";

interface TabLayout {
  x: number;
  width: number;
}

export default function ShopScreen() {
  const { width } = useWindowDimensions();
  const { coins, setCoins } = useUserCoins();
  const { showNotification } = useNotification();

  const {
    products,
    myProducts,
    currentUserId,
    isLoading,
    isRefreshing,
    isCreating,
    error,
    refreshProducts,
    addProduct,
    updateProduct,
    deleteProductImage,
    removeProduct,
  } = useProducts();

  const {
    search,
    setSearch,
    selectedCategory,
    setSelectedCategory,
    selectedFilter,
    setSelectedFilter,
    filteredProducts,
    resetFilters,
  } = useProductFilters(products);

  const form = useListingForm();

  const [createBanner, setCreateBanner] = useState<ShopModalBanner | null>(
    null,
  );

  const [isSavingListing, setIsSavingListing] = useState(false);


  const [removedImageIds, setRemovedImageIds] = useState<string[]>([]);

  const showCreateBanner = useCallback(
    (payload: Omit<ShopModalBanner, "id">) => {
      setCreateBanner({ id: Date.now(), ...payload });
    },
    [],
  );

  const { pickImages, removeImage, isPickingImages } = useImagePicker(
    form.images,
    form.setImages,
    showCreateBanner,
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

  const [activeTab, setActiveTab] = useState<ShopTab>("marketplace");
  const activeTabRef = useRef<ShopTab>("marketplace");

  const [tabLayouts, setTabLayouts] = useState<Record<ShopTab, TabLayout>>({
    marketplace: { x: 0, width: 0 },
    myOffers: { x: 0, width: 0 },
  });

  const [pageWidth, setPageWidth] = useState(Math.max(width - 40, 1));
  const pageWidthRef = useRef(Math.max(width - 40, 1));
  const gestureStartX = useRef(0);
  const pagePosition = useRef(new Animated.Value(0)).current;

  const [createListingVisible, setCreateListingVisible] = useState(false);
  const [productDetailsVisible, setProductDetailsVisible] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProductId, setDeletingProductId] = useState<string | null>(
    null,
  );

  const syncCoins = useCallback(async () => {
    try {
      const profile = await authService.getMe();
      setCoins(profile.coinsBalance);
    } catch {

    }
  }, [setCoins]);

  useFocusEffect(
    useCallback(() => {
      void syncCoins();
    }, [syncCoins]),
  );

  const handleRefresh = useCallback(async () => {
    await Promise.all([refreshProducts(), syncCoins()]);
  }, [refreshProducts, syncCoins]);

  const switchTab = useCallback(
    (tab: ShopTab) => {
      activeTabRef.current = tab;
      setActiveTab(tab);

      Animated.spring(pagePosition, {
        toValue: tab === "myOffers" ? -pageWidthRef.current : 0,
        damping: 22,
        stiffness: 200,
        mass: 0.9,
        useNativeDriver: true,
      }).start();
    },
    [pagePosition],
  );

  const hasTabLayouts =
    tabLayouts.marketplace.width > 0 && tabLayouts.myOffers.width > 0;

  const indicatorTranslateX = pagePosition.interpolate({
    inputRange: [-Math.max(pageWidth, 1), 0],
    outputRange: [tabLayouts.myOffers.x, tabLayouts.marketplace.x],
    extrapolate: "clamp",
  });

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) =>
        Math.abs(gesture.dx) > 10 &&
        Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.3,

      onPanResponderGrant: () => {
        pagePosition.stopAnimation((value) => {
          gestureStartX.current = value;
        });
      },

      onPanResponderMove: (_, gesture) => {
        const next = gestureStartX.current + gesture.dx;
        const clamped = Math.max(-pageWidthRef.current, Math.min(0, next));
        pagePosition.setValue(clamped);
      },

      onPanResponderRelease: (_, gesture) => {
        const currentWidth = pageWidthRef.current;
        let nextTab: ShopTab;

        if (gesture.dx < -50) {
          nextTab = "myOffers";
        } else if (gesture.dx > 50) {
          nextTab = "marketplace";
        } else {
          nextTab =
            Math.abs(gestureStartX.current + gesture.dx) > currentWidth / 2
              ? "myOffers"
              : "marketplace";
        }

        switchTab(nextTab);
      },

      onPanResponderTerminate: () => {
        switchTab(activeTabRef.current);
      },
    }),
  ).current;


  const openCreateModal = useCallback(() => {
    form.resetForm();
    setEditingProduct(null);
    setRemovedImageIds([]);
    setCreateBanner(null);
    setCreateListingVisible(true);
  }, [form.resetForm]);


  const closeCreateModal = useCallback(() => {
    setCreateBanner(null);
    setCreateListingVisible(false);
    setEditingProduct(null);
    setRemovedImageIds([]);
    form.resetForm();
  }, [form.resetForm]);


  const openEditModal = useCallback(
    (product: Product) => {
      form.loadProduct(product);
      setEditingProduct(product);
      setRemovedImageIds([]);
      setCreateBanner(null);
      setCreateListingVisible(true);
    },
    [form.loadProduct],
  );

  const openProductDetails = useCallback((product: Product) => {
    setSelectedProduct(product);
    setProductDetailsVisible(true);
  }, []);

  const closeProductDetails = useCallback(() => {
    setProductDetailsVisible(false);
    setSelectedProduct(null);
  }, []);


  const deleteListing = useCallback(
    async (product: Product) => {
      try {
        setDeletingProductId(product.id);
        await removeProduct(product.id);

        showNotification({
          title: "Listing deleted",
          message: `"${product.title}" has been removed.`,
          variant: "info",
        });
      } catch (err) {
        showNotification({
          title: "Deletion failed",
          message: getShopErrorMessage(err),
          variant: "error",
        });
      } finally {
        setDeletingProductId(null);
      }
    },
    [removeProduct, showNotification],
  );

  const confirmDeleteListing = useCallback(
    (product: Product) => {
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
        ],
      );
    },
    [deleteListing],
  );

  const startOffer = useCallback(
    (product: Product) => {
      closeProductDetails();

      if (myProducts.length === 0) {
        showNotification({
          title: "Your listing is needed",
          message:
            "Publish your own Swap listing first to propose an exchange.",
          variant: "warning",
        });

        openCreateModal();
        return;
      }

      openOffer(product);
    },
    [
      closeProductDetails,
      myProducts.length,
      openCreateModal,
      openOffer,
      showNotification,
    ],
  );

  const sendOffer = useCallback(() => {
    if (!offerTarget || selectedOfferId === null) return;

    const offeredProduct = getSelectedOffer(myProducts);

    if (!offeredProduct) {
      closeOffer();

      showNotification({
        title: "Listing not found",
        message: "The selected listing is no longer available.",
        variant: "error",
      });

      return;
    }

    const target = offerTarget;
    closeOffer();

    showNotification({
      title: "Exchange proposal sent",
      message: `Offered "${offeredProduct.title}" to ${target.seller} for "${target.title}".`,
      variant: "success",
    });
  }, [
    closeOffer,
    getSelectedOffer,
    myProducts,
    offerTarget,
    selectedOfferId,
    showNotification,
  ]);


  const publishListing = useCallback(async () => {
    const validation = validateListing(form.getFormData());

    if (!validation.isValid) {
      showCreateBanner({
        title: validation.errorTitle ?? "Invalid listing",
        message: validation.errorMessage ?? "Please check the form.",
        variant: "error",
      });
      return;
    }

    setCreateBanner(null);
    setIsSavingListing(true);

    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        price: form.type === "sale" ? Number(form.price.trim()) : 0,
        type: form.type,
        condition: form.condition,
        location: form.location.trim(),
        phone: form.phone.trim(),
      };

      const isEditing = editingProduct !== null;

      let savedProduct: Product;

      if (editingProduct) {

        savedProduct = await updateProduct(editingProduct.id, payload);

        for (const imageId of removedImageIds) {
          await deleteProductImage(editingProduct.id, imageId);   
        }

      } else {
        savedProduct = await addProduct(payload);
      }

      let imageUploadError: unknown = null;

      if (form.images.length > 0) {
        try {
          await shopService.uploadProductImages(savedProduct.id, form.images);
        } catch (err) {
          imageUploadError = err;
        }
      }

      await refreshProducts();

      resetFilters();
      closeCreateModal();

      if (imageUploadError) {
        showNotification({
          title: isEditing
            ? "Listing updated without new photos"
            : "Published without photos",
          message: isEditing
            ? `Listing updated, but photo upload failed: ${getShopErrorMessage(imageUploadError)}`
            : `Listing created, but photo upload failed: ${getShopErrorMessage(imageUploadError)}`,
          variant: "warning",
        });
      } else {
        showNotification({
          title: isEditing ? "Listing updated" : "Listing published",
          message: isEditing
            ? "Your listing changes have been saved."
            : "Your listing is now visible to students.",
          variant: "success",
        });
      }
    } catch (err) {
      showCreateBanner({
        title: editingProduct ? "Update failed" : "Publication failed",
        message: getShopErrorMessage(err),
        variant: "error",
      });
    } finally {
      setIsSavingListing(false);
    }
  }, [
    addProduct,
    closeCreateModal,
    deleteProductImage,
    editingProduct,
    form,
    refreshProducts,
    removedImageIds,
    resetFilters,
    showCreateBanner,
    showNotification,
    updateProduct,
  ]);

  const handleProductAction = useCallback(
    (product: Product) => {
      if (product.type === "swap") {
        startOffer(product);
        return;
      }

      closeProductDetails();

      const dialNumber = product.phone.replace(/[^\d+]/g, "");

      Alert.alert("Contact seller", `${product.seller}\n${product.phone}`, [
        { text: "Close", style: "cancel" },
        ...(dialNumber
          ? [
              {
                text: "Call",
                onPress: () => {
                  void Linking.openURL(`tel:${dialNumber}`);
                },
              },
            ]
          : []),
      ]);
    },
    [closeProductDetails, startOffer],
  );

  const renderErrorCard = () => (
    <View style={styles.errorCard} accessibilityRole="alert">
      <Text style={styles.errorTitle}>Could not load listings</Text>
      <Text style={styles.errorMessage}>{error}</Text>

      <Pressable
        onPress={handleRefresh}
        accessibilityRole="button"
        style={({ pressed }) => [styles.retryBtn, pressed && styles.pressed]}
      >
        <RefreshCw size={15} color="#003C7D" strokeWidth={2.2} />
        <Text style={styles.retryBtnText}>Try again</Text>
      </Pressable>
    </View>
  );

  const renderMarketplace = () => (
    <ScrollView
      style={{ width: pageWidth, flexShrink: 0 }}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={handleRefresh}
          tintColor="#003C7D"
        />
      }
    >
      <ShopFiltersBar
        search={search}
        onChangeSearch={setSearch}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        selectedFilter={selectedFilter}
        onSelectFilter={setSelectedFilter}
      />

      <Text style={styles.sectionTitle}>Latest listings</Text>

      {isLoading ? (
        <ActivityIndicator color="#003C7D" style={styles.loader} />
      ) : error ? (
        renderErrorCard()
      ) : filteredProducts.length > 0 ? (
        <ProductGrid
          products={filteredProducts}
          onProductPress={openProductDetails}
        />
      ) : (
        <ShopEmptyState variant="search" />
      )}
    </ScrollView>
  );

  const renderMyOffers = () => (
    <ScrollView
      style={{ width: pageWidth, flexShrink: 0 }}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={handleRefresh}
          tintColor="#003C7D"
        />
      }
    >
      <Text style={styles.myOffersTitle}>My listings</Text>

      <Text style={styles.myOffersSubtitle}>
        Manage the products you have published.
      </Text>

      {isLoading ? (
        <ActivityIndicator color="#003C7D" style={styles.loader} />
      ) : error ? (
        renderErrorCard()
      ) : myProducts.length > 0 ? (
        myProducts.map((product) => (
          <MyOfferCard
            key={product.id}
            product={product}
            onPress={() => openProductDetails(product)}
            onEdit={() => openEditModal(product)}
            onDelete={() => confirmDeleteListing(product)}
            isDeleting={deletingProductId === product.id}
          />
        ))
      ) : (
        <ShopEmptyState
          variant="box"
          title="No listings yet"
          message="Publish your first product to see it here."
        />
      )}
    </ScrollView>
  );

  const isSelectedOwnProduct = Boolean(
    selectedProduct &&
      currentUserId &&
      selectedProduct.sellerId === currentUserId,
  );

  return (
    <View style={styles.screen}>
      <HeaderBar title="Flea Market" coins={coins} />

      <View style={styles.content}>
        <View style={styles.tabsRow}>
          <View style={styles.tabButtons} accessibilityRole="tablist">
            <Pressable
              style={({ pressed }) => [
                styles.tabButton,
                pressed && styles.tabPressed,
              ]}
              onPress={() => switchTab("marketplace")}
              onLayout={(event) => {
                const { x, width: tabWidth } = event.nativeEvent.layout;

                setTabLayouts((prev) => ({
                  ...prev,
                  marketplace: { x, width: tabWidth },
                }));
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: activeTab === "marketplace" }}
            >
              <Text
                style={[
                  styles.tabLabel,
                  activeTab === "marketplace" && styles.tabLabelActive,
                ]}
              >
                Marketplace
              </Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.tabButton,
                pressed && styles.tabPressed,
              ]}
              onPress={() => switchTab("myOffers")}
              onLayout={(event) => {
                const { x, width: tabWidth } = event.nativeEvent.layout;

                setTabLayouts((prev) => ({
                  ...prev,
                  myOffers: { x, width: tabWidth },
                }));
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: activeTab === "myOffers" }}
            >
              <Text
                style={[
                  styles.tabLabel,
                  activeTab === "myOffers" && styles.tabLabelActive,
                ]}
              >
                My offers ({myProducts.length})
              </Text>
            </Pressable>

            {hasTabLayouts && (
              <Animated.View
                style={[
                  styles.tabIndicator,
                  {
                    width: tabLayouts[activeTab].width,
                    transform: [{ translateX: indicatorTranslateX }],
                  },
                ]}
              />
            )}
          </View>

          <Pressable
            onPress={openCreateModal}
            accessibilityRole="button"
            accessibilityLabel="Add listing"
            style={({ pressed }) => [
              styles.addListingBtn,
              pressed && styles.pressed,
            ]}
          >
            <Plus size={15} color="#FFFFFF" strokeWidth={2.5} />
            <Text style={styles.addListingBtnText}>Add</Text>
          </Pressable>
        </View>

        <View
          style={styles.pagesViewport}
          onLayout={(event) => {
            const measuredWidth = event.nativeEvent.layout.width;

            if (measuredWidth > 0) {
              pageWidthRef.current = measuredWidth;
              setPageWidth(measuredWidth);

              pagePosition.setValue(
                activeTabRef.current === "myOffers" ? -measuredWidth : 0,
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
                transform: [{ translateX: pagePosition }],
              },
            ]}
          >
            {renderMarketplace()}
            {renderMyOffers()}
          </Animated.View>
        </View>
      </View>

      <CreateListingModal
        mode={editingProduct ? "edit" : "create"}
        visible={createListingVisible}
        onClose={closeCreateModal}
        onPublish={publishListing}
        isPublishing={isCreating || isSavingListing}
        isPickingImages={isPickingImages}
        banner={createBanner}
        onDismissBanner={() => setCreateBanner(null)}
        images={form.images}
        existingImages={(editingProduct?.imageDetails ?? []).filter(
          (image) => !removedImageIds.includes(image.id),
        )}
        onRemoveExistingImage={(imageId) => {
          setRemovedImageIds((current) =>
            current.includes(imageId) ? current : [...current, imageId],
          );
        }}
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
        price={form.price}
        onChangePrice={form.setPrice}
        condition={form.condition}
        onChangeCondition={form.setCondition}
        location={form.location}
        onChangeLocation={form.setLocation}
        phone={form.phone}
        onChangePhone={form.setPhone}
      />

      <ProductDetailsModal
        visible={productDetailsVisible}
        product={selectedProduct}
        imageWidth={width - 36}
        isOwnProduct={isSelectedOwnProduct}
        onClose={closeProductDetails}
        onAction={handleProductAction}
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
    paddingTop: 6,
  },
  tabsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E3E1DB",
  },
  tabButtons: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    position: "relative",
  },
  tabButton: {
    paddingTop: 4,
    paddingBottom: 12,
  },
  tabPressed: {
    opacity: 0.72,
  },
  tabLabel: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 14.5,
    color: "#6E727A",
  },
  tabLabelActive: {
    fontFamily: "Onest_700Bold",
    color: "#003C7D",
  },
  tabIndicator: {
    position: "absolute",
    bottom: -1,
    left: 0,
    height: 2.5,
    backgroundColor: "#003C7D",
    borderRadius: 2,
  },
  addListingBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#003C7D",
    paddingHorizontal: 13,
    height: 34,
    borderRadius: 17,
    marginBottom: 8,
    marginLeft: 10,
  },
  addListingBtnText: {
    fontFamily: "Onest_700Bold",
    fontSize: 13,
    color: "#FFFFFF",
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
    paddingBottom: 28,
    flexGrow: 1,
  },
  sectionTitle: {
    fontFamily: "Onest_700Bold",
    fontSize: 17,
    color: "#17161A",
    letterSpacing: -0.2,
    marginBottom: 12,
  },
  myOffersTitle: {
    fontFamily: "Onest_800ExtraBold",
    fontSize: 22,
    color: "#17161A",
    letterSpacing: -0.4,
    marginBottom: 4,
  },
  myOffersSubtitle: {
    fontFamily: "Onest_400Regular",
    fontSize: 13.5,
    color: "#6B665F",
    marginBottom: 16,
  },
  loader: {
    marginTop: 32,
  },
  errorCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#F5D0D0",
    padding: 16,
    gap: 6,
    marginTop: 8,
  },
  errorTitle: {
    fontFamily: "Onest_700Bold",
    fontSize: 15,
    color: "#B91C1C",
  },
  errorMessage: {
    fontFamily: "Onest_400Regular",
    fontSize: 13.5,
    lineHeight: 19,
    color: "#5F5A55",
  },
  retryBtn: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 6,
    backgroundColor: "#EAF1FA",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  retryBtnText: {
    fontFamily: "Onest_700Bold",
    fontSize: 13.5,
    color: "#003C7D",
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.97 }],
  },
});
