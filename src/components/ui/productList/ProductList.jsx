export default function ProductList({ products, onAdd }) {
  return (
    <div className="products">
      {products.map((product) => (
        <article className="card" key={product.id}>
          <h3>{product.name}</h3>
          <img className="productphoto" src="src/assets/none.png" alt="" />
          <p>{product.description}</p>
          <div className="card-footer">
            <strong>{product.price} ₽</strong>
            <button type="button" onClick={() => onAdd(product)}>В корзину</button>
          </div>
        </article>
      ))}
    </div>
  );
}
