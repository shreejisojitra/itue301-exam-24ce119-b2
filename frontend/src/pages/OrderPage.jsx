import React, { useState, useEffect, useContext } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const OrderPage = () => {
    const { customer, token } = useContext(AuthContext);
    const location = useLocation();

    // Task 2 requirement: useState to manage form data, live updates on page
    const [restaurants, setRestaurants] = useState([]);
    const [selectedRestaurantId, setSelectedRestaurantId] = useState('');
    const [itemName, setItemName] = useState('Special Burger Box');
    const [quantity, setQuantity] = useState(1);
    const [itemPrice, setItemPrice] = useState(250);
    const [deliveryAddress, setDeliveryAddress] = useState(customer?.address || '123 Main Campus Road');

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(null);
    const [error, setError] = useState(null);

    // Calculate live total amount using state values (meaningful use of state)
    const calculatedTotal = Number(quantity) * Number(itemPrice);

    useEffect(() => {
        // Fetch available restaurants for the dropdown selector
        const fetchRestaurants = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/v1/restaurants');
                if (res.data.success) {
                    const list = res.data.data;
                    setRestaurants(list);
                    if (location.state?.selectedRestaurant) {
                        const found = list.find(r => r.name === location.state.selectedRestaurant);
                        if (found) setSelectedRestaurantId(found._id);
                    } else if (list.length > 0) {
                        setSelectedRestaurantId(list[0]._id);
                    }
                }
            } catch (err) {
                console.error('Error loading restaurants dropdown:', err);
            }
        };

        fetchRestaurants();
        fetchOrders();
    }, [location.state]);

    const fetchOrders = async () => {
        if (!token) return;
        try {
            const response = await axios.get('http://localhost:5000/api/v1/orders', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.data.success) {
                setOrders(response.data.data);
            }
        } catch (err) {
            console.error('Error fetching customer orders:', err);
        }
    };

    const handleOrderSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);
        setError(null);

        if (!selectedRestaurantId) {
            setError('Please select a restaurant');
            setLoading(false);
            return;
        }

        try {
            const orderPayload = {
                restaurantId: selectedRestaurantId,
                items: [`${quantity}x ${itemName}`],
                totalAmount: calculatedTotal,
                deliveryAddress
            };

            const response = await axios.post('http://localhost:5000/api/v1/orders', orderPayload, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.data.success) {
                setMessage('🎉 Order placed successfully! (Status: 201 Created)');
                fetchOrders(); // Refresh order history list
            }
        } catch (err) {
            setError(err.response?.data?.message || err.response?.data?.error || 'Failed to place order.');
        } finally {
            setLoading(false);
        }
    };

    const getSelectedRestaurantName = () => {
        const found = restaurants.find(r => r._id === selectedRestaurantId);
        return found ? `${found.name} (${found.cuisine})` : 'None';
    };

    return (
        <div className="page order-page">
            <div className="page-header">
                <h1>Place Your Order</h1>
                <p>Order delicious meals online with instant tracking</p>
            </div>

            <div className="order-grid">
                {/* Order Form Card */}
                <div className="order-form-card">
                    <h2>Create New Order</h2>
                    {message && <div className="success-alert">{message}</div>}
                    {error && <div className="error-alert">{error}</div>}

                    <form onSubmit={handleOrderSubmit}>
                        <div className="form-group">
                            <label>Select Restaurant</label>
                            <select
                                value={selectedRestaurantId}
                                onChange={(e) => setSelectedRestaurantId(e.target.value)}
                                required
                            >
                                {restaurants.map((res) => (
                                    <option key={res._id} value={res._id} disabled={!res.isOpen}>
                                        {res.name} - {res.cuisine} {!res.isOpen ? '(Closed)' : ''}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Item Name</label>
                            <input
                                type="text"
                                value={itemName}
                                onChange={(e) => setItemName(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Quantity</label>
                                <input
                                    type="number"
                                    min="1"
                                    max="20"
                                    value={quantity}
                                    onChange={(e) => setQuantity(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Price per unit (₹)</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={itemPrice}
                                    onChange={(e) => setItemPrice(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Delivery Address</label>
                            <textarea
                                value={deliveryAddress}
                                onChange={(e) => setDeliveryAddress(e.target.value)}
                                rows="2"
                                required
                            ></textarea>
                        </div>

                        <button type="submit" className="btn btn-primary full-width" disabled={loading}>
                            {loading ? 'Submitting Order...' : `Confirm Order (₹${calculatedTotal})`}
                        </button>
                    </form>
                </div>

                {/* Task 2 Requirement: Live state preview display */}
                <div className="live-preview-card">
                    <h2>Live Order Summary</h2>
                    <p className="preview-subtitle">Updates dynamically as you edit the form state:</p>

                    <div className="preview-details">
                        <p><strong>Customer:</strong> {customer?.name} ({customer?.email})</p>
                        <p><strong>Restaurant:</strong> {getSelectedRestaurantName()}</p>
                        <p><strong>Item Selected:</strong> {itemName}</p>
                        <p><strong>Quantity:</strong> {quantity} unit(s)</p>
                        <p><strong>Delivery Address:</strong> {deliveryAddress || 'Not specified'}</p>
                        <div className="total-badge">
                            <strong>Total Amount: ₹{calculatedTotal}</strong>
                        </div>
                    </div>
                </div>
            </div>

            {/* Customer Order History populated with customerId and restaurantId */}
            <div className="order-history-section">
                <h2>Your Order History ({orders.length})</h2>
                {orders.length === 0 ? (
                    <p className="no-orders">No previous orders found for your account.</p>
                ) : (
                    <div className="orders-table-wrapper">
                        <table className="orders-table">
                            <thead>
                                <tr>
                                    <th>Order ID</th>
                                    <th>Restaurant</th>
                                    <th>Items</th>
                                    <th>Total Amount</th>
                                    <th>Status</th>
                                    <th>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map((o) => (
                                    <tr key={o._id}>
                                        <td><code>{o._id}</code></td>
                                        <td>{o.restaurantId?.name || 'N/A'} ({o.restaurantId?.cuisine})</td>
                                        <td>{Array.isArray(o.items) ? o.items.join(', ') : o.items}</td>
                                        <td>₹{o.totalAmount}</td>
                                        <td>
                                            <span className={`status-pill pill-${o.status}`}>
                                                {o.status}
                                            </span>
                                        </td>
                                        <td>{new Date(o.createdAt).toLocaleString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OrderPage;
