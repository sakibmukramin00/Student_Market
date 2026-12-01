
import { useEffect, useState } from "react";
import { io } from "socket.io-client";

import {
  Routes,
  Route,
  Link,
  useNavigate,
  useParams,
  useLocation,
} from "react-router-dom";

import {
  ShoppingBag,
  Search,
  Plus,
  LogOut,
  Heart,
  ShoppingCart,
  BookOpen,
  RefreshCw,
  CheckCircle,
  XCircle,
  Truck,
  MapPin,
  Phone,
  Bell,
  X,
} from "lucide-react";

import api from "./api";
import Admin from "./Admin";
import SellerDashboard from "./SellerDashboard";

const SOCKET_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

// ================= HEADER =================

function Header({ user, setUser }) {
  const nav = useNavigate();

  function logout() {
    localStorage.removeItem("sm_token");
    setUser(null);
    nav("/");
  }

  return (
    <header className="bg-white border-b sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between gap-4 flex-wrap">
        <Link to="/" className="font-black text-xl text-indigo-700 flex items-center gap-2">
          <ShoppingBag />
          Student Market
        </Link>

        <nav className="flex items-center gap-4 text-sm flex-wrap">
          <Link to="/">পণ্য</Link>

          <Link to="/cart" title="Cart">
            <ShoppingCart size={18} />
          </Link>

          <Link to="/wishlist" title="Wishlist">
            <Heart size={18} />
          </Link>

          {user ? (
            <>
              <Link to="/my-orders" className="text-indigo-700 font-semibold">
                My Orders
              </Link>

              <Link to="/seller-dashboard" className="text-green-700 font-semibold">
                Seller Dashboard
              </Link>

              {user.role === "admin" && (
                <Link to="/admin" className="bg-indigo-100 text-indigo-700 rounded-lg px-3 py-2 font-semibold">
                  Admin Panel
                </Link>
              )}

              <span className="hidden sm:inline">{user.fullName}</span>

              <button onClick={logout} title="Logout">
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <Link to="/login">Login</Link>
          )}

          <Link className="bg-indigo-600 text-white rounded-lg px-3 py-2" to="/sell">
            <Plus size={16} className="inline" /> বিক্রি করুন
          </Link>
        </nav>
      </div>
    </header>
  );
}

// ================= HOME =================

