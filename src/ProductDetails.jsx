
import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import products from "./data/products";

function driveImage(id) {
  if (!id || id === "YOUR_GOOGLE_DRIVE_IMAGE_ID") {
    return "https://placehold.co/600x800/f3f0ec/777?text=Product";
  }

  return `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w1000`;
}

const WHATSAPP_NUMBER = "919025784470";

export default function ProductDetails({ addToCart }) {
  const { id } = useParams();

  const product = products.find(
    item => String(item.id) === String(id)
  );

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const [showSizeError, setShowSizeError] = useState(false);

  useEffect(() => {
    setSelectedImage(0);
    setSelectedSize("");
    setQuantity(1);
    setMessage("");
    setShowSizeError(false);
  }, [id]);

  if (!product) {
    return <h2>Product not found</h2>;
  }

  // Main image + additional product images
  const images = [
    ...new Set(
      [
        product.imageId,
        ...(Array.isArray(product.images) ? product.images : [])
      ].filter(Boolean)
    )
  ];

  const productImages = images.length
    ? images
    : [""];

  const hasSizes =
    Array.isArray(product.sizes) && product.sizes.length > 0;

  const relatedProducts = products.filter(
    item =>
      item.category === product.category &&
      String(item.id) !== String(product.id)
  );

  function orderOnWhatsApp(items) {
    const lines = items.map((item, index) => {
      const total = Number(item.price) * item.quantity;

      return [
        `${index + 1}. ${item.name}`,
        `Size: ${item.selectedSize || "Not applicable"}`,
        `Quantity: ${item.quantity}`,
        `Unit price: ₹${item.price}`,
        `Subtotal: ₹${total}`
      ].join("\n");
    });

    const grandTotal = items.reduce(
      (sum, item) =>
        sum + Number(item.price) * item.quantity,
      0
    );

    const text = [
      "Hello! I would like to place an order.",
      "",
      ...lines,
      "",
      `TOTAL: ₹${grandTotal}`,
      "",
      "Please confirm availability and delivery details."
    ].join("\n");

    const url =
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

    window.open(url, "_blank", "noopener,noreferrer");
  }

  function validateProduct() {
    if (hasSizes && !selectedSize) {
      setShowSizeError(true);
      setMessage("");
      return false;
    }

    setShowSizeError(false);
    return true;
  }

  function handleAddToCart() {
    if (!validateProduct()) return;

    // Compatible with the addToCart(product, size, quantity)
    // function in your existing App.jsx.
    addToCart(product, selectedSize, quantity);

    setMessage("Added to cart ✓");

    setTimeout(() => {
      setMessage("");
    }, 2000);
  }

  function handleBuyNow() {
    if (!validateProduct()) return;

    orderOnWhatsApp([
      {
        ...product,
        selectedSize,
        quantity
      }
    ]);
  }

  return (
    <div className="details-page">

      <Link
        to="/"
        className="back-link"
        aria-label="Continue Shopping"
        title="Continue Shopping"
      >
        <span>←</span>
      </Link>

      <div className="details-layout">

        {/* PRODUCT IMAGE GALLERY */}
        <div className="gallery">

          <div className="main-image">
            <img
              src={driveImage(productImages[selectedImage])}
              alt={product.name}
            />
          </div>

          {/* EXTRA IMAGE THUMBNAILS */}
          {productImages.length > 1 && (
            <div className="thumbnail-list">

              {productImages.map((image, index) => (
                <button
                  type="button"
                  key={`${image}-${index}`}
                  className={
                    selectedImage === index
                      ? "selected-thumb"
                      : ""
                  }
                  onClick={() => setSelectedImage(index)}
                  aria-label={`View image ${index + 1}`}
                >
                  <img
                    src={driveImage(image)}
                    alt={`${product.name} view ${index + 1}`}
                    loading="lazy"
                  />
                </button>
              ))}

            </div>
          )}

          {productImages.length > 1 && (
            <p className="gallery-image-count">
              {selectedImage + 1} / {productImages.length} Images
            </p>
          )}

        </div>

        {/* PRODUCT INFORMATION */}
        <div className="details-info">

          <p className="product-category">
            {product.category}
          </p>

          <h1>{product.name}</h1>

          <div className="details-price">
            ₹{Number(product.price) || 0}

            {Number(product.oldPrice) > Number(product.price) && (
              <del>₹{product.oldPrice}</del>
            )}
          </div>

          <p className="details-description">
            {product.description}
          </p>

          {/* SIZE SELECTION */}
          {hasSizes && (
            <>
              <h3>Select Size</h3>

              <div className="size-list">
                {product.sizes.map(size => (
                  <button
                    type="button"
                    key={size}
                    className={
                      selectedSize === size
                        ? "selected-size"
                        : ""
                    }
                    onClick={() => {
                      setSelectedSize(size);
                      setShowSizeError(false);
                      setMessage("");
                    }}
                  >
                    {size}
                  </button>
                ))}
              </div>

              {showSizeError && (
                <p className="size-error">
                  Please select a size.
                </p>
              )}
            </>
          )}

          {/* QUANTITY */}
          <h3>Quantity</h3>

          <div className="quantity-control">

            <button
              type="button"
              onClick={() =>
                setQuantity(q => Math.max(1, q - 1))
              }
            >
              −
            </button>

            <span>{quantity}</span>

            <button
              type="button"
              onClick={() => setQuantity(q => q + 1)}
            >
              +
            </button>

          </div>

          <p className="selected-total">
            Total: ₹{(Number(product.price) || 0) * quantity}
          </p>

          {/* ADD TO CART */}
          <button
            className="details-add-button"
            onClick={handleAddToCart}
          >
            ADD TO CART
          </button>

          {/* WHATSAPP BUY NOW */}
          <button
            className="buy-now-button"
            onClick={handleBuyNow}
          >
            BUY NOW
          </button>

          {message && (
            <p className="cart-message">
              {message}
            </p>
          )}

        </div>
      </div>

      {/* RELATED PRODUCTS */}
      {relatedProducts.length > 0 && (
        <section className="related-section">

          <h2>Related Products</h2>

          <div className="product-grid">

            {relatedProducts.map(item => (
              <Link
                to={`/product/${item.id}`}
                className="related-card"
                key={item.id}
              >
                <img
                  src={driveImage(item.imageId)}
                  alt={item.name}
                  loading="lazy"
                />

                <h3>{item.name}</h3>

                <p>₹{item.price}</p>
              </Link>
            ))}

          </div>

        </section>
      )}

    </div>
  );
}
