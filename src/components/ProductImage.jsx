export default function ProductImage({ product, size = 'medium' }) {
  return (
    <div className={`product-image product-image-${size}`} style={{ backgroundColor: product.color }}>
      {product.image_url ? (
        <img src={product.image_url} alt={product.name} />
      ) : (
        <span role="img" aria-label={product.name}>
          {product.emoji}
        </span>
      )}
    </div>
  );
}