function Home() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");

  async function loadProducts(searchQuery = "") {
    try {
      setBusy(true);
      setError("");

      const r = await api.get("/products", {
        params: { q: searchQuery, limit: 24 },
      });

      setItems(r.data.items || []);
    } catch (e) {
      setError(e.response?.data?.message || "Product লোড করা যায়নি");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  function search(e) {
    e.preventDefault();
    loadProducts(q);
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <section className="rounded-3xl bg-indigo-700 text-white p-8 md:p-12">
        <p className="text-indigo-200">
          বিশ্ববিদ্যালয়ের শিক্ষার্থীদের কেনাবেচার জায়গা
        </p>

        <h1 className="text-3xl md:text-5xl font-bold mt-2">
          কম দামে প্রয়োজনীয় জিনিস খুঁজে নাও
        </h1>

        <p className="mt-3 text-indigo-100">
          Books, electronics, stationery এবং আরও অনেক কিছু।
        </p>

        <form onSubmit={search} className="mt-6 flex bg-white rounded-xl p-2 max-w-xl">
          <Search className="text-slate-400 m-2" />

          <input
            className="flex-1 text-slate-900 outline-none min-w-0"
            placeholder="কী খুঁজছেন?"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />

          <button className="bg-indigo-600 text-white rounded-lg px-4 py-2">
            খুঁজুন
          </button>
        </form>
      </section>

      <div className="flex justify-between items-center mt-9 mb-4">
        <h2 className="text-2xl font-bold">সাম্প্রতিক পণ্য</h2>
        <span className="text-slate-500 text-sm">{items.length} টি পণ্য</span>
      </div>

      {busy ? (
        <p>লোড হচ্ছে...</p>
      ) : error ? (
        <p className="text-red-600">{error}</p>
      ) : items.length === 0 ? (
        <p className="text-slate-500">কোনো Product পাওয়া যায়নি।</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((p) => (
            <Link
              key={p._id}
              to={`/product/${p._id}`}
              className="bg-white rounded-2xl border overflow-hidden hover:shadow-lg transition"
            >
              <div className="h-44 bg-slate-100 flex items-center justify-center">
                {p.images?.[0] ? (
                  <img src={p.images[0]} alt={p.productName} className="w-full h-full object-cover" />
                ) : (
                  <BookOpen size={48} className="text-slate-300" />
                )}
              </div>

              <div className="p-4">
                <p className="text-xs text-indigo-600">
                  {p.category?.name || "Product"} · {p.condition}
                </p>

                <h3 className="font-semibold mt-1">{p.productName}</h3>
                <p className="text-xl font-bold mt-2">৳{p.price}</p>

                <p className="text-sm text-green-700 mt-2">
                  Stock: {p.stock ?? 1} টি
                </p>

                <p className="text-xs text-slate-500 mt-2">
                  {p.location || p.university || "Student seller"}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}

// ================= PRODUCT DETAILS =================

function ProductPage({ user }) {
  const { id } = useParams();
  const nav = useNavigate();

  const [p, setP] = useState(null);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);

    api.get(`/products/${id}`)
      .then((r) => setP(r.data))
      .catch(() => setMsg("পণ্য পাওয়া যায়নি"))
      .finally(() => setLoading(false));
  }, [id]);

  async function add() {
    if (!user) {
      setMsg("আগে Login করুন");
      return;
    }

    if (p.status !== "Available" || Number(p.stock) < 1) {
      setMsg("এই Product বর্তমানে Available নেই");
      return;
    }

    try {
      await api.post("/cart", { product: p._id, quantity: 1 });
      setMsg("Cart-এ যোগ হয়েছে");
    } catch (e) {
      setMsg(e.response?.data?.message || "সমস্যা হয়েছে");
    }
  }

  async function wish() {
    if (!user) {
      setMsg("আগে Login করুন");
      return;
    }

    try {
      await api.post("/wishlist", { product: p._id });
      setMsg("Wishlist আপডেট হয়েছে");
    } catch (e) {
      setMsg(e.response?.data?.message || "সমস্যা হয়েছে");
    }
  }

  function buyNow() {
    if (!user) {
      setMsg("Order করতে আগে Login করুন");
      return;
    }

    if (String(p.seller?._id || p.seller) === String(user._id)) {
      setMsg("নিজের Product নিজে Order করতে পারবেন না");
      return;
    }

    if (p.status !== "Available" || Number(p.stock) < 1) {
      setMsg("এই Product বর্তমানে Available নেই");
      return;
    }

    nav(`/checkout/${p._id}`);
  }

  if (loading || !p) {
    return <main className="p-10 text-center">{msg || "লোড হচ্ছে..."}</main>;
  }

  return (
    <main className="max-w-5xl mx-auto p-4 py-10 grid md:grid-cols-2 gap-8">
      <div>
        <div className="bg-white rounded-2xl h-80 flex items-center justify-center overflow-hidden">
          {p.images?.[0] ? (
            <img src={p.images[0]} alt={p.productName} className="max-h-full max-w-full object-contain" />
          ) : (
            <BookOpen size={70} className="text-slate-300" />
          )}
        </div>

        {p.images?.length > 1 && (
          <div className="grid grid-cols-4 gap-2 mt-3">
            {p.images.slice(1).map((img, index) => (
              <img key={index} src={img} alt={`${p.productName} ${index + 2}`} className="w-full h-20 object-cover rounded-lg border" />
            ))}
          </div>
        )}
      </div>

      <div>
        <p className="text-indigo-600">{p.category?.name} · {p.condition}</p>
        <h1 className="text-3xl font-bold mt-2">{p.productName}</h1>
        <p className="text-3xl font-bold mt-5">৳{p.price}</p>

        <p className="mt-2 text-sm font-semibold text-green-700">
          Available Stock: {p.stock ?? 1} টি
        </p>

        <p className="mt-5 text-slate-600 whitespace-pre-wrap">{p.description}</p>

        <p className="mt-4 text-sm">
          বিক্রেতা: {p.seller?.fullName || "Student"} · {p.location}
        </p>

        <div className="flex flex-wrap gap-3 mt-7">
          <button
            onClick={add}
            disabled={p.status !== "Available" || Number(p.stock) < 1}
            className="bg-indigo-600 text-white rounded-xl px-5 py-3 disabled:opacity-50"
          >
            Cart-এ যোগ করুন
          </button>

          <button
            onClick={buyNow}
            disabled={p.status !== "Available" || Number(p.stock) < 1}
            className="bg-green-600 text-white rounded-xl px-5 py-3 disabled:opacity-50"
          >
            Order Now
          </button>

          <button onClick={wish} className="border rounded-xl px-4">
            <Heart />
          </button>
        </div>

        <p className="mt-3 text-green-700">{msg}</p>
      </div>
    </main>
  );
}

// ================= SINGLE PRODUCT CHECKOUT =================

function Checkout({ user }) {
  const { id } = useParams();
  const nav = useNavigate();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState("1");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get(`/products/${id}`)
      .then((r) => setProduct(r.data))
      .catch(() => setMessage("Product পাওয়া যায়নি"));
  }, [id]);

  async function placeOrder(e) {
    e.preventDefault();
    setMessage("");

    if (!user) {
      nav("/login");
      return;
    }

    if (!phone.trim() || !address.trim()) {
      setMessage("Phone ও Address পূরণ করুন");
      return;
    }

    if (!product) return;

    const qty = Number(quantity);

    if (!Number.isInteger(qty) || qty < 1 || qty > Number(product.stock)) {
      setMessage("সঠিক Quantity নির্বাচন করুন");
      return;
    }

    if (product.status !== "Available" || Number(product.stock) < 1) {
      setMessage("এই Product বর্তমানে Available নেই");
      return;
    }

    try {
      setLoading(true);

      const r = await api.post("/orders", {
        productId: id,
        quantity: qty,
        shippingAddress: address,
        phone,
        paymentMethod,
      });

      nav("/my-orders", {
        state: { success: r.data.message },
      });
    } catch (e) {
      setMessage(e.response?.data?.message || "Order করা যায়নি");
    } finally {
      setLoading(false);
    }
  }

  if (!user) {
    return (
      <div className="p-10 text-center">
        Order করতে Login করুন।
        <Link to="/login" className="text-indigo-600 ml-2">Login</Link>
      </div>
    );
  }

  if (!product) {
    return <p className="p-10 text-center">{message || "লোড হচ্ছে..."}</p>;
  }

  const total = Number(product.price) * Number(quantity || 0);

  return (
    <main className="max-w-3xl mx-auto p-4 py-10">
      <form onSubmit={placeOrder} className="bg-white border rounded-2xl p-6 space-y-5">
        <h1 className="text-2xl font-bold">Checkout</h1>

        <div className="flex gap-4 border rounded-xl p-4">
          {product.images?.[0] && (
            <img src={product.images[0]} alt={product.productName} className="w-24 h-24 object-cover rounded-lg" />
          )}

          <div>
            <h2 className="font-bold">{product.productName}</h2>
            <p>Price: ৳{product.price}</p>
            <p>Available Stock: {product.stock}</p>
          </div>
        </div>

        <div>
          <label className="block font-semibold mb-2">Quantity</label>
          <input
            type="number"
            min="1"
            max={product.stock}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="w-full border rounded-lg p-3"
            required
          />
        </div>

        <div>
          <label className="block font-semibold mb-2">Phone Number</label>
          <input
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="আপনার ফোন নম্বর"
            className="w-full border rounded-lg p-3"
          />
        </div>

        <div>
          <label className="block font-semibold mb-2">Delivery Address</label>
          <textarea
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="আপনার সম্পূর্ণ ঠিকানা লিখুন"
            rows="3"
            className="w-full border rounded-lg p-3"
          />
        </div>

        <div>
          <label className="block font-semibold mb-2">Payment Method</label>
          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            className="w-full border rounded-lg p-3"
          >
            <option value="Cash on Delivery">Cash on Delivery</option>
            <option value="Manual">Manual</option>
          </select>
        </div>

        <div className="bg-indigo-50 rounded-xl p-4">
          <p>Product Price: ৳{product.price}</p>
          <p>Quantity: {quantity}</p>
          <p className="font-bold text-xl mt-2">Total: ৳{total}</p>
        </div>

        <button
          disabled={loading || Number(product.stock) < 1 || product.status !== "Available"}
          className="w-full bg-indigo-600 text-white rounded-lg p-3 disabled:opacity-50"
        >
          {loading ? "Order হচ্ছে..." : "Place Order"}
        </button>

        <p className="text-red-600 text-sm">{message}</p>
      </form>
    </main>
  );
}

// ================= MY ORDERS =================

function MyOrders({ socket }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [liveMessage, setLiveMessage] = useState("");
  const location = useLocation();

  async function loadOrders(isRefresh = false) {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const r = await api.get("/orders/my-orders");
      const orderList = Array.isArray(r.data)
        ? r.data
        : r.data?.orders || [];

      setOrders(orderList);
    } catch (e) {
      setError(e.response?.data?.message || "Order লোড করা যায়নি");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    if (!socket) return;

    function handleOrderUpdate(data) {
      if (!data?.orderId || !data?.orderStatus) return;

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          String(order._id) === String(data.orderId)
            ? { ...order, orderStatus: data.orderStatus }
            : order
        )
      );

      const messages = {
        Confirmed: "আপনার Order Admin Confirm করেছেন!",
        Shipped: "আপনার Product পাঠানো হয়েছে!",
        Delivered: "আপনার Order Delivered হয়েছে!",
        Cancelled: "আপনার Order Cancel করা হয়েছে!",
      };

      setLiveMessage(
        messages[data.orderStatus] ||
        `Order Status পরিবর্তন হয়েছে: ${data.orderStatus}`
      );
    }

    socket.on("orderStatusUpdated", handleOrderUpdate);

    return () => {
      socket.off("orderStatusUpdated", handleOrderUpdate);
    };
  }, [socket]);

  const steps = [
    { status: "Pending", title: "Order Received", description: "আপনার Order সফলভাবে জমা হয়েছে।" },
    { status: "Confirmed", title: "Order Confirmed", description: "আপনার Order Confirm করা হয়েছে।" },
    { status: "Shipped", title: "Order Shipped", description: "আপনার Product পাঠানো হয়েছে।" },
    { status: "Delivered", title: "Order Delivered", description: "আপনার কাছে Product পৌঁছে দেওয়া হয়েছে।" },
  ];

  function getStatusIndex(status) {
    return steps.findIndex((step) => step.status === status);
  }

  function statusStyle(status) {
    const styles = {
      Pending: "bg-yellow-100 text-yellow-800",
      Confirmed: "bg-green-100 text-green-700",
      Shipped: "bg-blue-100 text-blue-700",
      Delivered: "bg-emerald-100 text-emerald-700",
      Cancelled: "bg-red-100 text-red-700",
    };

    return styles[status] || "bg-slate-100 text-slate-700";
  }

  function statusMessage(status) {
    const messages = {
      Pending: "আপনার Order Confirmation-এর অপেক্ষায় আছে।",
      Confirmed: "আপনার Order Confirm হয়েছে। এখন Delivery-এর প্রস্তুতি চলছে।",
      Shipped: "আপনার Product পাঠানো হয়েছে। Delivery-এর জন্য অপেক্ষা করুন।",
      Delivered: "আপনার Order সফলভাবে Delivered হয়েছে।",
      Cancelled: "আপনার Order বাতিল করা হয়েছে।",
    };

    return messages[status] || "Order Status পাওয়া যায়নি।";
  }

  function formatDate(date) {
    if (!date) return "তথ্য পাওয়া যায়নি";
    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) return "তথ্য পাওয়া যায়নি";

    return parsedDate.toLocaleString("en-BD", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  if (loading) {
    return <div className="p-10 text-center">Order লোড হচ্ছে...</div>;
  }

  return (
    <main className="max-w-4xl mx-auto p-4 py-10">
      {location.state?.success && (
        <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl p-4 mb-5">
          <CheckCircle className="inline mr-2" size={18} />
          {location.state.success}
        </div>
      )}

      {liveMessage && (
        <div className="fixed top-20 right-4 z-50 max-w-sm w-[calc(100%-2rem)] bg-green-600 text-white shadow-xl rounded-xl p-4 flex items-start gap-3">
          <Bell size={22} className="shrink-0 mt-1" />
          <div className="flex-1">
            <p className="font-bold">Live Order Notification</p>
            <p className="text-sm mt-1">{liveMessage}</p>
          </div>
          <button onClick={() => setLiveMessage("")}>
            <X size={18} />
          </button>
        </div>
      )}

      <div className="flex flex-wrap justify-between items-center gap-3 mb-7">
        <div>
          <h1 className="text-3xl font-bold">My Orders</h1>
          <p className="text-slate-500 text-sm mt-1">
            আপনার সকল Order এবং Delivery Tracking দেখুন।
          </p>
          <p className="text-xs text-green-700 mt-2">
            <span className="inline-block w-2 h-2 rounded-full bg-green-500 mr-1" />
            Live Order Tracking
          </p>
        </div>

        <button
          onClick={() => loadOrders(true)}
          disabled={refreshing}
          className="border border-indigo-300 text-indigo-700 rounded-lg px-4 py-2 hover:bg-indigo-50 disabled:opacity-50 flex items-center gap-2"
        >
          <RefreshCw size={16} />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-5">
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="bg-white border rounded-2xl p-10 text-center">
          <ShoppingBag size={55} className="mx-auto text-slate-300 mb-4" />
          <h2 className="text-xl font-bold">এখনো কোনো Order করেননি।</h2>
          <p className="text-slate-500 mt-2">আপনার পছন্দের Product Order করুন।</p>
          <Link to="/" className="inline-block mt-5 bg-indigo-600 text-white px-5 py-3 rounded-lg">
            Product দেখুন
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const currentStatus = order.orderStatus || "Pending";
            const currentIndex = getStatusIndex(currentStatus);
            const isCancelled = currentStatus === "Cancelled";

            return (
              <div key={order._id} className="bg-white border rounded-2xl overflow-hidden shadow-sm">
                <div className="p-5 bg-slate-50 border-b">
                  <div className="flex flex-wrap justify-between gap-3">
                    <div>
                      <p className="font-bold text-lg">
                        Order #{String(order._id).slice(-8).toUpperCase()}
                      </p>
                      <p className="text-sm text-slate-500 mt-1">
                        Order Date: {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <span className={`inline-block px-3 py-2 rounded-full text-sm font-bold h-fit ${statusStyle(currentStatus)}`}>
                      {currentStatus}
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <h3 className="font-bold text-lg mb-5">
                    <Truck size={19} className="inline mr-2" />
                    Order Tracking
                  </h3>

                  {isCancelled ? (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-5">
                      <div className="flex items-center gap-3">
                        <XCircle size={35} className="text-red-600" />
                        <div>
                          <p className="font-bold text-red-700">Order Cancelled</p>
                          <p className="text-sm text-red-600 mt-1">
                            {statusMessage(currentStatus)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      {steps.map((step, index) => {
                        const completed = currentIndex >= index;
                        const active = currentIndex === index;

                        return (
                          <div key={step.status} className="flex gap-4">
                            <div className="flex flex-col items-center">
                              <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm ${
                                completed ? "bg-green-600 text-white" : "bg-slate-200 text-slate-500"
                              }`}>
                                {completed ? <CheckCircle size={20} /> : index + 1}
                              </div>
                              {index !== steps.length - 1 && (
                                <div className={`w-1 h-10 ${
                                  currentIndex > index ? "bg-green-500" : "bg-slate-200"
                                }`} />
                              )}
                            </div>

                            <div className="pb-3">
                              <p className={`font-bold ${completed ? "text-green-700" : "text-slate-400"}`}>
                                {step.title}
                                {active && (
                                  <span className="ml-2 text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                                    Current Status
                                  </span>
                                )}
                              </p>
                              <p className="text-sm text-slate-500 mt-1">
                                {step.description}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className={`mt-4 rounded-xl p-4 ${isCancelled ? "bg-red-50" : "bg-indigo-50"}`}>
                    <p className={`font-semibold ${isCancelled ? "text-red-700" : "text-indigo-700"}`}>
                      Current Order Status
                    </p>
                    <p className={`text-sm mt-1 ${isCancelled ? "text-red-600" : "text-indigo-600"}`}>
                      {statusMessage(currentStatus)}
                    </p>
                  </div>
                </div>

                <div className="border-t p-5">
                  <h3 className="font-bold text-lg mb-4">Order Products</h3>
                  <div className="space-y-4">
                    {order.products?.map((item, index) => (
                      <div key={item._id || index} className="flex flex-wrap items-center gap-4">
                        {item.image ? (
                          <img src={item.image} alt={item.productName} className="w-20 h-20 object-cover rounded-xl border" />
                        ) : (
                          <div className="w-20 h-20 bg-slate-100 rounded-xl flex items-center justify-center">
                            <BookOpen className="text-slate-400" />
                          </div>
                        )}

                        <div className="flex-1 min-w-0">
                          <p className="font-semibold">
                            {item.productName || item.product?.productName || "Product"}
                          </p>
                          <p className="text-sm text-slate-500 mt-1">
                            Quantity: {item.quantity}
                          </p>
                          <p className="text-sm mt-1">
                            ৳{item.unitPrice} × {item.quantity}
                          </p>
                        </div>

                        <p className="font-bold">
                          ৳{Number(item.unitPrice || 0) * Number(item.quantity || 0)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t p-5 bg-slate-50">
                  <h3 className="font-bold text-lg mb-4">Delivery Information</h3>
                  <div className="grid sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-slate-500">
                        <Phone size={15} className="inline mr-1" /> Phone Number
                      </p>
                      <p className="font-semibold mt-1">{order.phone || "তথ্য নেই"}</p>
                    </div>

                    <div>
                      <p className="text-slate-500">Payment Method</p>
                      <p className="font-semibold mt-1">{order.paymentMethod || "তথ্য নেই"}</p>
                    </div>

                    <div className="sm:col-span-2">
                      <p className="text-slate-500">
                        <MapPin size={15} className="inline mr-1" /> Delivery Address
                      </p>
                      <p className="font-semibold mt-1">{order.shippingAddress || "তথ্য নেই"}</p>
                    </div>
                  </div>

                  <div className="border-t mt-5 pt-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Subtotal</span>
                      <span>৳{order.subtotal ?? "—"}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Delivery Charge</span>
                      <span>৳{order.deliveryCharge ?? "—"}</span>
                    </div>
                    <div className="flex justify-between items-center pt-2">
                      <span className="font-bold text-lg">Total Amount</span>
                      <span className="font-black text-2xl text-indigo-700">
                        ৳{order.totalAmount}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}

// ================= LOGIN / REGISTER =================

function Auth({ setUser }) {
  const [isReg, setIsReg] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    university: "",
    department: "",
  });
  const [error, setError] = useState("");
  const nav = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setError("");

    try {
      const r = await api.post(`/auth/${isReg ? "register" : "login"}`, form);

      localStorage.setItem("sm_token", r.data.token);
      setUser(r.data.user);

      nav(r.data.user?.role === "admin" ? "/admin" : "/");
    } catch (e) {
      setError(e.response?.data?.message || "Login/Register ব্যর্থ");
    }
  }

  return (
    <main className="max-w-md mx-auto p-4 py-12">
      <form onSubmit={submit} className="bg-white border rounded-2xl p-7 space-y-4">
        <h1 className="text-2xl font-bold">
          {isReg ? "Student Registration" : "Welcome back"}
        </h1>

        {isReg && (
          <input
            required
            placeholder="পূর্ণ নাম"
            className="w-full border rounded-lg p-3"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          />
        )}

        <input
          required
          type="email"
          placeholder="Email"
          className="w-full border rounded-lg p-3"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />

        <input
          required
          minLength="8"
          type="password"
          placeholder="Password (কমপক্ষে ৮ অক্ষর)"
          className="w-full border rounded-lg p-3"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />

        {isReg && (
          <>
            <input
              placeholder="University"
              className="w-full border rounded-lg p-3"
              value={form.university}
              onChange={(e) => setForm({ ...form, university: e.target.value })}
            />
            <input
              placeholder="Department"
              className="w-full border rounded-lg p-3"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
            />
          </>
        )}

        <button className="w-full bg-indigo-600 text-white p-3 rounded-lg">
          {isReg ? "Register" : "Login"}
        </button>

        <p className="text-red-600 text-sm">{error}</p>

        <button
          type="button"
          onClick={() => setIsReg(!isReg)}
          className="text-indigo-700 text-sm"
        >
          {isReg ? "আগে account আছে? Login" : "নতুন account তৈরি করুন"}
        </button>
      </form>
    </main>
  );
}

// ================= SELL PRODUCT =================

function Sell({ user }) {
  const [form, setForm] = useState({
    productName: "",
    description: "",
    category: "",
    price: "",
    stock: "1",
    condition: "Used",
    location: "Dhaka",
  });

  const [cats, setCats] = useState([]);
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get("/categories")
      .then((r) => {
        setCats(Array.isArray(r.data) ? r.data : r.data.categories || []);
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    const urls = images.map((file) => URL.createObjectURL(file));
    setPreviews(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [images]);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleImageChange(e) {
    const selected = Array.from(e.target.files || []);

    if (selected.length > 5) {
      setMessage("সর্বোচ্চ ৫টি ছবি Upload করতে পারবেন");
      e.target.value = "";
      return;
    }

    const invalid = selected.find(
      (file) => !file.type.startsWith("image/") || file.size > 5 * 1024 * 1024
    );

    if (invalid) {
      setMessage("প্রতিটি ছবি Image হতে হবে এবং ৫ MB-এর বেশি হওয়া যাবে না");
      e.target.value = "";
      return;
    }

    setMessage("");
    setImages(selected);
  }

  function removeImage(index) {
    setImages((prev) => prev.filter((_, i) => i !== index));
  }

  async function submit(e) {
    e.preventDefault();
    setMessage("");

    if (images.length === 0) {
      setMessage("Product-এর অন্তত একটি ছবি Upload করুন");
      return;
    }

    const stockNumber = Number(form.stock);
    if (!Number.isInteger(stockNumber) || stockNumber < 1) {
      setMessage("সঠিক Quantity লিখুন");
      return;
    }

    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => data.append(key, value));
    images.forEach((image) => data.append("images", image));

    try {
      setLoading(true);
      await api.post("/products", data);

      setMessage("পণ্য সফলভাবে প্রকাশিত হয়েছে!");
      setForm({
        productName: "",
        description: "",
        category: "",
        price: "",
        stock: "1",
        condition: "Used",
        location: "Dhaka",
      });
      setImages([]);
    } catch (e) {
      setMessage(e.response?.data?.message || "পণ্য প্রকাশ করা যায়নি");
    } finally {
      setLoading(false);
    }
  }

  if (!user) {
    return (
      <div className="p-12 text-center">
        পণ্য বিক্রি করতে <Link className="text-indigo-600" to="/login">Login</Link> করুন।
      </div>
    );
  }

  return (
    <main className="max-w-xl mx-auto p-4 py-10">
      <form onSubmit={submit} className="bg-white border rounded-2xl p-6 space-y-4">
        <h1 className="text-2xl font-bold">নতুন পণ্য বিক্রি করুন</h1>

        <input required name="productName" value={form.productName} onChange={handleChange} className="w-full border p-3 rounded" placeholder="পণ্যের নাম" />

        <textarea required name="description" value={form.description} onChange={handleChange} className="w-full border p-3 rounded" placeholder="পণ্যের বিস্তারিত লিখুন" rows="4" />

        <select required name="category" value={form.category} onChange={handleChange} className="w-full border p-3 rounded">
          <option value="">Category বাছাই করুন</option>
          {cats.map((c) => <option value={c._id} key={c._id}>{c.name}</option>)}
        </select>

        <div>
          <label className="block font-semibold mb-2">Product Price (৳)</label>
          <input required type="number" min="0" step="0.01" name="price" value={form.price} onChange={handleChange} className="w-full border p-3 rounded" placeholder="পণ্যের দাম লিখুন" />
        </div>

        <div>
          <label className="block font-semibold mb-2">Available Quantity (Stock)</label>
          <input required type="number" min="1" step="1" name="stock" value={form.stock} onChange={handleChange} className="w-full border p-3 rounded" placeholder="কতটি Product বিক্রি করবেন?" />
        </div>

        <select name="condition" value={form.condition} onChange={handleChange} className="w-full border p-3 rounded">
          <option value="Used">Used</option>
          <option value="New">New</option>
        </select>

        <input name="location" value={form.location} onChange={handleChange} className="w-full border p-3 rounded" placeholder="Location" />

        <div className="border-2 border-dashed border-indigo-300 rounded-xl p-5">
          <label className="block font-semibold mb-3">Product-এর ছবি Upload করুন</label>
          <input type="file" accept="image/*" multiple onChange={handleImageChange} className="w-full text-sm" />
          <p className="text-xs text-slate-500 mt-2">সর্বোচ্চ ৫টি ছবি, প্রতিটি সর্বোচ্চ ৫ MB</p>

          {previews.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
              {previews.map((src, index) => (
                <div key={src} className="relative h-32 border rounded-lg overflow-hidden">
                  <img src={src} alt={`Product preview ${index + 1}`} className="w-full h-full object-cover" />
                  <button type="button" onClick={() => removeImage(index)} className="absolute top-1 right-1 bg-red-600 text-white rounded-lg px-2 py-1 text-xs">
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button disabled={loading} className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg p-3 w-full">
          {loading ? "Uploading..." : "Publish Product"}
        </button>

        <p className="text-sm text-center text-green-700">{message}</p>
      </form>
    </main>
  );
}

// ================= CART =================

function Cart() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const nav = useNavigate();

  async function loadCart() {
    try {
      const r = await api.get("/cart");
      setData(r.data);
      setError("");
    } catch (e) {
      setError(e.response?.data?.message || "Cart লোড করা যায়নি");
    }
  }

  useEffect(() => {
    if (localStorage.getItem("sm_token")) loadCart();
  }, []);

  async function remove(item) {
    try {
      await api.patch(`/cart/${item._id}`, { quantity: 0 });
      await loadCart();
    } catch (e) {
      setError(e.response?.data?.message || "Product Remove করা যায়নি");
    }
  }

  if (!localStorage.getItem("sm_token")) {
    return (
      <p className="p-12 text-center">
        Cart দেখতে Login করুন. <Link to="/login" className="text-indigo-600">Login</Link>
      </p>
    );
  }

  const items = data?.items || [];
  const total = items.reduce(
    (sum, item) => sum + Number(item.product?.price || 0) * Number(item.quantity || 0),
    0
  );

  return (
    <main className="max-w-4xl mx-auto p-5 py-10">
      <h1 className="text-2xl font-bold mb-5">আপনার Cart</h1>

      {error && <p className="text-red-600 mb-3">{error}</p>}

      {items.length > 0 ? (
        <>
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item._id} className="bg-white border rounded-xl p-4 flex flex-wrap justify-between items-center gap-3">
                <div className="flex items-center gap-3">
                  {item.product?.images?.[0] && (
                    <img src={item.product.images[0]} alt={item.product.productName} className="w-16 h-16 object-cover rounded-lg" />
                  )}

                  <div>
                    <p className="font-semibold">{item.product?.productName || "Product"}</p>
                    <p className="text-sm text-slate-500">
                      ৳{item.product?.price} × {item.quantity}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-bold">
                    ৳{Number(item.product?.price || 0) * item.quantity}
                  </span>

                  <button onClick={() => remove(item)} className="text-red-600">
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-indigo-50 rounded-xl p-5 mt-6">
            <div className="flex justify-between font-bold text-xl">
              <span>Total Amount</span>
              <span>৳{total}</span>
            </div>

            <button
              onClick={() => nav("/cart-checkout")}
              className="w-full bg-indigo-600 text-white rounded-xl p-3 mt-5 font-semibold hover:bg-indigo-700"
            >
              Proceed to Checkout
            </button>
          </div>
        </>
      ) : (
        <div className="bg-white border rounded-xl p-10 text-center">
          <ShoppingCart size={45} className="mx-auto text-slate-300 mb-4" />
          <h2 className="font-bold text-xl">আপনার Cart খালি</h2>
          <Link to="/" className="inline-block mt-5 bg-indigo-600 text-white px-5 py-3 rounded-lg">
            Product দেখুন
          </Link>
        </div>
      )}
    </main>
  );
}

// ================= CART CHECKOUT =================

function CartCheckout({ user }) {
  const nav = useNavigate();

  const [items, setItems] = useState([]);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;

    api.get("/cart")
      .then((r) => setItems(r.data?.items || []))
      .catch((e) => setMessage(e.response?.data?.message || "Cart লোড করা যায়নি"));
  }, [user]);

  const total = items.reduce(
    (sum, item) => sum + Number(item.product?.price || 0) * Number(item.quantity || 0),
    0
  );

  async function placeOrder(e) {
    e.preventDefault();
    setMessage("");

    if (!user) {
      nav("/login");
      return;
    }

    if (!items.length) {
      setMessage("আপনার Cart খালি");
      return;
    }

    if (!phone.trim() || !address.trim()) {
      setMessage("Phone ও Address পূরণ করুন");
      return;
    }

    const invalidItem = items.find((item) => {
      const product = item.product;

      return (
        !product ||
        product.status !== "Available" ||
        Number(item.quantity) < 1 ||
        Number(item.quantity) > Number(product.stock) ||
        String(product.seller?._id || product.seller) === String(user._id)
      );
    });

    if (invalidItem) {
      setMessage("Cart-এ কোনো Product Available নেই, Stock কম, অথবা নিজের Product রয়েছে। Cart ঠিক করুন।");
      return;
    }

    try {
      setLoading(true);

      let successCount = 0;

      for (const item of items) {
        await api.post("/orders", {
          productId: item.product._id,
          quantity: Number(item.quantity),
          shippingAddress: address.trim(),
          phone: phone.trim(),
          paymentMethod,
        });

        successCount++;

        await api.patch(`/cart/${item._id}`, { quantity: 0 });
      }

      nav("/my-orders", {
        state: {
          success: `${successCount} টি Product-এর Order সফলভাবে জমা হয়েছে। Admin Confirmation-এর অপেক্ষায় থাকুন।`,
        },
      });
    } catch (e) {
      setMessage(
        e.response?.data?.message ||
        "কিছু Order সফল হয়েছে, কিন্তু পরের Order-এ সমস্যা হয়েছে। My Orders ও Cart পরীক্ষা করুন।"
      );
    } finally {
      setLoading(false);
    }
  }

  if (!user) {
    return (
      <div className="p-10 text-center">
        Checkout করতে <Link to="/login" className="text-indigo-600">Login</Link> করুন।
      </div>
    );
  }

  return (
    <main className="max-w-3xl mx-auto p-4 py-10">
      <form onSubmit={placeOrder} className="bg-white border rounded-2xl p-6 space-y-5">
        <h1 className="text-2xl font-bold">Cart Checkout</h1>

        <div className="space-y-3">
          <h2 className="font-bold">আপনার Products</h2>

          {items.map((item) => (
            <div key={item._id} className="flex justify-between gap-3 border rounded-lg p-3">
              <div>
                <p className="font-semibold">{item.product?.productName || "Product"}</p>
                <p className="text-sm text-slate-500">
                  ৳{item.product?.price} × {item.quantity}
                </p>
              </div>

              <p className="font-bold">
                ৳{Number(item.product?.price || 0) * item.quantity}
              </p>
            </div>
          ))}
        </div>

        <div>
          <label className="block font-semibold mb-2">Phone Number</label>
          <input
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="আপনার ফোন নম্বর"
            className="w-full border rounded-lg p-3"
          />
        </div>

        <div>
          <label className="block font-semibold mb-2">Delivery Address</label>
          <textarea
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="আপনার সম্পূর্ণ ঠিকানা লিখুন"
            rows="3"
            className="w-full border rounded-lg p-3"
          />
        </div>

        <div>
          <label className="block font-semibold mb-2">Payment Method</label>
          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            className="w-full border rounded-lg p-3"
          >
            <option value="Cash on Delivery">Cash on Delivery</option>
            <option value="Manual">Manual</option>
          </select>
        </div>

        <div className="bg-indigo-50 rounded-xl p-4">
          <p className="font-bold text-xl">Total Amount: ৳{total}</p>
          <p className="text-sm text-slate-500 mt-1">
            মোট {items.length} টি আলাদা Order তৈরি হবে।
          </p>
        </div>

        <button
          disabled={loading || items.length === 0}
          className="w-full bg-indigo-600 text-white rounded-lg p-3 disabled:opacity-50"
        >
          {loading ? "Order হচ্ছে..." : "Confirm & Place Orders"}
        </button>

        {message && <p className="text-red-600 text-sm">{message}</p>}

        <Link to="/cart" className="block text-center text-indigo-600">
          Back to Cart
        </Link>
      </form>
    </main>
  );
}

// ================= WISHLIST =================

function Wishlist() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!localStorage.getItem("sm_token")) {
      setError("Wishlist দেখতে Login করুন।");
      return;
    }

    api.get("/wishlist")
      .then((r) => setData(r.data))
      .catch((e) => setError(e.response?.data?.message || "Wishlist লোড করা যায়নি"));
  }, []);

  return (
    <main className="max-w-5xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Wishlist</h1>

      {error && (
        <p className="text-red-600">
          {error} <Link to="/login" className="underline">Login</Link>
        </p>
      )}

      <div className="grid md:grid-cols-3 gap-4">
        {data?.products?.map((p) => (
          <Link className="bg-white p-4 rounded-xl border" to={`/product/${p._id}`} key={p._id}>
            {p.productName} · ৳{p.price}
          </Link>
        ))}
      </div>

      {data && (!data.products || data.products.length === 0) && (
        <p>আপনার Wishlist খালি।</p>
      )}
    </main>
  );
}

// ================= MAIN APP =================

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [socket, setSocket] = useState(null);
  const [socketConnected, setSocketConnected] = useState(false);

  useEffect(() => {
    if (localStorage.getItem("sm_token")) {
      api.get("/auth/me")
        .then((r) => setUser(r.data.user || r.data))
        .catch(() => {
          localStorage.removeItem("sm_token");
          setUser(null);
        })
        .finally(() => setAuthLoading(false));
    } else {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("sm_token");

    if (!user || !token) {
      setSocket(null);
      setSocketConnected(false);
      return;
    }

    const newSocket = io(SOCKET_URL, {
      auth: { token },
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });

    newSocket.on("connect", () => setSocketConnected(true));
    newSocket.on("disconnect", () => setSocketConnected(false));
    newSocket.on("connect_error", () => setSocketConnected(false));

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
      setSocket(null);
      setSocketConnected(false);
    };
  }, [user]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <>
      <Header user={user} setUser={setUser} />

      {user && (
        <div className="max-w-6xl mx-auto px-4 pt-2">
          <p className={`text-xs flex items-center gap-2 ${
            socketConnected ? "text-green-700" : "text-orange-600"
          }`}>
            <span className={`w-2 h-2 rounded-full ${
              socketConnected ? "bg-green-500" : "bg-orange-500"
            }`} />
            {socketConnected ? "Live Connection Connected" : "Connecting Live Connection..."}
          </p>
        </div>
      )}

      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/product/:id" element={<ProductPage user={user} />} />

        <Route path="/checkout/:id" element={<Checkout user={user} />} />

        <Route
          path="/cart-checkout"
          element={<CartCheckout user={user} />}
        />

        <Route
          path="/my-orders"
          element={
            user ? (
              <MyOrders socket={socket} />
            ) : (
              <div className="p-12 text-center">
                My Orders দেখতে Login করুন।
                <Link to="/login" className="text-indigo-600 ml-2">Login</Link>
              </div>
            )
          }
        />

        <Route path="/login" element={<Auth setUser={setUser} />} />
        <Route path="/sell" element={<Sell user={user} />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/seller-dashboard" element={<SellerDashboard user={user} />} />
        <Route path="/admin" element={<Admin user={user} />} />

        <Route path="*" element={<div className="p-12 text-center">Page not found</div>} />
      </Routes>

      <footer className="text-center text-slate-500 text-sm py-8">
        © Student Marketplace · Built for students
      </footer>
    </>
  );
}
