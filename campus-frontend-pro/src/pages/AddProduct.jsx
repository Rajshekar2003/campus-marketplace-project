import { useState } from "react";

function AddProduct() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  // ===============================
  // 🤖 AI Description Generator
  // ===============================
  const generateDescription = async () => {
    if (!name) {
      alert("Enter product name first");
      return;
    }

    try {
      setAiLoading(true);

      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://localhost:5001/api/products/generate-description",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ name }),
        }
      );

      const data = await response.json();
      setDescription(data.description);
    } catch (error) {
      console.error("AI ERROR:", error);
    } finally {
      setAiLoading(false);
    }
  };

  // ===============================
  // 🛒 Submit Product
  // ===============================
  const submitHandler = async (e) => {
    e.preventDefault();

    try {
      if (!image) {
        alert("Please select an image");
        return;
      }

      setLoading(true);

      const formData = new FormData();
      formData.append("name", name);
      formData.append("description", description);
      formData.append("price", price);
      formData.append("image", image);

      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://localhost:5001/api/products",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      alert("Product created successfully 🚀");

      // Reset form
      setName("");
      setDescription("");
      setPrice("");
      setImage(null);
      e.target.reset();

    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white p-8 rounded-2xl shadow-xl">
      <h2 className="text-2xl font-bold mb-6 text-center">
        Add New Product
      </h2>

      <form onSubmit={submitHandler} className="space-y-5">

        {/* Product Name */}
        <input
          type="text"
          placeholder="Product Name"
          className="w-full border px-4 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        {/* Description with AI Button */}
        <div className="relative">
          <textarea
            placeholder="Description"
            className="w-full border px-4 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />

          <button
            type="button"
            onClick={generateDescription}
            disabled={aiLoading}
            className="absolute right-2 top-2 text-xs bg-purple-600 text-white px-3 py-1 rounded-full hover:bg-purple-700 transition"
          >
            {aiLoading ? "Generating..." : "✨ AI"}
          </button>
        </div>

        {/* Price */}
        <input
          type="number"
          placeholder="Price"
          className="w-full border px-4 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
        />

        {/* Image Upload */}
        <input
          type="file"
          className="w-full"
          accept="image/*"
          onChange={(e) => setImage(e.target.files[0])}
          required
        />

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition font-medium"
        >
          {loading ? "Uploading..." : "Create Product"}
        </button>

      </form>
    </div>
  );
}

export default AddProduct;