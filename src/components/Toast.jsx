import { useCart } from '../context/CartContext.jsx';

export default function Toast() {
  const { notice } = useCart();

  if (!notice) {
    return null;
  }

  return (
    <div className="toast" role="status" key={notice.id}>
      {notice.text}
    </div>
  );
}
