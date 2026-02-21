import { Link, Outlet, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

function MainLayout() {
  const [darkMode, setDarkMode] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  const logoutHandler = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 transition">

      <nav className="bg-white dark:bg-gray-800 shadow-md px-8 py-4 flex justify-between items-center">

        <h1 className="text-xl font-bold text-blue-600">
          Campus Marketplace 🚀
        </h1>

        <div className="flex gap-6 items-center">

          <Link to="/" className="dark:text-gray-200">Home</Link>

          {token && (
            <>
              <Link to="/dashboard" className="dark:text-gray-200">
                Dashboard
              </Link>

              <Link to="/add-product" className="dark:text-gray-200">
                Add Product
              </Link>

              <Link to="/inbox" className="dark:text-gray-200">
                Inbox
              </Link>
            </>
          )}

          {!token && (
            <Link to="/login" className="dark:text-gray-200">
              Login
            </Link>
          )}

          {/* PROFILE DROPDOWN */}
          {token && user && (
            <div className="relative">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="bg-blue-600 text-white px-4 py-1 rounded-lg"
              >
                {user.name}
              </button>

              {showDropdown && (
                <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-gray-700 shadow-lg rounded-lg p-2 z-50">
                  <button
                    onClick={() => navigate("/dashboard")}
                    className="block w-full text-left px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 rounded"
                  >
                    My Dashboard
                  </button>

                  <button
                    onClick={logoutHandler}
                    className="block w-full text-left px-3 py-2 hover:bg-red-100 dark:hover:bg-red-600 rounded text-red-500"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            onClick={() => setDarkMode(!darkMode)}
            className="bg-gray-200 dark:bg-gray-700 px-3 py-1 rounded-lg text-sm"
          >
            {darkMode ? "☀️" : "🌙"}
          </button>

        </div>
      </nav>

      <div className="p-8 text-gray-800 dark:text-gray-100">
        <Outlet />
      </div>
    </div>
  );
}

export default MainLayout;