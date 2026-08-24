import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';

const HomePage = () => {
    const { customer, isAuthenticated, login } = useContext(AuthContext);
    const [email, setEmail] = useState('shreeji@example.com');
    const [name, setName] = useState('Shreeji Sojitra');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const response = await axios.post('http://localhost:5000/api/v1/auth/login', {
                email,
                name
            });
            if (response.data.success) {
                login(response.data.customer, response.data.token);
                navigate('/restaurants');
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Login failed. Ensure backend server is running on port 5000.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page home-page">
            <div className="hero-banner">
                <h1>Welcome to <span className="highlight">QuickBite</span></h1>
                <p className="hero-subtitle">Fast, fresh food delivered straight to your door.</p>
                <div className="hero-actions">
                    <Link to="/restaurants" className="btn btn-primary btn-lg">Browse Restaurants</Link>
                    <Link to="/order" className="btn btn-secondary btn-lg">Place Order</Link>
                </div>
            </div>

            <div className="home-content">
                <div className="auth-card">
                    <h2>{isAuthenticated ? 'Authenticated Account' : 'Customer Quick Login'}</h2>

                    {isAuthenticated ? (
                        <div className="auth-success-box">
                            <p className="status-badge badge-open">LoggedIn Active</p>
                            <p>Logged in as: <strong>{customer?.name}</strong> ({customer?.email})</p>
                            <p>Customer ID: <code>{customer?._id}</code></p>
                            <div className="flex-gap">
                                <Link to="/order" className="btn btn-primary">Go to Order Page</Link>
                                <Link to="/restaurants" className="btn btn-secondary">Browse Menu</Link>
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={handleLogin} className="login-form">
                            {error && <div className="error-alert">{error}</div>}
                            <div className="form-group">
                                <label>Customer Name</label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Enter your name"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Customer Email</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Enter your email"
                                    required
                                />
                            </div>
                            <button type="submit" className="btn btn-primary full-width" disabled={loading}>
                                {loading ? 'Authenticating...' : 'Login / Register to Order'}
                            </button>
                        </form>
                    )}
                </div>

                <div className="features-grid">
                    <div className="feature-card">
                        <h3>🍕 Top Restaurants</h3>
                        <p>Explore curated list of local restaurants and cuisines.</p>
                    </div>
                    <div className="feature-card">
                        <h3>⚡ Rapid Delivery</h3>
                        <p>Track your orders in real-time with instant updates.</p>
                    </div>
                    <div className="feature-card">
                        <h3>🔒 Safe & Secure</h3>
                        <p>Token-authenticated order system protecting customer privacy.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HomePage;
