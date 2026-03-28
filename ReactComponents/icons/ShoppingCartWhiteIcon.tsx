import React from 'react';

interface IconProps {
  className?: string;
}

const ShoppingCartWhiteIcon: React.FC<IconProps> = ({ className }) => (
  <svg
    width="48"
    height="48"
    viewBox="0 0 49 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path
      d="M16.5 44C17.6046 44 18.5 43.1046 18.5 42C18.5 40.8954 17.6046 40 16.5 40C15.3954 40 14.5 40.8954 14.5 42C14.5 43.1046 15.3954 44 16.5 44Z"
      stroke="white"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M38.5 44C39.6046 44 40.5 43.1046 40.5 42C40.5 40.8954 39.6046 40 38.5 40C37.3954 40 36.5 40.8954 36.5 42C36.5 43.1046 37.3954 44 38.5 44Z"
      stroke="white"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M4.6001 4.09998H8.6001L13.9201 28.94C14.1153 29.8497 14.6214 30.6629 15.3515 31.2397C16.0816 31.8165 16.9899 32.1207 17.9201 32.1H37.4801C38.3904 32.0985 39.2731 31.7866 39.9822 31.2156C40.6912 30.6447 41.1844 29.849 41.3801 28.96L44.6801 14.1H10.7401"
      stroke="white"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default ShoppingCartWhiteIcon;
