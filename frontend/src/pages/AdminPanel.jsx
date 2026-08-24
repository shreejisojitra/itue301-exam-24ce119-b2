import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const AdminPanel = () => {
    const { token } = useContext(AuthContext);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchAllOrders();
    }, []);

    const fetchAllOrders = async () => {
        setLoading(true);
        setError(null);
        try {
            // Fetch all orders across platform
            const res = await axios.get('http://localhost:5000/api/v1/orders?all=true', {
                headers: token ? { Authorization: `Bearer ${token}` } : {}
            });
            if (res.data.success) {
                setOrders(res.data.data);
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch admin orders. Please ensure you are logged in.');
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (orderId, newStatus) => {
        setMessage(null);
        setError(null);
        try {
            const res = await axios.patch(
                `http://localhost:5000/api/v1/orders/${orderId}/status`,
                { status: newStatus },
                { headers: token ? { Authorization: `Bearer ${token}` } : {} }
            );
            if (res.data.success) {
                setMessage(`Updated Order ${orderId.substring(0, 8)}... status to "${newStatus}"`);
                fetchAllOrders();
            }
        } catch (err) {
            setError(err.response?.data?.message || err.response?.data?.error || 'Failed to update order status.');
        }
    };

    return (
        <div className="page admin-panel">
            <div className="page-header">
                <h1>⚙️ QuickBite Admin Panel</h1>
                <p>Lazy-loaded management dashboard for restaurant orders (React.lazy + Suspense)</p>
            </div>

            {message && <div className="success-alert">{message}</div>}
            {error && <div className="error-alert">{error}</div>}

            {loading ? (
                <div className="loading-state">
                    <div className="spinner"></div>
                    <p>Loading Admin Dashboard orders...</p>
                </div>
            ) : (
                <div className="admin-content">
                    <div className="admin-stats">
                        <div className="stat-card">
                            <h3>Total Orders</h3>
                            <p className="stat-value">{orders.length}</p>
                        </div>
                        <div className="stat-card">
                            <h3>Pending</h3>
                            <p className="stat-value">{orders.filter(o => o.status === 'pending').length}</p>
                        </div>
                        <div className="stat-card">
                            <h3>Delivered</h3>
                            <p className="stat-value">{orders.filter(o => o.status === 'delivered').length}</p>
                        </div>
                    </div>

                    <h2 className="section-title">All System Orders</h2>
                    <div className="orders-table-wrapper">
                        <table className="orders-table">
                            <thead>
                                <tr>
                                    <th>Order ID</th>
                                    <th>Customer</th>
                                    <th>Restaurant</th>
                                    <th>Items</th>
                                    <th>Total</th>
                                    <th>Current Status</th>
                                    <th>Update Status (PATCH /api/v1/orders/:id/status)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map((o) => (
                                    <tr key={o._id}>
                                        <td><code>{o._id}</code></td>
                                        <td>
                                            <strong>{o.customerId?.name || 'Customer'}</strong><br />
                                            <small>{o.customerId?.email}</small>
                                        </td>
                                        <td>
                                            {o.restaurantId?.name || 'Restaurant'}<br />
                                            <small>({o.restaurantId?.cuisine})</small>
                                        </td>
                                        <td>{Array.isArray(o.items) ? o.items.join(', ') : o.items}</td>
                                        <td>₹{o.totalAmount}</td>
                                        <td>
                                            <span className={`status-pill pill-${o.status}`}>
                                                {o.status}
                                            </span>
                                        </td>
                                        <td>
                                            <select
                                                value={o.status}
                                                onChange={(e) => handleStatusChange(o._id, e.target.value)}
                                                className="status-select"
                                            >
                                                <option value="pending">pending</option>
                                                <option value="preparing">preparing</option>
                                                <option value="out-for-delivery">out-for-delivery</option>
                                                <option value="delivered">delivered</option>
                                                <option value="cancelled">cancelled</option>
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminPanel;
