import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

function Home() {
  const [products, setProducts] = useState([]);

  const fetchProducts = async () => {
    try {
      const response = await fetch(
        "http://localhost:5001/api/products"
      );
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      console.error("FETCH PRODUCTS ERROR:", error);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return (
    <div className="max-w-7xl mx-auto">
      <h1 className="text-4xl font-bold mb-10 text-center dark:text-white">
        Campus Marketplace
      </h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {products.map((product) => (
          <motion.div
            key={product._id}
            whileHover={{ scale: 1.05 }}
            className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden"
          >
            {/* SOLD Badge */}
            {product.isSold && (
              <span className="absolute top-3 left-3 bg-red-500 text-white text-xs px-3 py-1 rounded-full z-10">
                SOLD
              </span>
            )}

            <img
              src={
                product.image ||
                "https://via.placeholder.com/400x300?text=No+Image"
              }
              alt={product.name}
              className="w-full h-48 object-cover"
            />

            <div className="p-6">
              <h3 className="text-xl font-semibold mb-2 dark:text-white">
                {product.name}
              </h3>

              <p className="text-gray-600 dark:text-gray-300 mb-4">
                {product.description}
              </p>

              <p className="text-blue-600 font-bold text-lg mb-4">
                ₹ {product.price}
              </p>

              {product.isSold ? (
                <button
                  disabled
                  className="w-full bg-gray-400 text-white py-2 rounded-lg cursor-not-allowed"
                >
                  Sold Out
                </button>
              ) : (
                <Link
                  to={`/product/${product._id}`}
                  className="block text-center w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
                >
                  View Details
                </Link>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default Home;