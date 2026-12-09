import { ORDER_STATUSES } from '../../shared/settings.js';

const messages = {
  Received: () => 'The store has received your order.',
  Preparing: () => 'Your groceries are being packed right now.',
  Ready: (orderType) =>
    orderType === 'delivery'
      ? 'Your order is packed and on its way to you.'
      : 'Your order is ready! You can pick it up at the store.',
};

export default function StatusTracker({ status, orderType }) {
  const currentStep = ORDER_STATUSES.indexOf(status);

  return (
    <div className="tracker">
      <ol className="tracker-steps">
        {ORDER_STATUSES.map((step, index) => {
          let state = 'upcoming';
          if (index < currentStep) state = 'done';
          if (index === currentStep) state = 'current';
          return (
            <li key={step} className={`tracker-step ${state}`}>
              <span className="tracker-dot">{index < currentStep ? '✓' : index + 1}</span>
              <span className="tracker-label">{step}</span>
            </li>
          );
        })}
      </ol>
      <p className="tracker-message">{messages[status]?.(orderType)}</p>
    </div>
  );
}
