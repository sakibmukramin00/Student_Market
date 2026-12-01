
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Package,
  ShoppingBag,
  Clock,
  CheckCircle,
  Trash2,
  Edit,
  RefreshCw,
  Save,
  X,
  MapPin,
  Phone,
  User,
  Calendar,
} from "lucide-react";

import api from "./api";

// ================= SELLER DASHBOARD =================

export default function SellerDashboard({ user }) {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    productName: "",
    description: "",
    price: "",
    stock: "",
    condition: "Used",
    location: "",
  });

  // ================= LOAD DATA =================

  async function loadDashboard() {
    try {
      setLoading(true);
      setError("");

      const [productRes, orderRes] = await Promise.all([
        api.get("/products/my-products"),
        api.get("/orders/seller/my-orders"),
      ]);

      const productData = productRes.data;
      const orderData = orderRes.data;

      setProducts(
        Array.isArray(productData)
          ? productData
          : productData.products || []
      );

      setOrders(
        Array.isArray(orderData)
          ? orderData
          : orderData.orders || []
      );

    } catch (e) {
      setError(
        e.response?.data?.message ||
        "Dashboard-এর তথ্য লোড করা যায়নি"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user) {
      loadDashboard();
    } else {
      setLoading(false);
    }
  }, [user]);

  // ================= STATISTICS =================

  const totalProducts = products.length;

  const totalStock = products.reduce(
    (sum, p) => sum + Number(p.stock || 0),
    0
  );

  const totalOrders = orders.length;

  const pendingOrders = orders.filter(
    (o) => o.orderStatus === "Pending"
  ).length;

  const confirmedOrders = orders.filter(
    (o) => o.orderStatus === "Confirmed"
  ).length;

  const deliveredOrders = orders.filter(
    (o) => o.orderStatus === "Delivered"
  ).length;

  // ================= EDIT PRODUCT =================

  function startEdit(product) {
    setEditingId(product._id);

    setForm({
      productName: product.productName || "",
      description: product.description || "",
      price: product.price ?? "",
      stock: product.stock ?? 1,
      condition: product.condition || "Used",
      location: product.location || "",
    });

    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function cancelEdit() {
    setEditingId(null);

    setForm({
      productName: "",
      description: "",
      price: "",
      stock: "",
      condition: "Used",
      location: "",
    });
  }

  async function updateProduct(e) {
    e.preventDefault();

    if (!editingId) return;

    const price = Number(form.price);
    const stock = Number(form.stock);

    if (!form.productName.trim()) {
      setMessage("Product-এর নাম লিখুন");
      return;
    }

    if (!Number.isFinite(price) || price < 0) {
      setMessage("সঠিক Price লিখুন");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setMessage("সঠিক Stock লিখুন");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      await api.put(`/products/${editingId}`, {
        productName: form.productName,
        description: form.description,
        price,
        stock,
        condition: form.condition,
        location: form.location,
      });

      setMessage("Product সফলভাবে Update হয়েছে!");

      setEditingId(null);

      await loadDashboard();

    } catch (e) {
      setMessage(
        e.response?.data?.message ||
        "Product Update করা যায়নি"
      );
    } finally {
      setSaving(false);
    }
  }

  // ================= DELETE PRODUCT =================

  async function deleteProduct(id) {
    const confirmed = window.confirm(
      "আপনি কি সত্যিই এই Product Delete করতে চান?"
    );

    if (!confirmed) return;

    try {
      setMessage("");

      await api.delete(`/products/${id}`);

      setMessage("Product Delete হয়েছে");

      if (editingId === id) {
        cancelEdit();
      }

      await loadDashboard();

    } catch (e) {
      setMessage(
        e.response?.data?.message ||
        "Product Delete করা যায়নি"
      );
    }
  }

  // ================= STATUS STYLE =================

  function statusStyle(status) {
    switch (status) {
      case "Confirmed":
        return "bg-green-100 text-green-700";

      case "Cancelled":
        return "bg-red-100 text-red-700";

      case "Shipped":
        return "bg-blue-100 text-blue-700";

      case "Delivered":
        return "bg-emerald-100 text-emerald-700";

      default:
        return "bg-yellow-100 text-yellow-800";
    }
  }

  // ================= LOGIN CHECK =================

  if (!user) {
    return (
      <main className="max-w-xl mx-auto p-8 text-center">

        <h1 className="text-2xl font-bold">
          Seller Dashboard
        </h1>

        <p className="mt-3 text-slate-600">
          Dashboard দেখতে Login করুন।
        </p>

        <Link
          to="/login"
          className="inline-block mt-5 bg-indigo-600 text-white px-6 py-3 rounded-lg"
        >
          Login
        </Link>

      </main>
    );
  }

  // ================= LOADING =================

  if (loading) {
    return (
      <div className="min-h-96 flex items-center justify-center">
        <p className="text-lg font-semibold">
          Dashboard লোড হচ্ছে...
        </p>
      </div>
    );
  }

  // ================= MAIN UI =================

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">

      {/* HEADER */}

      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">

        <div>
          <h1 className="text-3xl font-bold">
            Seller Dashboard
          </h1>

          <p className="text-slate-500 mt-2">
            Welcome, {user.fullName}
          </p>
        </div>

        <button
          onClick={loadDashboard}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-3 rounded-lg"
        >
          <RefreshCw size={18} />
          Refresh
        </button>

      </div>

      {/* ERROR */}

      {error && (
        <div className="bg-red-100 text-red-700 p-4 rounded-xl mb-5">
          {error}
        </div>
      )}

      {/* MESSAGE */}

      {message && (
        <div className="bg-indigo-50 text-indigo-700 p-4 rounded-xl mb-5">
          {message}
        </div>
      )}

      {/* STATISTICS */}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">

        <div className="bg-white border rounded-2xl p-5">
          <div className="flex justify-between">
            <p className="text-slate-500">Total Products</p>
            <Package className="text-indigo-600" />
          </div>

          <h2 className="text-3xl font-bold mt-3">
            {totalProducts}
          </h2>
        </div>

        <div className="bg-white border rounded-2xl p-5">
          <div className="flex justify-between">
            <p className="text-slate-500">Available Stock</p>
            <ShoppingBag className="text-green-600" />
          </div>

          <h2 className="text-3xl font-bold mt-3">
            {totalStock}
          </h2>
        </div>

        <div className="bg-white border rounded-2xl p-5">
          <div className="flex justify-between">
            <p className="text-slate-500">Total Orders</p>
            <ShoppingBag className="text-purple-600" />
          </div>

          <h2 className="text-3xl font-bold mt-3">
            {totalOrders}
          </h2>
        </div>

        <div className="bg-white border rounded-2xl p-5">
          <div className="flex justify-between">
            <p className="text-slate-500">Pending Orders</p>
            <Clock className="text-yellow-600" />
          </div>

          <h2 className="text-3xl font-bold mt-3">
            {pendingOrders}
          </h2>
        </div>

        <div className="bg-white border rounded-2xl p-5">
          <div className="flex justify-between">
            <p className="text-slate-500">Confirmed Orders</p>
            <CheckCircle className="text-green-600" />
          </div>

          <h2 className="text-3xl font-bold mt-3">
            {confirmedOrders}
          </h2>
        </div>

        <div className="bg-white border rounded-2xl p-5">
          <div className="flex justify-between">
            <p className="text-slate-500">Delivered Orders</p>
            <CheckCircle className="text-emerald-600" />
          </div>

          <h2 className="text-3xl font-bold mt-3">
            {deliveredOrders}
          </h2>
        </div>

      </div>

      {/* EDIT PRODUCT FORM */}

      {editingId && (
        <section className="bg-white border-2 border-indigo-200 rounded-2xl p-6 mb-10">

          <div className="flex justify-between items-center mb-5">

            <h2 className="text-xl font-bold">
              Edit Product
            </h2>

            <button
              type="button"
              onClick={cancelEdit}
              className="text-red-600"
            >
              <X />
            </button>

          </div>

          <form onSubmit={updateProduct} className="space-y-4">

            <div>
              <label className="block font-semibold mb-2">
                Product Name
              </label>

              <input
                required
                value={form.productName}
                onChange={(e) =>
                  setForm({ ...form, productName: e.target.value })
                }
                className="w-full border rounded-lg p-3"
              />
            </div>

            <div>
              <label className="block font-semibold mb-2">
                Description
              </label>

              <textarea
                required
                rows="4"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="w-full border rounded-lg p-3"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">

              <div>
                <label className="block font-semibold mb-2">
                  Price (৳)
                </label>

                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(e) =>
                    setForm({ ...form, price: e.target.value })
                  }
                  className="w-full border rounded-lg p-3"
                />
              </div>

              <div>
                <label className="block font-semibold mb-2">
                  Stock
                </label>

                <input
                  required
                  type="number"
                  min="0"
                  step="1"
                  value={form.stock}
                  onChange={(e) =>
                    setForm({ ...form, stock: e.target.value })
                  }
                  className="w-full border rounded-lg p-3"
                />
              </div>

            </div>

            <div className="grid sm:grid-cols-2 gap-4">

              <div>
                <label className="block font-semibold mb-2">
                  Condition
                </label>

                <select
                  value={form.condition}
                  onChange={(e) =>
                    setForm({ ...form, condition: e.target.value })
                  }
                  className="w-full border rounded-lg p-3"
                >
                  <option value="Used">Used</option>
                  <option value="New">New</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-2">
                  Location
                </label>

                <input
                  value={form.location}
                  onChange={(e) =>
                    setForm({ ...form, location: e.target.value })
                  }
                  className="w-full border rounded-lg p-3"
                />
              </div>

            </div>

            <div className="flex gap-3">

              <button
                disabled={saving}
                className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-3 rounded-lg disabled:opacity-50"
              >
                <Save size={18} />
                {saving ? "Saving..." : "Save Changes"}
              </button>

              <button
                type="button"
                onClick={cancelEdit}
                className="border px-5 py-3 rounded-lg"
              >
                Cancel
              </button>

            </div>

          </form>

        </section>
      )}

      {/* MY PRODUCTS */}

      <section className="mb-12">

        <div className="flex justify-between items-center mb-5">

          <h2 className="text-2xl font-bold">
            My Products
          </h2>

          <Link
            to="/sell"
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg"
          >
            + Add Product
          </Link>

        </div>

        {products.length === 0 ? (
          <div className="bg-white border rounded-xl p-8 text-center">
            <p>আপনি এখনো কোনো Product বিক্রির জন্য Publish করেননি।</p>

            <Link
              to="/sell"
              className="inline-block mt-4 text-indigo-600 font-semibold"
            >
              নতুন Product যোগ করুন
            </Link>
          </div>
        ) : (

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

            {products.map((product) => (

              <div
                key={product._id}
                className="bg-white border rounded-2xl overflow-hidden"
              >

                <div className="h-48 bg-slate-100">

                  {product.images?.[0] ? (
                    <img
                      src={product.images[0]}
                      alt={product.productName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="h-full flex items-center justify-center">
                      <Package size={50} className="text-slate-300" />
                    </div>
                  )}

                </div>

                <div className="p-4">

                  <h3 className="font-bold text-lg">
                    {product.productName}
                  </h3>

                  <p className="text-indigo-700 font-bold text-xl mt-2">
                    ৳{product.price}
                  </p>

                  <p className="text-sm mt-2">
                    Stock: {product.stock ?? 0} টি
                  </p>

                  <p className="text-sm text-slate-500 mt-1">
                    Condition: {product.condition}
                  </p>

                  <p className="text-sm text-slate-500 mt-1">
                    Location: {product.location}
                  </p>

                  <p className={`text-sm font-semibold mt-2 ${
                    product.status === "Available"
                      ? "text-green-600"
                      : "text-red-600"
                  }`}>
                    {product.status || "Unknown"}
                  </p>

                  <div className="flex gap-2 mt-4">

                    <button
                      onClick={() => startEdit(product)}
                      className="flex-1 flex justify-center items-center gap-2 bg-indigo-600 text-white py-2 rounded-lg"
                    >
                      <Edit size={16} />
                      Edit
                    </button>

                    <button
                      onClick={() => deleteProduct(product._id)}
                      className="flex-1 flex justify-center items-center gap-2 bg-red-600 text-white py-2 rounded-lg"
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>

                  </div>

                </div>

              </div>

            ))}

          </div>

        )}

      </section>

      {/* CUSTOMER ORDERS */}

      <section>

        <h2 className="text-2xl font-bold mb-5">
          Customer Orders
        </h2>

        {orders.length === 0 ? (
          <div className="bg-white border rounded-xl p-8 text-center">
            এখনো কোনো Customer Order করেনি।
          </div>
        ) : (

          <div className="space-y-5">

            {orders.map((order) => (

              <div
                key={order._id}
                className="bg-white border rounded-2xl p-5"
              >

                {/* ORDER HEADER */}

                <div className="flex flex-wrap justify-between gap-3">

                  <div>
                    <h3 className="font-bold text-lg">
                      Order #{order._id.slice(-8)}
                    </h3>

                    <p className="text-sm text-slate-500 flex items-center gap-2 mt-1">
                      <Calendar size={14} />
                      {new Date(order.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <span className={`h-fit px-3 py-1 rounded-full text-sm font-semibold ${statusStyle(order.orderStatus)}`}>
                    {order.orderStatus}
                  </span>

                </div>

                {/* CUSTOMER INFORMATION */}

                <div className="bg-slate-50 rounded-xl p-4 mt-4 space-y-2">

                  <p className="font-semibold flex items-center gap-2">
                    <User size={17} />
                    Customer Information
                  </p>

                  <p>
                    Name: {order.buyer?.fullName || "Customer"}
                  </p>

                  <p>
                    Email: {order.buyer?.email || "Not available"}
                  </p>

                  <p className="flex items-center gap-2">
                    <Phone size={16} />
                    Phone: {order.phone || "Not available"}
                  </p>

                  <p className="flex items-center gap-2">
                    <MapPin size={16} />
                    Address: {order.shippingAddress || "Not available"}
                  </p>

                </div>

                {/* ORDER PRODUCTS */}

                <div className="mt-4">

                  <h4 className="font-bold mb-3">
                    Ordered Products
                  </h4>

                  <div className="space-y-3">

                    {order.products?.map((item, index) => (

                      <div
                        key={index}
                        className="flex items-center gap-3 border-b pb-3"
                      >

                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.productName}
                            className="w-16 h-16 rounded-lg object-cover"
                          />
                        )}

                        <div className="flex-1">

                          <p className="font-semibold">
                            {item.productName || item.product?.productName}
                          </p>

                          <p className="text-sm text-slate-500">
                            Quantity: {item.quantity}
                          </p>

                          <p className="text-sm">
                            ৳{item.unitPrice} × {item.quantity}
                          </p>

                        </div>

                        <p className="font-bold">
                          ৳{Number(item.unitPrice) * Number(item.quantity)}
                        </p>

                      </div>

                    ))}

                  </div>

                </div>

                {/* ORDER PAYMENT */}

                <div className="border-t mt-4 pt-4 space-y-2">

                  <p>
                    Payment Method: {order.paymentMethod}
                  </p>

                  <p>
                    Payment Status: {order.paymentStatus || "Pending"}
                  </p>

                  <p className="text-xl font-bold text-indigo-700">
                    Total: ৳{order.totalAmount}
                  </p>

                </div>

                {/* STATUS MESSAGE */}

                <div className="mt-4">

                  {order.orderStatus === "Pending" && (
                    <p className="text-yellow-700 bg-yellow-50 p-3 rounded-lg text-sm">
                      Customer-এর Order Admin Confirmation-এর অপেক্ষায় আছে।
                    </p>
                  )}

                  {order.orderStatus === "Confirmed" && (
                    <p className="text-green-700 bg-green-50 p-3 rounded-lg text-sm">
                      Admin Order Confirm করেছেন।
                    </p>
                  )}

                  {order.orderStatus === "Cancelled" && (
                    <p className="text-red-700 bg-red-50 p-3 rounded-lg text-sm">
                      এই Order Cancel করা হয়েছে।
                    </p>
                  )}

                  {order.orderStatus === "Shipped" && (
                    <p className="text-blue-700 bg-blue-50 p-3 rounded-lg text-sm">
                      Order Shipped হয়েছে।
                    </p>
                  )}

                  {order.orderStatus === "Delivered" && (
                    <p className="text-green-700 bg-green-50 p-3 rounded-lg text-sm">
                      Order Delivered হয়েছে।
                    </p>
                  )}

                </div>

              </div>

            ))}

          </div>

        )}

      </section>

    </main>
  );
}
