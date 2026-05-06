import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

function SingleProducts({ item, onClose, similarProducts, onSelectSimilar }) {
    const [popupProduct, setPopupProduct] = useState(null);
    const [cartItems, setCartItems] = useState(() => JSON.parse(localStorage.getItem("cartItems")) || []);
    const [activeTab, setActiveTab] = useState('description');
    const [popupActiveTab, setPopupActiveTab] = useState('description');

    // Sync to localStorage whenever cartItems changes in this component
    useEffect(() => {
        localStorage.setItem("cartItems", JSON.stringify(cartItems));
    }, [cartItems]);

    const handleAddToCart = (productToAdd) => {
        const itemIndex = cartItems.findIndex((cartItem) => cartItem.id === productToAdd.id);
        const currentQty = itemIndex > -1 ? cartItems[itemIndex].quantity : 0;

        if (currentQty >= productToAdd.stock) {
            toast.warning(`Only ${productToAdd.stock} items in stock!`, { position: "top-right", autoClose: 2000 });
            return;
        }

        if (itemIndex > -1) {
            const updatedCart = [...cartItems];
            updatedCart[itemIndex].quantity = (updatedCart[itemIndex].quantity || 1) + 1;
            setCartItems(updatedCart);
            toast.success("Product quantity updated in cart!", {
                position: "top-right",
                autoClose: 2000,
            });
        } else {
            setCartItems([...cartItems, { ...productToAdd, quantity: 1 }]);
            toast.success("Product added to cart!", {
                position: "top-right",
                autoClose: 2000,
            });
        }
    };

    const updateCartQuantity = (product, delta) => {
        const itemIndex = cartItems.findIndex(c => c.id === product.id);
        const currentQty = itemIndex > -1 ? cartItems[itemIndex].quantity : 0;

        if (delta > 0 && currentQty >= product.stock) {
            toast.warning(`Only ${product.stock} items in stock!`, { position: "top-right", autoClose: 2000 });
            return;
        }

        if (itemIndex === -1 && delta > 0) {
            setCartItems([...cartItems, { ...product, quantity: 2 }]);
            return;
        }

        const updatedCart = cartItems.map(cartItem => {
            if (cartItem.id === product.id) {
                const newQty = (cartItem.quantity || 1) + delta;
                return { ...cartItem, quantity: Math.max(1, newQty) };
            }
            return cartItem;
        });

        setCartItems(updatedCart);
    };

    const getProductQuantity = (productId) => {
        const cartItem = cartItems.find(c => c.id === productId);
        return cartItem ? cartItem.quantity : 1;
    };

    return (
        <div className="single-product">
            <div className="single-product-header">
                <button className="back-btn" onClick={onClose}>← Back to Products</button>
            </div>
            <div className="single-product-content">
                <img src={item.thumbnail} alt={item.title} />
                <div className="product-info">
                    <h1>{item.title}</h1>
                    <p className="category-badge">{item.category}</p>

                    <div className="product-tabs">
                        <button className={`tab-btn ${activeTab === 'description' ? 'active' : ''}`} onClick={() => setActiveTab('description')}>Description</button>
                        <button className={`tab-btn ${activeTab === 'price' ? 'active' : ''}`} onClick={() => setActiveTab('price')}>Price</button>
                        <button className={`tab-btn ${activeTab === 'stock' ? 'active' : ''}`} onClick={() => setActiveTab('stock')}>Stock</button>
                    </div>

                    <div className="tab-content">
                        {activeTab === 'description' && <p className="description">{item.description}</p>}
                        {activeTab === 'price' && <p className="price">Price: ${item.price}</p>}
                        {activeTab === 'stock' && <p className="stock" style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#4b5563', margin: '20px 0' }}>Total Stock: {item.stock}</p>}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginTop: '10px', flexWrap: 'wrap' }}>
                        <button
                            className="add-to-cart-btn"
                            onClick={() => handleAddToCart(item)}
                        >
                            Add to Cart
                        </button>
                        <div className="quantity-controls">
                            <button className="qty-btn" onClick={() => updateCartQuantity(item, -1)}>-</button>
                            <span className="qty-value">{getProductQuantity(item.id)}</span>
                            <button
                                className="qty-btn"
                                onClick={() => updateCartQuantity(item, 1)}
                                disabled={getProductQuantity(item.id) >= item.stock}
                                style={{ opacity: getProductQuantity(item.id) >= item.stock ? 0.5 : 1, cursor: getProductQuantity(item.id) >= item.stock ? 'not-allowed' : 'pointer' }}
                            >
                                +
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {similarProducts && similarProducts.length > 0 && (
                <div className="similar-products-section">
                    <h3>Similar Products</h3>
                    <div className="similar-products-grid">
                        {similarProducts.map((similar) => (
                            <div key={`set1-${similar.id}`} className="similar-product-card">
                                <img
                                    src={similar.thumbnail}
                                    alt={similar.title}
                                    onClick={() => {
                                        setPopupProduct(similar);
                                        setPopupActiveTab('description');
                                    }}
                                    style={{ cursor: 'pointer' }}
                                />
                                <h4
                                    onClick={() => {
                                        setPopupProduct(similar);
                                        setPopupActiveTab('description');
                                    }}
                                    style={{ cursor: 'pointer' }}
                                    title={similar.title}
                                >
                                    {similar.title}
                                </h4>
                                <p className="price">${similar.price}</p>
                                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', width: '100%' }}>
                                    <button className="view-btn" onClick={() => {
                                        setPopupProduct(similar);
                                        setPopupActiveTab('description');
                                    }} style={{ flex: 1 }}>View</button>
                                    <button
                                        className="icon-btn"
                                        onClick={() => {
                                            setPopupProduct(similar);
                                            setPopupActiveTab('description');
                                        }}
                                        title="Quick View"
                                    >
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4f46e5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                            <circle cx="12" cy="12" r="3"></circle>
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        ))}
                        {/* Duplicated set for seamless continuous scrolling */}
                        {similarProducts.map((similar) => (
                            <div key={`set2-${similar.id}`} className="similar-product-card">
                                <img
                                    src={similar.thumbnail}
                                    alt={similar.title}
                                    onClick={() => {
                                        setPopupProduct(similar);
                                        setPopupActiveTab('description');
                                    }}
                                    style={{ cursor: 'pointer' }}
                                />
                                <h4
                                    onClick={() => {
                                        setPopupProduct(similar);
                                        setPopupActiveTab('description');
                                    }}
                                    style={{ cursor: 'pointer' }}
                                    title={similar.title}
                                >
                                    {similar.title}
                                </h4>
                                <p className="price">${similar.price}</p>
                                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', width: '100%' }}>
                                    <button className="view-btn" onClick={() => {
                                        setPopupProduct(similar);
                                        setPopupActiveTab('description');
                                    }} style={{ flex: 1 }}>View</button>
                                    <button
                                        className="icon-btn"
                                        onClick={() => {
                                            setPopupProduct(similar);
                                            setPopupActiveTab('description');
                                        }}
                                        title="Quick View"
                                    >
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4f46e5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                            <circle cx="12" cy="12" r="3"></circle>
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {popupProduct && (
                <div className="modal-overlay" onClick={() => setPopupProduct(null)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '800px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                            <h3 style={{ margin: 0 }}>Product Details</h3>
                            <button className="back-btn" onClick={() => setPopupProduct(null)} style={{ padding: '5px 10px', fontSize: '14px' }}>Close</button>
                        </div>
                        <div className="single-product-content" style={{ display: 'flex', flexDirection: 'row', gap: '30px', padding: '10px', marginTop: '10px' }}>
                            <div style={{ flex: '1', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc', borderRadius: '12px', padding: '20px' }}>
                                <img src={popupProduct.thumbnail} alt={popupProduct.title} style={{ maxWidth: '100%', height: 'auto', maxHeight: '300px', objectFit: 'contain' }} />
                            </div>
                            <div className="product-info" style={{ flex: '1.2', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 0 }}>
                                <h2 style={{ fontSize: '1.8rem', margin: '0 0 10px 0', color: '#111827' }}>{popupProduct.title}</h2>
                                <p className="category-badge" style={{ display: 'inline-block', marginBottom: '15px', width: 'fit-content' }}>{popupProduct.category}</p>

                                <div className="product-tabs" style={{ marginBottom: '10px' }}>
                                    <button className={`tab-btn ${popupActiveTab === 'description' ? 'active' : ''}`} onClick={() => setPopupActiveTab('description')}>Description</button>
                                    <button className={`tab-btn ${popupActiveTab === 'price' ? 'active' : ''}`} onClick={() => setPopupActiveTab('price')}>Price</button>
                                    <button className={`tab-btn ${popupActiveTab === 'stock' ? 'active' : ''}`} onClick={() => setPopupActiveTab('stock')}>Stock</button>
                                </div>

                                <div className="tab-content" style={{ minHeight: '100px' }}>
                                    {popupActiveTab === 'description' && <p className="description" style={{ marginBottom: '20px', color: '#4b5563', lineHeight: '1.6' }}>{popupProduct.description}</p>}
                                    {popupActiveTab === 'price' && <p className="price" style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: '0 0 20px 0', color: '#4f46e5' }}>Price: ${popupProduct.price}</p>}
                                    {popupActiveTab === 'stock' && <p className="stock" style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#4b5563', margin: '0 0 20px 0' }}>Total Stock: {popupProduct.stock}</p>}
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', flexWrap: 'wrap' }}>
                                    <button
                                        className="add-to-cart-btn"
                                        onClick={() => {
                                            handleAddToCart(popupProduct);
                                        }}
                                        style={{ flex: 1, padding: '12px', fontSize: '1.1rem' }}
                                    >
                                        Add to Cart
                                    </button>
                                    <div className="quantity-controls" style={{ padding: '8px 12px' }}>
                                        <button className="qty-btn" onClick={() => updateCartQuantity(popupProduct, -1)}>-</button>
                                        <span className="qty-value" style={{ margin: '0 10px' }}>{getProductQuantity(popupProduct.id)}</span>
                                        <button
                                            className="qty-btn"
                                            onClick={() => updateCartQuantity(popupProduct, 1)}
                                            disabled={getProductQuantity(popupProduct.id) >= popupProduct.stock}
                                            style={{ opacity: getProductQuantity(popupProduct.id) >= popupProduct.stock ? 0.5 : 1, cursor: getProductQuantity(popupProduct.id) >= popupProduct.stock ? 'not-allowed' : 'pointer' }}
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
export default SingleProducts