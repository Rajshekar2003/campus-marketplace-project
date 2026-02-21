import { useEffect, useState } from "react";
import { motion } from "framer-motion";

function Dashboard() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editingProduct, setEditingProduct] = useState(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPrice, setEditPrice] = useState("");

  const fetchMyProducts = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://localhost:5001/api/products/my-products",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();
      setProducts(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm("Delete this product?")) return;

    const token = localStorage.getItem("token");

    await fetch(`http://localhost:5001/api/products/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    fetchMyProducts();
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setEditName(product.name);
    setEditDescription(product.description);
    setEditPrice(product.price);
  };

  const updateProduct = async () => {
    const token = localStorage.getItem("token");

    await fetch(
      `http://localhost:5001/api/products/${editingProduct._id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: editName,
          description: editDescription,
          price: editPrice,
        }),
      }
    );

    setEditingProduct(null);
    fetchMyProducts();
  };

  useEffect(() => {
    fetchMyProducts();
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4">
      <h2 className="text-3xl font-bold mb-8 dark:text-white">
        My Products
      </h2>

      {loading && (
        <div className="text-center py-20 text-gray-500 dark:text-gray-400">
          Loading your products...
        </div>
      )}

      {!loading && products.length === 0 && (
        <div className="text-center py-20 text-gray-500 dark:text-gray-400">
          No products yet.
        </div>
      )}

      {!loading && products.length > 0 && (
        <div className="grid md:grid-cols-3 gap-6">
          {products.map((product, index) => (
            <motion.div
              key={product._id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md hover:shadow-2xl hover:-translate-y-2 transition"
            >
              {product.image && (
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-40 object-cover rounded-lg mb-4"
                />
              )}

              <h3 className="font-semibold text-lg dark:text-white">
                {product.name}
              </h3>

              <p className="text-gray-600 dark:text-gray-300 mb-2">
                {product.description}
              </p>

              <p className="text-blue-600 font-bold mb-4">
                ₹ {product.price}
              </p>

              <button
                onClick={() => openEditModal(product)}
                className="w-full mb-2 bg-yellow-500 text-white py-2 rounded-lg hover:bg-yellow-600"
              >
                Edit
              </button>

              <button
                onClick={() => deleteProduct(product._id)}
                className="w-full bg-red-500 text-white py-2 rounded-lg hover:bg-red-600"
              >
                Delete
              </button>
            </motion.div>
          ))}
        </div>
      )}

      {editingProduct && (
        <motion.div
          className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            className="bg-white dark:bg-gray-800 p-6 rounded-xl w-full max-w-md"
          >
            <h3 className="text-xl font-bold mb-4 dark:text-white">
              Edit Product
            </h3>

            <input
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full border px-3 py-2 rounded mb-3 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            />

            <textarea
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              className="w-full border px-3 py-2 rounded mb-3 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            />

            <input
              type="number"
              value={editPrice}
              onChange={(e) => setEditPrice(e.target.value)}
              className="w-full border px-3 py-2 rounded mb-4 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            />

            <div className="flex gap-4">
              <button
                onClick={updateProduct}
                className="flex-1 bg-blue-600 text-white py-2 rounded-lg"
              >
                Save
              </button>

              <button
                onClick={() => setEditingProduct(null)}
                className="flex-1 bg-gray-500 text-white py-2 rounded-lg"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}

export default Dashboard;