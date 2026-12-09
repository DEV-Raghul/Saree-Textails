
import { useEffect, useMemo, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
  useNavigate,
  useParams
} from "react-router-dom";

import products from "./data/products";
import categories from "./data/category";
import "./App.css";

const WHATSAPP_NUMBER = "919025784470";

function driveImage(id) {
  if (!id || id === "YOUR_GOOGLE_DRIVE_IMAGE_ID") {
    return "https://placehold.co/600x800/f3f0ec/777?text=Product";
  }

  return `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w1000`;
}

function readStorage(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

function normalize(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function getProductCategory(product) {
  return product.category || product.productCategory || "";
}

function getProductGroup(product) {
  if (product.group) return product.group;

  const matchingCategory = categories.find(
    item => normalize(item.name) === normalize(getProductCategory(product))
  );

  return matchingCategory?.group || "";
}

function scrollSlider(id, direction) {
  const slider = document.getElementById(id);

  if (!slider) return;

  slider.scrollBy({
    left: direction * 320,
    behavior: "smooth"
  });
}

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname]);

  return null;
}

function Header({ cart, wishlist }) {
  return (
    <>
      <div className="announcement">
        Welcome to ELAMBILLAI — Discover Your Style
      </div>

      <header className="header">
        <Link to="/" className="logo">ELAMBILLAI</Link>

        <nav className="main-navigation">
          <Link to="/">Home</Link>
          <a href="/#categories">Categories</a>
        </nav>

        <div className="header-actions">
          <a href="/#cart">Cart ({cart.length})</a>
          <a href="/#wishlist">Wishlist ({wishlist.length})</a>
        </div>
      </header>
    </>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <h2>ELAMBILLAI</h2>
      <p>Discover fashion for every occasion.</p>

      <div className="footer-social">
        <a href="https://www.instagram.com/" target="_blank" rel="noreferrer">
          Instagram
        </a>
        <a href="https://www.facebook.com/" target="_blank" rel="noreferrer">
          Facebook
        </a>
        <a href="https://www.youtube.com/" target="_blank" rel="noreferrer">
          YouTube
        </a>
      </div>

      <p>© {new Date().getFullYear()} ELAMBILLAI. All rights reserved.</p>
    </footer>
  );
}

function ProductCard({ product, addToCart, addToWishlist }) {
  return (
    <article className="category-product-card collection-product">
      <Link to={`/product/${product.id}`}>
        <img
          className="category-product-image"
          src={driveImage(product.imageId)}
          alt={product.name}
          loading="lazy"
        />
      </Link>

      <div className="category-product-info">
        <Link to={`/product/${product.id}`}>
          <h3>{product.name}</h3>
        </Link>

        <p className="category-product-price">
          ₹{Number(product.price) || 0}
          {Number(product.oldPrice) > Number(product.price) && (
            <del> ₹{product.oldPrice}</del>
          )}
        </p>

        <div className="product-card-actions">
          <button onClick={() => addToWishlist(product)}>
            ♡ Wishlist
          </button>

          <button onClick={() => addToCart(product)}>
            Add to Cart
          </button>
        </div>
      </div>
    </article>
  );
}

/* Reusable slider markup used by the existing pages */
function renderCollectionSection({
  title,
  subtitle,
  items,
  sliderId,
  addToCart,
  addToWishlist
}) {
  return (
    <section className="collection-section" key={sliderId}>
      <div className="collection-heading">
        <div>
          <span>{subtitle}</span>
          <h2>{title}</h2>
        </div>

        <div className="collection-arrows">
          <button
            type="button"
            aria-label={`Previous ${title}`}
            onClick={() => scrollSlider(sliderId, -1)}
          >
            ←
          </button>

          <button
            type="button"
            aria-label={`Next ${title}`}
            onClick={() => scrollSlider(sliderId, 1)}
          >
            →
          </button>
        </div>
      </div>

      {items.length > 0 ? (
        <div className="collection-slider" id={sliderId}>
          {items.map(product => (
            <ProductCard
              key={product.id}
              product={product}
              addToCart={addToCart}
              addToWishlist={addToWishlist}
            />
          ))}
        </div>
      ) : (
        <div className="collection-empty">
          Products will be added soon.
        </div>
      )}
    </section>
  );
}

