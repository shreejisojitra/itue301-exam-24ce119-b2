import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
    const { customer, isAuthenticated, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <nav className="navbar">
            <div className="nav-brand">
                <Link to="/">🍔 QuickBite</Link>
            </div>

            <div className="nav-links">
                <Link to="/" className="nav-item">Home</Link>
                <Link to="/restaurants" className="nav-item">Restaurants</Link>
                <Link to="/order" className="nav-item">
                    Order {isAuthenticated ? '' : '🔒'}
                </Link>
                <Link to="/admin" className="nav-item nav-admin">Admin Panel</Link>
            </div>

            <div className="nav-user">
                {isAuthenticated ? (
                    <div className="user-profile">
                        <span className="user-name">👤 {customer?.name || customer?.email}</span>
                        <button onClick={handleLogout} className="btn btn-outline btn-sm">Logout</button>
                    </div>
                ) : (
                    <Link to="/" className="btn btn-primary btn-sm">Login Required</Link>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
