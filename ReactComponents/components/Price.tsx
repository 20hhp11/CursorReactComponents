import CurrencySmallIcon from '../icons/CurrencySmallIcon';
import CurrencyLargeIcon from '../icons/CurrencyLargeIcon';

interface PriceProps {
  amount: number | string;
  size?: 'small' | 'large';
  className?: string;
  showIcon?: boolean;
}

export default function Price({
  amount,
  size = 'small',
  className = '',
  showIcon = true
}: PriceProps) {
  const amountText = typeof amount === 'number' ? amount.toFixed(2) : amount;

  const Icon = size === 'large' ? CurrencyLargeIcon : CurrencySmallIcon;
  const iconClass = size === 'large' ? 'w-8 h-8' : 'w-[18px] h-[18px]';

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        direction: 'ltr',
        gap: '12px'
      }}
    >
      {showIcon && <Icon className={iconClass} />}
      <div className={className}>{amountText}</div>
    </div>
  );
}
