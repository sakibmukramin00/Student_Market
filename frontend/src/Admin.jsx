
import { useEffect, useState, useCallback } from "react";

import {
  LayoutDashboard,
  Package,
  Users,
  ShoppingBag,
  Flag,
  Trash2,
  Ban,
  CheckCircle,
  RefreshCw,
  XCircle,
  Truck,
  Eye,
  X,
  Clock,
  MapPin,
  Phone,
  CreditCard
} from "lucide-react";

import api from "./api";

export default function Admin({ user }) {
  const [tab, setTab] = useState("dashboard");

  const [stats, setStats] = useState({});
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [reports, setReports] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingOrder, setUpdatingOrder] = useState("");

  // ================= LOAD ADMIN DATA =================

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [s, p, u, o, r] = await Promise.all([
        api.get("/admin/stats"),
        api.get("/admin/products"),
        api.get("/admin/users"),
        api.get("/orders/admin/all"),
        api.get("/admin/reports")
      ]);

      setStats(s.data || {});

      setProducts(
        Array.isArray(p.data)
          ? p.data
          : p.data?.products || []
      );

      setUsers(
        Array.isArray(u.data)
          ? u.data
          : u.data?.users || []
      );

      setOrders(
        Array.isArray(o.data)
          ? o.data
          : o.data?.orders || []
      );

      setReports(
        Array.isArray(r.data)
          ? r.data
          : r.data?.reports || []
      );

    } catch (e) {
      setError(
        e.response?.data?.message ||
        "Admin Data Load করা যায়নি"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === "admin") {
      loadData();
    }
  }, [user, loadData]);

  // ================= DELETE PRODUCT =================

  async function deleteProduct(id) {
    if (!window.confirm("এই Product Delete করতে চান?")) {
      return;
    }

    try {
      await api.delete(`/admin/products/${id}`);

      setProducts(old =>
        old.filter(p => p._id !== id)
      );

      setStats(old => ({
        ...old,
        products: Math.max(0, (old.products || 0) - 1)
      }));

      alert("Product Delete হয়েছে");

    } catch (e) {
      alert(
        e.response?.data?.message ||
        "Product Delete করা যায়নি"
      );
    }
  }

  // ================= BLOCK / UNBLOCK USER =================

  async function toggleBlock(id) {
    try {
      const r = await api.patch(
        `/admin/users/${id}/block`
      );

      setUsers(old =>
        old.map(u =>
          u._id === id
            ? { ...u, isBlocked: r.data.isBlocked }
            : u
        )
      );

      alert(
        r.data.message ||
        (r.data.isBlocked
          ? "User Blocked হয়েছে"
          : "User Unblocked হয়েছে")
      );

    } catch (e) {
      alert(
        e.response?.data?.message ||
        "User Status পরিবর্তন করা যায়নি"
      );
    }
  }

  // ================= ORDER STATUS COLOR =================

  function statusColor(status) {
    const colors = {
      Pending: "bg-yellow-100 text-yellow-800",
      Confirmed: "bg-blue-100 text-blue-800",
      Shipped: "bg-purple-100 text-purple-800",
      Delivered: "bg-green-100 text-green-800",
      Cancelled: "bg-red-100 text-red-800"
    };

    return colors[status] ||
      "bg-slate-100 text-slate-700";
  }

  // ================= UPDATE ORDER STATUS =================

  async function changeStatus(id, orderStatus) {
    const labels = {
      Confirmed: "এই Order Confirm করতে চান?",
      Cancelled: "এই Order Reject করতে চান?",
      Shipped: "এই Order Shipped করতে চান?",
      Delivered: "এই Order Delivered করতে চান?"
    };

    if (
      !window.confirm(
        labels[orderStatus] ||
        "Order Status পরিবর্তন করবেন?"
      )
    ) {
      return;
    }

    setUpdatingOrder(id);

    try {
      const r = await api.put(
        `/orders/admin/${id}/status`,
        { orderStatus }
      );

      const updatedOrder = r.data.order;

      setOrders(old =>
        old.map(o =>
          o._id === id
            ? { ...o, ...updatedOrder }
            : o
        )
      );

      setSelectedOrder(old =>
        old?._id === id
          ? { ...old, ...updatedOrder }
          : old
      );

      alert(
        r.data.message ||
        "Order Status Updated"
      );

    } catch (e) {
      alert(
        e.response?.data?.message ||
        "Order Status Update Failed"
      );
    } finally {
      setUpdatingOrder("");
    }
  }

  // ================= ACCESS CONTROL =================

  if (!user) {
    return (
      <div className="p-10 text-center">
        Admin Dashboard দেখতে Login করুন।
      </div>
    );
  }

  if (user.role !== "admin") {
    return (
      <div className="p-10 text-center text-red-600 font-bold">
        Access Denied - Admin Only
      </div>
    );
  }

  // ================= MENU =================

  const menu = [
    ["dashboard", "Dashboard", LayoutDashboard],
    ["products", "Products", Package],
    ["users", "Users", Users],
    ["orders", "Orders", ShoppingBag],
    ["reports", "Reports", Flag]
  ];

  const pendingCount = orders.filter(
    o => o.orderStatus === "Pending"
  ).length;

  const confirmedCount = orders.filter(
    o => o.orderStatus === "Confirmed"
  ).length;

  const shippedCount = orders.filter(
    o => o.orderStatus === "Shipped"
  ).length;

  const deliveredCount = orders.filter(
    o => o.orderStatus === "Delivered"
  ).length;

  // ================= DASHBOARD CARDS =================

  const cardData = [
    ["Total Students", stats.users ?? users.length, Users],
    ["Total Products", stats.products ?? products.length, Package],
    ["Total Orders", orders.length, ShoppingBag],
    ["Pending Orders", pendingCount, Clock],
    ["Total Reports", stats.reports ?? reports.length, Flag]
  ];

  // ================= ORDER ACTIONS =================

  function renderOrderActions(o) {
    const busy = updatingOrder === o._id;

    return (
      <div className="flex flex-wrap gap-2 mt-4 border-t pt-3">

        <button
          onClick={() => setSelectedOrder(o)}
          className="flex items-center gap-2 px-3 py-2 rounded-lg border hover:bg-slate-100"
        >
          <Eye size={16} />
          Details
        </button>

        {o.orderStatus === "Pending" && (
          <>
            <button
              disabled={busy}
              onClick={() =>
                changeStatus(o._id, "Confirmed")
              }
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 disabled:opacity-50"
            >
              <CheckCircle size={17} />
              {busy ? "Updating..." : "Confirm Order"}
            </button>

            <button
              disabled={busy}
              onClick={() =>
                changeStatus(o._id, "Cancelled")
              }
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
            >
              <XCircle size={17} />
              Reject Order
            </button>
          </>
        )}

        {o.orderStatus === "Confirmed" && (
          <button
            disabled={busy}
            onClick={() =>
              changeStatus(o._id, "Shipped")
            }
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Truck size={17} />
            Mark as Shipped
          </button>
        )}

        {o.orderStatus === "Shipped" && (
          <button
            disabled={busy}
            onClick={() =>
              changeStatus(o._id, "Delivered")
            }
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-700 text-white hover:bg-green-800 disabled:opacity-50"
          >
            <CheckCircle size={17} />
            Mark as Delivered
          </button>
        )}

        {o.orderStatus === "Delivered" && (
          <span className="flex items-center gap-2 px-3 py-2 rounded-lg bg-green-100 text-green-700 font-semibold">
            <CheckCircle size={17} />
            Order Completed
          </span>
        )}

        {o.orderStatus === "Cancelled" && (
          <span className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-100 text-red-700 font-semibold">
            <XCircle size={17} />
            Order Rejected
          </span>
        )}

      </div>
    );
  }

  // ================= MAIN UI =================

  return (
    <main className="max-w-7xl mx-auto p-4 py-8">

      {/* HEADER */}

      <div className="mb-7 flex flex-wrap justify-between items-center gap-3">
        <div>
          <h1 className="text-3xl font-bold">
            Admin Dashboard
          </h1>

          <p className="text-slate-500 mt-1">
            Welcome, {user.fullName}
          </p>
        </div>

        <button
          onClick={loadData}
          disabled={loading}
          className="flex items-center gap-2 border rounded-lg px-4 py-2 hover:bg-slate-100 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* NAVIGATION */}

      <div className="flex flex-wrap gap-2 mb-7">
        {menu.map(([id, label, Icon]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-3 rounded-lg ${
              tab === id
                ? "bg-indigo-600 text-white"
                : "bg-white border hover:bg-slate-100"
            }`}
          >
            <Icon size={18} />
            {label}

            {id === "orders" && pendingCount > 0 && (
              <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                {pendingCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ERROR */}

      {error && (
        <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-4">
          {error}

          <button
            onClick={loadData}
            className="ml-3 underline font-semibold"
          >
            Try Again
          </button>
        </div>
      )}

      {/* LOADING */}

      {loading ? (
        <div className="p-12 text-center">
          <RefreshCw
            className="animate-spin mx-auto mb-3"
            size={30}
          />
          Loading Admin Data...
        </div>
      ) : (
        <>

          {/* ================= DASHBOARD ================= */}

          {tab === "dashboard" && (
            <section>

              <h2 className="text-xl font-bold mb-5">
                Dashboard Overview
              </h2>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">

                {cardData.map(([name, value, Icon]) => (
                  <div
                    key={name}
                    className="bg-white border rounded-xl p-6 shadow-sm"
                  >
                    <Icon
                      className="text-indigo-600"
                      size={30}
                    />

                    <p className="text-slate-500 mt-4">
                      {name}
                    </p>

                    <h3 className="text-3xl font-bold mt-1">
                      {value ?? 0}
                    </h3>
                  </div>
                ))}

              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">

                <div className="bg-yellow-50 border border-yellow-200 p-5 rounded-xl">
                  <p className="text-yellow-700">
                    Pending
                  </p>
                  <h3 className="text-2xl font-bold">
                    {pendingCount}
                  </h3>
                </div>

                <div className="bg-blue-50 border border-blue-200 p-5 rounded-xl">
                  <p className="text-blue-700">
                    Confirmed
                  </p>
                  <h3 className="text-2xl font-bold">
                    {confirmedCount}
                  </h3>
                </div>

                <div className="bg-purple-50 border border-purple-200 p-5 rounded-xl">
                  <p className="text-purple-700">
                    Shipped
                  </p>
                  <h3 className="text-2xl font-bold">
                    {shippedCount}
                  </h3>
                </div>

                <div className="bg-green-50 border border-green-200 p-5 rounded-xl">
                  <p className="text-green-700">
                    Delivered
                  </p>
                  <h3 className="text-2xl font-bold">
                    {deliveredCount}
                  </h3>
                </div>

              </div>

            </section>
          )}

          {/* ================= PRODUCTS ================= */}

          {tab === "products" && (
            <section>

              <h2 className="text-xl font-bold mb-4">
                Product Management
              </h2>

              <div className="bg-white border rounded-xl overflow-x-auto">

                <table className="w-full text-sm text-left">

                  <thead className="bg-slate-100">
                    <tr>
                      <th className="p-3">Product</th>
                      <th className="p-3">Seller</th>
                      <th className="p-3">Price</th>
                      <th className="p-3">Stock</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {products.map(p => (
                      <tr key={p._id} className="border-t">

                        <td className="p-3 font-medium">
                          {p.productName}
                        </td>

                        <td className="p-3">
                          {p.seller?.fullName || "Unknown"}
                        </td>

                        <td className="p-3">
                          ৳{p.price}
                        </td>

                        <td className="p-3">
                          {p.stock ?? 0}
                        </td>

                        <td className="p-3">
                          {p.status}
                        </td>

                        <td className="p-3">
                          <button
                            onClick={() => deleteProduct(p._id)}
                            className="text-red-600 hover:text-red-800"
                            title="Delete Product"
                          >
                            <Trash2 size={18} />
                          </button>
                        </td>

                      </tr>
                    ))}
                  </tbody>

                </table>

                {!products.length && (
                  <p className="p-5 text-center text-slate-500">
                    No products found.
                  </p>
                )}

              </div>

            </section>
          )}

          {/* ================= USERS ================= */}

          {tab === "users" && (
            <section>

              <h2 className="text-xl font-bold mb-4">
                User Management
              </h2>

              <div className="bg-white border rounded-xl overflow-x-auto">

                <table className="w-full text-sm text-left">

                  <thead className="bg-slate-100">
                    <tr>
                      <th className="p-3">Name</th>
                      <th className="p-3">Email</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {users.map(u => (
                      <tr key={u._id} className="border-t">

                        <td className="p-3">
                          {u.fullName}
                        </td>

                        <td className="p-3">
                          {u.email}
                        </td>

                        <td className="p-3">
                          <span className={
                            u.isBlocked
                              ? "text-red-600 font-semibold"
                              : "text-green-600 font-semibold"
                          }>
                            {u.isBlocked ? "Blocked" : "Active"}
                          </span>
                        </td>

                        <td className="p-3">
                          <button
                            onClick={() => toggleBlock(u._id)}
                            className="text-indigo-600"
                            title={u.isBlocked ? "Unblock" : "Block"}
                          >
                            {u.isBlocked
                              ? <CheckCircle size={18} />
                              : <Ban size={18} />
                            }
                          </button>
                        </td>

                      </tr>
                    ))}
                  </tbody>

                </table>

                {!users.length && (
                  <p className="p-5 text-center text-slate-500">
                    No students found.
                  </p>
                )}

              </div>

            </section>
          )}

          {/* ================= ORDERS ================= */}

          {tab === "orders" && (
            <section>

              <div className="flex flex-wrap justify-between items-center gap-3 mb-5">

                <div>
                  <h2 className="text-xl font-bold">
                    Order Management
                  </h2>

                  <p className="text-sm text-slate-500 mt-1">
                    Total: {orders.length} |
                    Pending: {pendingCount}
                  </p>
                </div>

                <button
                  onClick={loadData}
                  className="flex items-center gap-2 border rounded-lg px-3 py-2 hover:bg-slate-100"
                >
                  <RefreshCw size={16} />
                  Refresh Orders
                </button>

              </div>

              {/* ORDER LIST */}

              <div className="space-y-4">

                {orders.map(o => (
                  <div
                    key={o._id}
                    className="bg-white border rounded-xl p-4 shadow-sm"
                  >

                    {/* ORDER HEADER */}

                    <div className="flex flex-wrap justify-between gap-3">

                      <div>
                        <p className="font-bold">
                          Order #{o._id.slice(-7)}
                        </p>

                        <p className="text-sm text-slate-500 mt-1">
                          {new Date(o.createdAt).toLocaleString()}
                        </p>
                      </div>

                      <span className={`px-3 py-1 rounded-full text-sm font-semibold h-fit ${statusColor(o.orderStatus)}`}>
                        {o.orderStatus}
                      </span>

                    </div>

                    {/* BUYER / SELLER / PRICE */}

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4 text-sm">

                      <div>
                        <p className="text-slate-500">
                          Buyer
                        </p>

                        <p className="font-semibold">
                          {o.buyer?.fullName || "Unknown"}
                        </p>

                        <p>{o.buyer?.email || ""}</p>
                      </div>

                      <div>
                        <p className="text-slate-500">
                          Seller
                        </p>

                        <p className="font-semibold">
                          {o.seller?.fullName || "Unknown"}
                        </p>

                        <p>{o.seller?.email || ""}</p>
                      </div>

                      <div>
                        <p className="text-slate-500">
                          Total Amount
                        </p>

                        <p className="font-bold text-xl text-indigo-600">
                          ৳{o.totalAmount}
                        </p>
                      </div>

                    </div>

                    {/* PRODUCTS */}

                    <div className="mt-4 border-t pt-3">

                      <p className="font-semibold mb-3">
                        Ordered Products
                      </p>

                      {o.products?.map((item, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-3 text-sm mb-3"
                        >

                          {item.image && (
                            <img
                              src={item.image}
                              alt={item.productName}
                              className="w-14 h-14 object-cover rounded-lg border"
                            />
                          )}

                          <div>
                            <p className="font-medium">
                              {item.productName}
                            </p>

                            <p className="text-slate-500">
                              Quantity: {item.quantity} × ৳{item.unitPrice}
                            </p>
                          </div>

                        </div>
                      ))}

                    </div>

                    {/* SHIPPING INFORMATION */}

                    <div className="mt-3 grid sm:grid-cols-2 gap-3 text-sm">

                      <div className="flex gap-2">
                        <Phone
                          size={17}
                          className="text-slate-500 shrink-0"
                        />
                        <span>{o.phone || "Not provided"}</span>
                      </div>

                      <div className="flex gap-2">
                        <CreditCard
                          size={17}
                          className="text-slate-500 shrink-0"
                        />
                        <span>
                          {o.paymentMethod || "N/A"}
                          {" "}
                          ({o.paymentStatus || "Unpaid"})
                        </span>
                      </div>

                      <div className="sm:col-span-2 flex gap-2">
                        <MapPin
                          size={17}
                          className="text-slate-500 shrink-0"
                        />

                        <span>
                          {o.shippingAddress || "Address not provided"}
                        </span>
                      </div>

                    </div>

                    {/* ORDER ACTIONS */}

                    {renderOrderActions(o)}

                  </div>
                ))}

                {!orders.length && (
                  <div className="bg-white border rounded-xl p-10 text-center text-slate-500">
                    <ShoppingBag
                      size={40}
                      className="mx-auto mb-3 opacity-40"
                    />

                    No orders found.
                  </div>
                )}

              </div>

              {/* ORDER DETAILS MODAL */}

              {selectedOrder && (
                <div
                  className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
                  onClick={() => setSelectedOrder(null)}
                >

                  <div
                    className="bg-white rounded-xl p-6 max-w-lg w-full max-h-[85vh] overflow-y-auto"
                    onClick={e => e.stopPropagation()}
                  >

                    <div className="flex justify-between items-center mb-5">

                      <h3 className="text-xl font-bold">
                        Order Details
                      </h3>

                      <button
                        onClick={() => setSelectedOrder(null)}
                        className="text-slate-500 hover:text-red-600"
                      >
                        <X size={24} />
                      </button>

                    </div>

                    <div className="space-y-3 text-sm">

                      <p>
                        <b>Order ID:</b> {selectedOrder._id}
                      </p>

                      <p>
                        <b>Buyer:</b>{" "}
                        {selectedOrder.buyer?.fullName || "Unknown"}
                      </p>

                      <p>
                        <b>Buyer Email:</b>{" "}
                        {selectedOrder.buyer?.email || "N/A"}
                      </p>

                      <p>
                        <b>Seller:</b>{" "}
                        {selectedOrder.seller?.fullName || "Unknown"}
                      </p>

                      <p>
                        <b>Phone:</b> {selectedOrder.phone}
                      </p>

                      <p>
                        <b>Address:</b> {selectedOrder.shippingAddress}
                      </p>

                      <p>
                        <b>Payment:</b> {selectedOrder.paymentMethod}
                      </p>

                      <p>
                        <b>Payment Status:</b>{" "}
                        {selectedOrder.paymentStatus || "Unpaid"}
                      </p>

                      <div>
                        <b>Order Status:</b>{" "}
                        <span className={`px-2 py-1 rounded ${statusColor(selectedOrder.orderStatus)}`}>
                          {selectedOrder.orderStatus}
                        </span>
                      </div>

                      <div className="border-t pt-3">
                        <b>Products:</b>

                        {selectedOrder.products?.map((item, index) => (
                          <div
                            key={index}
                            className="mt-3 flex items-center gap-3"
                          >

                            {item.image && (
                              <img
                                src={item.image}
                                alt={item.productName}
                                className="w-12 h-12 rounded object-cover"
                              />
                            )}

                            <div>
                              <p>{item.productName}</p>
                              <p className="text-slate-500">
                                {item.quantity} × ৳{item.unitPrice}
                              </p>
                            </div>

                          </div>
                        ))}
                      </div>

                      <div className="border-t pt-3 space-y-1">

                        <p>
                          Subtotal: ৳{selectedOrder.subtotal || 0}
                        </p>

                        <p>
                          Delivery: ৳{selectedOrder.deliveryCharge || 0}
                        </p>

                        <p className="font-bold text-lg text-indigo-600">
                          Total: ৳{selectedOrder.totalAmount}
                        </p>

                      </div>

                    </div>

                    <button
                      onClick={() => setSelectedOrder(null)}
                      className="mt-6 bg-slate-900 text-white px-5 py-2 rounded-lg hover:bg-slate-700"
                    >
                      Close
                    </button>

                  </div>

                </div>
              )}

            </section>
          )}

          {/* ================= REPORTS ================= */}

          {tab === "reports" && (
            <section>

              <h2 className="text-xl font-bold mb-4">
                Report Management
              </h2>

              <div className="bg-white border rounded-xl overflow-x-auto">

                <table className="w-full text-sm text-left">

                  <thead className="bg-slate-100">
                    <tr>
                      <th className="p-3">Reporter</th>
                      <th className="p-3">Product</th>
                      <th className="p-3">Reason</th>
                      <th className="p-3">Date</th>
                    </tr>
                  </thead>

                  <tbody>

                    {reports.map(r => (
                      <tr key={r._id} className="border-t">

                        <td className="p-3">
                          {r.reporter?.fullName || "Unknown"}
                        </td>

                        <td className="p-3">
                          {r.product?.productName || "Unknown"}
                        </td>

                        <td className="p-3">
                          {r.reason || r.message || "—"}
                        </td>

                        <td className="p-3">
                          {r.createdAt
                            ? new Date(r.createdAt).toLocaleDateString()
                            : "N/A"}
                        </td>

                      </tr>
                    ))}

                  </tbody>

                </table>

                {!reports.length && (
                  <p className="p-5 text-center text-slate-500">
                    No reports found.
                  </p>
                )}

              </div>

            </section>
          )}

        </>
      )}

    </main>
  );
}
