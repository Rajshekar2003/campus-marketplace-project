const API_URL = "http://localhost:5001/api/products";

export const getAllProducts = async () => {
  const response = await fetch(API_URL);
  if (!response.ok) {
    throw new Error("Failed to fetch products");
  }
  return response.json();
};