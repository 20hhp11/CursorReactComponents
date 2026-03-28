import React from 'react';

interface IconProps {
  className?: string;
  width?: string;
  height?: string;
}

const ArrowLeftIcon: React.FC<IconProps> = ({
  className,
  width = '48',
  height = '48'
}) => (
  <svg
    width={width}
    height={height}
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path
      d="M15.65 26L26.85 37.2L24 40L8 24L24 8L26.85 10.8L15.65 22H40V26H15.65Z"
      fill="#284734"
    />
  </svg>
);

export default ArrowLeftIcon;
