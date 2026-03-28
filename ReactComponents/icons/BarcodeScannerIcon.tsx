import React from 'react';

interface IconProps {
  className?: string;
}

const BarcodeScannerIcon: React.FC<IconProps> = ({ className }) => (
  <svg
    width="48"
    height="48"
    viewBox="0 0 96 96"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path
      d="M24 8V24H8"
      stroke="#284734"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M72 8V24H88"
      stroke="#284734"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M72 88V72H88"
      stroke="#284734"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M24 88V72H8"
      stroke="#284734"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M16 48H80"
      stroke="#284734"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default BarcodeScannerIcon;