function HomePage({ addToCart, addToWishlist }) {
  const [group, setGroup] = useState("All");

  const visibleCategories = useMemo(() => {
    return categories.filter(category => {
      return group === "All" || category.group === group;
    });
  }, [group]);

  const groupProducts = useMemo(() => {
    if (group === "All") return products;

    return products.filter(
      product => normalize(getProductGroup(product)) === normalize(group)
    );
  }, [group]);

  const newArrivals = groupProducts.filter(product => product.isNew === true);
  const premiumProducts = groupProducts.filter(
    product => product.isPremium === true
  );
  const trendingProducts = groupProducts.filter(
    product => product.isTrending === true
  );

  const sliderPrefix = `home-${normalize(group)}`;

  return (
    <main>
      <section className="hero">
        <div className="hero-content">
          <span>NEW COLLECTION</span>
          <h1>Style That Speaks For You</h1>
          <p>Explore our latest fashion collections.</p>
          <a href="#categories" className="primary-button">
            Explore Collection
          </a>
        </div>
      </section>

      <section className="products-section" id="categories">
        <div className="section-heading">
          <span>OUR COLLECTIONS</span>
          <h2>Shop By Category</h2>
          <p>Explore fashion for every member of your family.</p>
        </div>

        <div className="category-tabs">
          {["All", "Men", "Women", "Kids"].map(item => (
            <button
              key={item}
              type="button"
              className={group === item ? "active" : ""}
              onClick={() => setGroup(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="category-card-grid">
          {visibleCategories.map(category => {
            const matchingProducts = products.filter(
              product =>
                normalize(getProductCategory(product)) ===
                normalize(category.name)
            );

            const image =
              category.imageId || matchingProducts[0]?.imageId || "";

            return (
              <Link
                to={`/category/${category.slug}`}
                className="home-category-card"
                key={category.id}
              >
                <img
                  src={driveImage(image)}
                  alt={category.name}
                  loading="lazy"
                />

                <div className="category-image-overlay">
                  <h3>{category.name}</h3>
                  <span>Explore Collection →</span>
                  <small>{matchingProducts.length} Products</small>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="home-collections">
        <div className="section-heading">
          <span>{group === "All" ? "OUR COLLECTIONS" : `${group.toUpperCase()} COLLECTIONS`}</span>
          <h2>
            {group === "All" ? "Discover Our Collections" : `${group} Collections`}
          </h2>
        </div>

        {renderCollectionSection({
          title: "New Arrivals",
          subtitle: "JUST ARRIVED",
          items: newArrivals,
          sliderId: `${sliderPrefix}-new`,
          addToCart,
          addToWishlist
        })}

        {renderCollectionSection({
          title: "Premium Collection",
          subtitle: "EXCLUSIVE PICKS",
          items: premiumProducts,
          sliderId: `${sliderPrefix}-premium`,
          addToCart,
          addToWishlist
        })}

        {renderCollectionSection({
          title: "Trending Collections",
          subtitle: "MOST LOVED",
          items: trendingProducts,
          sliderId: `${sliderPrefix}-trending`,
          addToCart,
          addToWishlist
        })}
      </section>
    </main>
  );
}

function CategoryPage({ addToCart, addToWishlist }) {
  const { categorySlug } = useParams();

  const category = categories.find(
    item => item.slug === categorySlug
  );

  const categoryProducts = useMemo(() => {
    if (!category) return [];

    return products.filter(
      product =>
        normalize(getProductCategory(product)) === normalize(category.name)
    );
  }, [category]);

  if (!category) {
    return (
      <div className="not-found">
        <h2>Category not found</h2>
        <Link to="/">Back Home</Link>
      </div>
    );
  }

  const newArrivals = categoryProducts.filter(
    product => product.isNew === true
  );

  const premiumProducts = categoryProducts.filter(
    product => product.isPremium === true
  );

  const trendingProducts = categoryProducts.filter(
    product => product.isTrending === true
  );

  const sliderPrefix = `category-${category.slug}`;

  return (
    <main className="category-page">
      <div className="category-banner">
        <span>{category.group} COLLECTION</span>
        <h1>{category.name}</h1>
        <p>{categoryProducts.length} Products</p>
        <Link to="/">← Back to Home</Link>
      </div>

      <div className="category-collections">
        {renderCollectionSection({
          title: "New Arrivals",
          subtitle: "JUST ARRIVED",
          items: newArrivals,
          sliderId: `${sliderPrefix}-new`,
          addToCart,
          addToWishlist
        })}

        {renderCollectionSection({
          title: "Premium Collection",
          subtitle: "EXCLUSIVE PICKS",
          items: premiumProducts,
          sliderId: `${sliderPrefix}-premium`,
          addToCart,
          addToWishlist
        })}

        {renderCollectionSection({
          title: "Trending Collections",
          subtitle: "MOST LOVED",
          items: trendingProducts,
          sliderId: `${sliderPrefix}-trending`,
          addToCart,
          addToWishlist
        })}
      </div>

      <section className="category-all-products">
        <div className="section-heading">
          <span>EXPLORE EVERYTHING</span>
          <h2>All {category.name}</h2>
        </div>

        {categoryProducts.length > 0 ? (
          <div className="category-product-grid">
            {categoryProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                addToCart={addToCart}
                addToWishlist={addToWishlist}
              />
            ))}
          </div>
        ) : (
          <div className="category-empty">
            <h2>Products Coming Soon</h2>
            <p>We are adding products to this collection soon.</p>
            <Link to="/">Explore other categories</Link>
          </div>
        )}
      </section>
    </main>
  );
}

function ProductDetails({ addToCart, addToWishlist }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const product = products.find(
    item => String(item.id) === String(id)
  );

  const [size, setSize] = useState("");
  const [quantity, setQuantity] = useState(1);

  if (!product) {
    return (
      <div className="not-found">
        <h2>Product not found</h2>
        <Link to="/">Back Home</Link>
      </div>
    );
  }

  const hasSizes = Array.isArray(product.sizes) && product.sizes.length > 0;

  function handleAdd() {
    if (hasSizes && !size) {
      alert("Please select a size.");
      return false;
    }

    addToCart(product, size, quantity);
    return true;
  }

  function handleBuyNow() {
    if (handleAdd()) {
      navigate("/");
    }
  }

  return (
    <main className="details-page">
      <button className="back-link" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <div className="details-layout">
        <div className="gallery">
          <img
            className="main-image"
            src={driveImage(product.imageId)}
            alt={product.name}
          />
        </div>

        <div className="details-info">
          <h1>{product.name}</h1>

          <p className="details-price">
            ₹{Number(product.price) || 0}
          </p>

          {Number(product.oldPrice) > Number(product.price) && (
            <del>₹{product.oldPrice}</del>
          )}

          <p className="details-description">{product.description}</p>

          {hasSizes && (
            <>
              <h3>Select Size</h3>
              <div className="size-list">
                {product.sizes.map(item => (
                  <button
                    key={item}
                    className={size === item ? "selected" : ""}
                    onClick={() => setSize(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </>
          )}

          <h3>Quantity</h3>

          <div className="quantity-control">
            <button onClick={() => setQuantity(q => Math.max(1, q - 1))}>
              −
            </button>
            <span>{quantity}</span>
            <button onClick={() => setQuantity(q => q + 1)}>
              +
            </button>
          </div>

          <button className="details-add-button" onClick={handleAdd}>
            Add to Cart
          </button>

          <button className="buy-now-button" onClick={handleBuyNow}>
            Buy Now
          </button>

          <button
            className="wishlist-detail-button"
            onClick={() => addToWishlist(product)}
          >
            Add to Wishlist ♡
          </button>
        </div>
      </div>
    </main>
  );
}

function StoreLayout() {
  const [cart, setCart] = useState(() =>
    readStorage("elambillai-cart", [])
  );

  const [wishlist, setWishlist] = useState(() =>
    readStorage("elambillai-wishlist", [])
  );

  const [panel, setPanel] = useState("");
  const [confirm, setConfirm] = useState(null);

  useEffect(() => {
    localStorage.setItem("elambillai-cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("elambillai-wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  function addToCart(product, size = "", quantity = 1) {
    const key = `${product.id}-${size}`;
    const safeQuantity = Math.max(1, Number(quantity) || 1);

    setCart(current => {
      const existing = current.find(item => item.key === key);

      if (existing) {
        return current.map(item =>
          item.key === key
            ? { ...item, quantity: item.quantity + safeQuantity }
            : item
        );
      }

      return [
        ...current,
        {
          key,
          productId: product.id,
          name: product.name,
          price: Number(product.price) || 0,
          imageId: product.imageId,
          size,
          quantity: safeQuantity
        }
      ];
    });

    setPanel("cart");
  }

  function addToWishlist(product) {
    setWishlist(current => {
      if (
        current.some(
          item => String(item.id) === String(product.id)
        )
      ) {
        return current;
      }

      return [
        ...current,
        {
          id: product.id,
          name: product.name,
          price: Number(product.price) || 0,
          imageId: product.imageId
        }
      ];
    });

    setPanel("wishlist");
  }

  function askConfirm(action, key = null) {
    setConfirm({ action, key });
  }

  function performConfirm() {
    if (!confirm) return;

    if (confirm.action === "clear-cart") {
      setCart([]);
    }

    if (confirm.action === "clear-wishlist") {
      setWishlist([]);
    }

    if (confirm.action === "delete-cart") {
      setCart(current =>
        current.filter(item => item.key !== confirm.key)
      );
    }

    if (confirm.action === "delete-wishlist") {
      setWishlist(current =>
        current.filter(
          item => String(item.id) !== String(confirm.key)
        )
      );
    }

    setConfirm(null);
  }

  function updateQuantity(key, change) {
    setCart(current =>
      current.map(item =>
        item.key === key
          ? {
              ...item,
              quantity: Math.max(1, item.quantity + change)
            }
          : item
      )
    );
  }

  function checkout() {
    if (!cart.length) return;

    const lines = cart.map(item =>
      `${item.name}${item.size ? ` (Size: ${item.size})` : ""} x ${item.quantity} - ₹${item.price * item.quantity}`
    );

    const total = cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const message =
      `Hello ELAMBILLAI, I would like to order:\n\n` +
      `${lines.join("\n")}\n\nTotal: ₹${total}`;

    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  const cartTotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <>
      <ScrollToTop />

      <Header cart={cart} wishlist={wishlist} />

      <Routes>
        <Route
          path="/"
          element={
            <HomePage
              addToCart={addToCart}
              addToWishlist={addToWishlist}
            />
          }
        />

        <Route
          path="/category/:categorySlug"
          element={
            <CategoryPage
              addToCart={addToCart}
              addToWishlist={addToWishlist}
            />
          }
        />

        <Route
          path="/product/:id"
          element={
            <ProductDetails
              addToCart={addToCart}
              addToWishlist={addToWishlist}
            />
          }
        />

        <Route
          path="*"
          element={
            <div className="not-found">
              <h2>Page not found</h2>
              <Link to="/">Back Home</Link>
            </div>
          }
        />
      </Routes>

      <Footer />

      <div className="floating-actions">
        <button onClick={() => setPanel("cart")}>
          Cart ({cart.length})
        </button>

        <button onClick={() => setPanel("wishlist")}>
          Wishlist ({wishlist.length})
        </button>
      </div>

      {panel && (
        <div
          className="panel-backdrop"
          onClick={() => setPanel("")}
        >
          <aside
            className="cart-panel"
            onClick={event => event.stopPropagation()}
          >
            <div className="cart-heading">
              <h2>
                {panel === "cart" ? "Your Cart" : "My Wishlist"}
              </h2>

              <button onClick={() => setPanel("")}>✕</button>
            </div>

            {panel === "cart" ? (
              <>
                {cart.length > 0 && (
                  <button
                    className="clear-all-button"
                    onClick={() => askConfirm("clear-cart")}
                  >
                    Clear Cart
                  </button>
                )}

                {cart.map(item => (
                  <div className="saved-product" key={item.key}>
                    <img
                      src={driveImage(item.imageId)}
                      alt={item.name}
                    />

                    <div className="saved-product-details">
                      <h3>{item.name}</h3>

                      {item.size && <p>Size: {item.size}</p>}

                      <p>₹{item.price}</p>

                      <div className="quantity-control">
                        <button
                          onClick={() => updateQuantity(item.key, -1)}
                        >
                          −
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          onClick={() => updateQuantity(item.key, 1)}
                        >
                          +
                        </button>
                      </div>

                      <button
                        className="remove-item"
                        onClick={() =>
                          askConfirm("delete-cart", item.key)
                        }
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}

                {cart.length === 0 && (
                  <p className="panel-empty">Your cart is empty.</p>
                )}

                {cart.length > 0 && (
                  <>
                    <h3 className="cart-total">
                      Total: ₹{cartTotal}
                    </h3>

                    <button
                      className="cart-checkout"
                      onClick={checkout}
                    >
                      Order on WhatsApp
                    </button>
                  </>
                )}
              </>
            ) : (
              <>
                {wishlist.length > 0 && (
                  <button
                    className="clear-all-button"
                    onClick={() => askConfirm("clear-wishlist")}
                  >
                    Clear Wishlist
                  </button>
                )}

                {wishlist.map(item => (
                  <div className="saved-product" key={item.id}>
                    <img
                      src={driveImage(item.imageId)}
                      alt={item.name}
                    />

                    <div className="saved-product-details">
                      <h3>{item.name}</h3>
                      <p>₹{item.price}</p>

                      <button
                        className="remove-item"
                        onClick={() =>
                          askConfirm("delete-wishlist", item.id)
                        }
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}

                {wishlist.length === 0 && (
                  <p className="panel-empty">
                    Your wishlist is empty.
                  </p>
                )}
              </>
            )}
          </aside>
        </div>
      )}

      {confirm && (
        <div className="confirm-overlay">
          <div className="confirm-popup">
            <h3>Are you sure?</h3>

            <p>
              {confirm.action.startsWith("clear")
                ? "This will remove all items from this list."
                : "This product will be removed from your list."}
            </p>

            <div className="confirm-actions">
              <button
                className="cancel-confirm"
                onClick={() => setConfirm(null)}
              >
                Cancel
              </button>

              <button
                className="yes-confirm"
                onClick={performConfirm}
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <button
        className="go-top-button"
        onClick={() =>
          window.scrollTo({ top: 0, behavior: "smooth" })
        }
        aria-label="Go to top"
      >
        ↑
      </button>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <StoreLayout />
    </BrowserRouter>
  );
}
