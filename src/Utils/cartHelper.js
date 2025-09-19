import { toast } from "react-toastify";

/**
 * Handles adding a product to cart with validation and variants.
 */
export const handleAddToCartHelper = ({
  product,
  quantity = 1,
  selectedOptions,
  variantSummary,
  addToCart,
}) => {
  const summaryToUse = variantSummary || [];

  // Check if all required variants are selected
  const missingOptions = summaryToUse.filter(
    (summary) => selectedOptions?.[summary.code] === undefined
  );

  if (missingOptions.length > 0) {
    toast.error(
      `Please select all options: ${missingOptions
        .map((m) => m.name)
        .join(", ")}`
    );
    return;
  }

  // Map selected options to human-readable names
  const selectedVariantInfo = {};
  for (const [code, value] of Object.entries(selectedOptions || {})) {
    const variantDetail = summaryToUse.find((summary) => summary.code === code);
    if (variantDetail) {
      selectedVariantInfo[variantDetail.name] = value;
    }
  }

  // Build cart object
  const productForCart = {
    ...product,
    quantity: quantity || 1,
    selectedVariantInfo,
  };

  addToCart(productForCart);
  toast.success(`${product.title?.slice(0, 40) || "Product"} added to cart!`);
};
