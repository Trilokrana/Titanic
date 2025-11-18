export const getWishlist = () => {
  let old_wishList = localStorage.getItem("wishlist") ?? "";
  return old_wishList.split(",");
};

export const addToWishList = (id: string) => {
  let old_wishList = localStorage.getItem("wishlist") ?? "";
  let new_wishList = old_wishList + "," + id;
  localStorage.setItem("wishlist", new_wishList);
};

export const removeFromWishList = (id: string) => {
  let old_wishList = localStorage.getItem("wishlist") ?? "";
  let new_wishList = old_wishList
    .split(",")
    .filter((i) => i != id)
    .join(",");
  localStorage.setItem("wishlist", new_wishList);
};

export const checkItemInWishlist = (id: number) => {
  let old_wishList = localStorage.getItem("wishlist") ?? "";
  let ids = old_wishList.split(",");
  return ids.includes(id + "");
};
