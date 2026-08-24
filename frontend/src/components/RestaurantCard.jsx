import React from 'react';

const RestaurantCard = ({ name, cuisine, rating, isOpen, onSelect }) => {
    return (
        <div className={`restaurant-card ${isOpen ? 'status-open' : 'status-closed'}`}>
            <div className="card-header">
                <h3 className="restaurant-title">{name}</h3>
                <span className={`status-badge ${isOpen ? 'badge-open' : 'badge-closed'}`}>
                    {isOpen ? 'Open Now' : 'Closed'}
                </span>
            </div>
            <div className="card-body">
                <p className="restaurant-info">
                    <strong>Cuisine:</strong> {cuisine}
                </p>
                <p className="restaurant-info">
                    <strong>Rating:</strong> ⭐ {rating ? Number(rating).toFixed(1) : 'N/A'} / 5.0
                </p>
            </div>
            {onSelect && (
                <div className="card-footer">
                    <button
                        className="btn btn-secondary"
                        disabled={!isOpen}
                        onClick={() => onSelect(name)}
                    >
                        {isOpen ? 'Order From Here' : 'Currently Unavailable'}
                    </button>
                </div>
            )}
        </div>
    );
};

export default RestaurantCard;
