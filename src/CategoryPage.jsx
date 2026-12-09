
import { useParams, Link } from "react-router-dom";
import products from "./data/products";
import categories from "./data/category";
import "./CategoryPage.css";

function driveImage(id) {
  if (!id) {
    return "https://placehold.co/600x800/f3f0ec/777?text=Product";
  }

  return `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w600`;
}

function normalize(value) {
  return String(value || "").trim().toLowerCase();
}

export default function CategoryPage({ wishlist = [], toggleWishlist }) {
  const { categorySlug } = useParams();

  const selectedCategory = categories.find(
    (item) => item.slug === categorySlug
  );

  if (!selectedCategory) {
    return (
      <div className="category-empty">
        <h2>Category not found</h2>
        <Link to="/">← Back to Home</Link>
      </div>
    );
  }

  /*
    Matches the category name against product.subcategory first,
    then product.category.

    Example product:
    category: "Men"
    subcategory: "Shirts"
  */
  const categoryProducts = products.filter((product) => {
    const categoryName = normalize(selectedCategory.name);
    const productCategory = normalize(product.category);
    const productSubcategory = normalize(product.subcategory);

    const aliases = (selectedCategory.aliases || []).map(normalize);

    return (
      productSubcategory === categoryName ||
      productCategory === categoryName ||
      aliases.includes(productSubcategory) ||
      aliases.includes(productCategory)
    );
  });

  return (
    <main className="category-page">
      <div className="category-page-heading">
        <Link to="/" className="category-back">
          ← Back to Categories
        </Link>

        <p>{selectedCategory.group} Collection</p>
        <h1>{selectedCategory.name}</h1>
        <span>{categoryProducts.length} Products</span>
      </div>

      {categoryProducts.length > 0 ? (
        <div className="category-product-grid">
          {categoryProducts.map((product) => (
            <article className="category-product-card" key={product.id}>
              <div className="category-product-image">
                <Link to={`/product/${product.id}`}>
                  <img
                    src={driveImage(product.imageId)}
                    alt={product.name}
                    loading="lazy"
                    decoding="async"
                  />
                </Link>

                <button
                  className="category-wishlist-button"
                  onClick={() => toggleWishlist?.(product.id)}
                  aria-label="Toggle wishlist"
                  title="Add to wishlist"
                >
                  {wishlist.includes(product.id) ? "♥" : "♡"}
                </button>

                {Number(product.oldPrice) > Number(product.price) && (
                  <span className="category-discount">
                    {Math.round(
                      ((Number(product.oldPrice) - Number(product.price)) /
                        Number(product.oldPrice)) *
                        100
                    )}
                    % OFF
                  </span>
                )}
              </div>

              <div className="category-product-info">
                <p>{product.subcategory || product.category}</p>

                <Link to={`/product/${product.id}`}>
                  <h3>{product.name}</h3>
                </Link>

                <div className="category-product-price">
                  <strong>₹{product.price}</strong>

                  {Number(product.oldPrice) > Number(product.price) && (
                    <del>₹{product.oldPrice}</del>
                  )}
                </div>

                <Link
                  to={`/product/${product.id}`}
                  className="category-view-button"
                >
                  VIEW PRODUCT
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="category-no-products">
          <h3>No products found in this category.</h3>
          <p>
            Check that the category name matches the category or subcategory
            field in your products.js file.
          </p>
          <Link to="/">Back to Home</Link>
        </div>
      )}
    </main>
  );
}
