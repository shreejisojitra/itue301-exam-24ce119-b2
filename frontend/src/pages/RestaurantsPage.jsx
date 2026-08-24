import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import RestaurantCard from '../components/RestaurantCard';

const RestaurantsPage = () => {
    const [restaurants, setRestaurants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const fetchRestaurants = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await axios.get('http://localhost:5000/api/v1/restaurants');
                if (response.data.success) {
                    setRestaurants(response.data.data);
                } else {
                    setError('Failed to load restaurant data.');
                }
            } catch (err) {
                setError(err.response?.data?.error || err.message || 'Error fetching restaurant list from backend');
            } finally {
                setLoading(false);
            }
        };

        fetchRestaurants();
    }, []);

    // Client-side search filtering by name or cuisine without triggering a new API request (Task 4 requirement)
    const filteredRestaurants = restaurants.filter((r) => {
        const query = searchQuery.toLowerCase();
        const matchesName = r.name && r.name.toLowerCase().includes(query);
        const matchesCuisine = r.cuisine && r.cuisine.toLowerCase().includes(query);
        return matchesName || matchesCuisine;
    });

    const handleSelectRestaurant = (restaurantName) => {
        navigate('/order', { state: { selectedRestaurant: restaurantName } });
    };

    return (
        <div className="page restaurants-page">
            <div className="page-header">
                <h1>Explore Restaurants</h1>
                <p>Discover top-rated dining options around you</p>
            </div>

            <div className="search-bar-container">
                <input
                    type="text"
                    className="search-input"
                    placeholder="🔍 Search restaurants by name or cuisine..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                    <button className="clear-search-btn" onClick={() => setSearchQuery('')}>
                        ✕ Clear
                    </button>
                )}
            </div>

            {/* Task 4: State Handling (loading, error, data) */}
            {loading && (
                <div className="loading-state">
                    <div className="spinner"></div>
                    <p>Loading fresh restaurants list from QuickBite API...</p>
                </div>
            )}

            {error && (
                <div className="error-alert">
                    <p><strong>Error:</strong> {error}</p>
                    <p className="hint-text">Make sure backend server is running on http://localhost:5000</p>
                </div>
            )}

            {!loading && !error && (
                <div className="restaurants-content">
                    <div className="results-count">
                        Showing {filteredRestaurants.length} of {restaurants.length} restaurants
                    </div>

                    {filteredRestaurants.length === 0 ? (
                        <div className="no-results">
                            <p>No restaurants match your search query "{searchQuery}".</p>
                        </div>
                    ) : (
                        <div className="restaurants-grid">
                            {filteredRestaurants.map((res) => (
                                <RestaurantCard
                                    key={res._id || res.name}
                                    name={res.name}
                                    cuisine={res.cuisine}
                                    rating={res.rating}
                                    isOpen={res.isOpen}
                                    onSelect={handleSelectRestaurant}
                                />
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default RestaurantsPage;
