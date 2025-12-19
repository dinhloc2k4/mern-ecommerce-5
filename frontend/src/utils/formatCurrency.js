export const formatVND = (price) => {
  if (!price) return "0₫";
  return price.toLocaleString("vi-VN") + "₫";
};
