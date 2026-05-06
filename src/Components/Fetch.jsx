import { useState, useEffect } from "react";
import "./Fetch.css";
import SingleProducts from "./SingleProducts";
import { toast } from 'react-toastify';

function Fetch() {
  const [user, setUser] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedPost, setSelectedPost] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [viewingCart, setViewingCart] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [orderForm, setOrderForm] = useState({
    name: "",
    email: "",
    address: "",
    pincode: ""
  });

  useEffect(() => {
    fetch("https://dummyjson.com/products?limit=100")
      .then((res) => res.json())
      .then((data) => setUser(data.products));
  }, []);

  // Sync cart items from localStorage
  useEffect(() => {
    const items = JSON.parse(localStorage.getItem("cartItems")) || [];
    setCartItems(items);
  }, [viewingCart, selectedPost]);

  const removeFromCart = (id) => {
    const updatedCart = cartItems.filter(item => item.id !== id);
    setCartItems(updatedCart);
    localStorage.setItem("cartItems", JSON.stringify(updatedCart));
  };

  const updateQuantity = (id, delta) => {
    const targetItem = cartItems.find(item => item.id === id);
    if (targetItem && delta > 0 && (targetItem.quantity || 1) >= targetItem.stock) {
      toast.warning(`Only ${targetItem.stock} items in stock!`, { position: "top-right", autoClose: 2000 });
      return;
    }

    const updatedCart = cartItems.map(item => {
      if (item.id === id) {
        const newQty = (item.quantity || 1) + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : null;
      }
      return item;
    }).filter(Boolean); // Remove items with 0 quantity

    setCartItems(updatedCart);
    localStorage.setItem("cartItems", JSON.stringify(updatedCart));
  };

  // Reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const filteredData = user.filter((item) =>
    item.title.toLowerCase().includes(search.toLowerCase())
  );

  // Pagination Logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const handleCheckout = () => {
    setIsCheckingOut(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setOrderForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    setCartItems([]);
    localStorage.removeItem("cartItems");
    setIsCheckingOut(false);
    setViewingCart(false);

    toast.success("Order placed successfully!", {
      position: "top-right",
      autoClose: 2000,
    });
  };

  if (selectedPost) {
    let similarProducts = user.filter(p => p.category === selectedPost.category && p.id !== selectedPost.id);

    if (similarProducts.length < 10) {
      const otherProducts = user.filter(p => p.category !== selectedPost.category && p.id !== selectedPost.id);
      similarProducts = [...similarProducts, ...otherProducts].slice(0, 10);
    } else {
      similarProducts = similarProducts.slice(0, 10);
    }

    return (
      <SingleProducts
        item={selectedPost}
        onClose={() => setSelectedPost(null)}
        similarProducts={similarProducts}
        onSelectSimilar={setSelectedPost}
      />
    );
  }

  return (
    <>
      {/* Header Actions */}
      <div className="header-actions">
        <button
          className="cart-toggle-btn"
          onClick={() => setViewingCart(!viewingCart)}
        >
          {viewingCart ? "← Back to Products" : `View Cart (${cartItems.reduce((acc, item) => acc + (item.quantity || 1), 0)})`}
        </button>
        {!viewingCart && (
          <div className="search-box">
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        )}
      </div>

      <div className="table-container">
        <h2 className="table-title">{viewingCart ? "Shopping Cart" : "Product List"}</h2>
        <table className="product-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Category</th>
              <th>Price</th>
              {viewingCart ? (
                <>
                  <th>Quantity</th>
                  <th>Total</th>
                  <th>Action</th>
                </>
              ) : (
                <>
                  <th>Stock</th>
                  <th>Action</th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {(viewingCart ? cartItems : currentItems).map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.title}</td>
                <td><span className="category-badge">{item.category}</span></td>
                <td>${item.price}</td>
                {viewingCart ? (
                  <>
                    <td>
                      <div className="quantity-controls">
                        <button className="qty-btn" onClick={() => updateQuantity(item.id, -1)}>-</button>
                        <span className="qty-value">{item.quantity || 1}</span>
                        <button 
                          className="qty-btn" 
                          onClick={() => updateQuantity(item.id, 1)}
                          disabled={(item.quantity || 1) >= item.stock}
                          style={{ opacity: (item.quantity || 1) >= item.stock ? 0.5 : 1, cursor: (item.quantity || 1) >= item.stock ? 'not-allowed' : 'pointer' }}
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td>${(item.price * (item.quantity || 1)).toFixed(2)}</td>
                  </>
                ) : (
                  <td>{item.stock}</td>
                )}
                <td>
                  {viewingCart ? (
                    <button className="remove-btn" onClick={() => removeFromCart(item.id)}>
                      Remove
                    </button>
                  ) : (
                    <button className="view-btn" onClick={() => setSelectedPost(item)}>
                      View
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
          {viewingCart && cartItems.length > 0 && (
            <tfoot>
              <tr className="table-footer">
                <td colSpan="4" style={{ textAlign: 'right', fontWeight: 'bold' }}>Total:</td>
                <td style={{ fontWeight: 'bold' }}>{cartItems.reduce((acc, item) => acc + (item.quantity || 1), 0)}</td>
                <td style={{ fontWeight: 'bold' }}>${cartItems.reduce((acc, item) => acc + (item.price * (item.quantity || 1)), 0).toFixed(2)}</td>
                <td>
                  <button className="checkout-btn" onClick={handleCheckout}>Place the Order</button>
                </td>
              </tr>
            </tfoot>
          )}
        </table>
        {isCheckingOut && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h3>Shipping Details</h3>
              <form onSubmit={handlePlaceOrder}>
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={orderForm.name}
                    onChange={handleInputChange}
                    placeholder="Enter your name"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={orderForm.email}
                    onChange={handleInputChange}
                    placeholder="Enter your email"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Shipping Address</label>
                  <textarea
                    name="address"
                    value={orderForm.address}
                    onChange={handleInputChange}
                    placeholder="Enter your full address"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Pincode</label>
                  <input
                    type="text"
                    name="pincode"
                    value={orderForm.pincode}
                    onChange={handleInputChange}
                    placeholder="6-digit pincode"
                    required
                  />
                </div>

                <div className="order-items-summary" style={{ marginBottom: "15px", background: "#f9fafb", padding: "10px", borderRadius: "8px" }}>
                  <h4 style={{ margin: "0 0 10px 0", fontSize: "14px", color: "#374151" }}>Order Items</h4>
                  {cartItems.map(item => (
                    <div key={item.id} style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "5px", color: "#4b5563" }}>
                      <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", marginRight: "10px" }}>{item.title}</span>
                      <span style={{ fontWeight: "600" }}>x{item.quantity || 1}</span>
                    </div>
                  ))}
                </div>
                <div className="modal-summary">
                  Total Amount: ${cartItems.reduce((acc, item) => acc + (item.price * (item.quantity || 1)), 0).toFixed(2)}
                </div>

                <div className="modal-actions">
                  <button type="button" className="btn-cancel" onClick={() => setIsCheckingOut(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-submit">
                    Place Order
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {viewingCart && cartItems.length === 0 && !isCheckingOut && (
          <div className="no-data">Your cart is empty.</div>
        )}

        {!viewingCart && filteredData.length === 0 && (
          <div className="no-data">No products found matching your search.</div>
        )}
      </div>

      {/* Pagination (only show when not in cart view) */}
      {!viewingCart && totalPages > 1 && (
        <div className="pagination">
          <button
            onClick={() => paginate(currentPage - 1)}
            disabled={currentPage === 1}
            className="page-btn nav-btn"
          >
            &laquo; Prev
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((number) => (
            <button
              key={number}
              onClick={() => paginate(number)}
              className={`page-btn ${currentPage === number ? "active" : ""}`}
            >
              {number}
            </button>
          ))}

          <button
            onClick={() => paginate(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="page-btn nav-btn"
          >
            Next &raquo;
          </button>
        </div>
      )}
    </>
  );

}

export default Fetch;