import { callApi } from "../../../Utils/api/apiUtils.tsx";
import { allApi } from "../../Endpoints/AllApi/index.tsx";

export const cordsCategory = ({ body }) =>
  callApi({
    uriEndPoint: allApi.categories.v1,
    body,
  });

export const mostUsedTags = ({ body }) =>
  callApi({
    uriEndPoint: allApi.mostUsedTags.v1,
    body,
  });

export const featureProduct = ({ body }) =>
  callApi({
    uriEndPoint: allApi.featureproduct.v1,
    body,
  });
export const homeProduct = ({ body }) =>
  callApi({
    uriEndPoint: allApi.homeproduct.v1,
    body,
  });
export const getbrands = ({ body }) =>
  callApi({
    uriEndPoint: allApi.getbrands.v1,
    body,
  });
export const fetchDataByTable = ({ tableName }) =>
  callApi({
    uriEndPoint: allApi.fetchdatabytable.v1,
    query: { table: tableName },
  });

export const getheadline = ({ body }) =>
  callApi({
    uriEndPoint: allApi.headline.v1,
    body,
  });
// In your AllApi.js (or wherever getProducts is defined)

export const getProducts = (params) => {
  // Accept a single params object
  const query: { [key: string]: any } = {
    page: params.page || 1, // Default to 1 if not provided
    per_page: params.per_page,
  };

  // Explicitly defined static filters
  if (params.category_id && params.category_id !== "null")
    query.category_id = params.category_id;
  if (params.sub_category_id && params.sub_category_id !== "null")
    query.sub_category_id = params.sub_category_id;
  if (params.child_category_id && params.child_category_id !== "null")
    query.child_category_id = params.child_category_id;
  if (params.search) query.search = params.search;
  if (params.brand_id) query.brand_id = params.brand_id;
  if (params.tag) query.tag = params.tag;
  if (params.rating) query.rating = params.rating; // Make sure to add rating here

  // Add min and max prices
  if (params.min_price !== undefined) query.min_price = params.min_price; // Renamed to min_price for consistency
  if (params.max_price !== undefined) query.max_price = params.max_price; // Renamed to max_price for consistency

  // ✅ Spread all other parameters, which will include your searchvariant[]
  // This will ensure any key-value pair in params that isn't explicitly handled above
  // (like searchvariant[color_2871]) gets added to the query.
  Object.keys(params).forEach((key) => {
    if (!query.hasOwnProperty(key)) {
      // Avoid overwriting explicitly set keys
      query[key] = params[key];
    }
  });

  return callApi({
    uriEndPoint: allApi.getProducts.v1,
    query,
  });
};

export const getProductDetails = ({ product_id, vendor_id }) => {
  return callApi({
    uriEndPoint: allApi.productDetails.v1,
    query: { product_id, vendor_id },
  });
};

export const getSimilarProducts = ({ product_id }) => {
  return callApi({
    uriEndPoint: allApi.similarProducts.v1,
    query: { product_id },
  });
};
export const getBreadcrumb = ({
  product_id,
  category_id,
  sub_category_id,
  child_category_id,
}) => {
  const query: { [key: string]: any } = {};

  if (product_id) query.product_id = product_id;
  if (category_id) query.category_id = category_id;
  if (sub_category_id) query.sub_category_id = sub_category_id;
  if (child_category_id) query.child_category_id = child_category_id;

  return callApi({
    uriEndPoint: allApi.breadcrumb.v1,
    query,
  });
};
export const getSpecificationDetails = ({
  category_id,
  sub_category_id,
  brand_id,
  product_id,
  body,
}) =>
  callApi({
    uriEndPoint: allApi.specificationDetails.v1,
    query: { category_id, sub_category_id, brand_id, product_id },
    body,
  });
export const getProductReviews = ({ product_id, body }) =>
  callApi({
    uriEndPoint: allApi.productReviews.v1,
    query: { product_id },
    body,
  });
export const getDeliveryDays = ({ delivery_postcode, weight }) =>
  callApi({
    uriEndPoint: allApi.deliveryDays.v1,
    query: {
      delivery_postcode,
      weight,
    },
  });
export const loginCustomer = ({ email, password }) =>
  callApi({
    uriEndPoint: allApi.customerLogin.v1,
    body: {
      email,
      password,
    },
  });
export const registerCustomer = (formData) =>
  callApi({
    uriEndPoint: allApi.customerRegister.v1,
    body: formData,
  });
export const getOtherVendorsDiscount = ({ product_id, vendor_id }) => {
  return callApi({
    uriEndPoint: allApi.otherVendorsDiscount.v1,
    query: { product_id, vendor_id },
  });
};
export const getUserAddress = ({ user_id }) => {
  return callApi({
    uriEndPoint: allApi.userAddress.v1,
    query: { user_id },
  });
};
export const saveUserAddress = ({ user_id, ...rest }) => {
  return callApi({
    uriEndPoint: allApi.userAddress.v2, // /add-address
    body: {
      user_id,
      ...rest,
    },
  });
};
export const editUserAddress = ({ user_id, address_id, ...rest }) => {
  return callApi({
    uriEndPoint: allApi.userAddress.v3,
    query: {
      user_id,
      address_id,
    },
    body: {
      ...rest,
    },
  });
};
export const updateUserAddress = ({ user_id, address_id, ...rest }) => {
  return callApi({
    uriEndPoint: allApi.userAddress.v4,
    query: {
      user_id,
      address_id,
    },
    body: {
      ...rest,
    },
  });
};

export const catelayout = ({ body }) =>
  callApi({
    uriEndPoint: allApi.catelayout.v1,
    body,
  });
export const brandlayout = ({ body }) =>
  callApi({
    uriEndPoint: allApi.brandlayout.v1,
    body,
  });

export const catProduct = ({ category_id, body }) =>
  callApi({
    uriEndPoint: allApi.cateproduct.v1,
    query: { category_id },
    body,
  });
export const brandProduct = ({ brand_id, body }) =>
  callApi({
    uriEndPoint: allApi.brandproduct.v1,
    query: { brand_id },
    body,
  });
export const newarrival = ({ body }) =>
  callApi({
    uriEndPoint: allApi.newarrival.v1,
    body,
  });
