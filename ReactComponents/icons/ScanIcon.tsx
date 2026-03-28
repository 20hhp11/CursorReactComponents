import React from 'react';

interface IconProps {
  className?: string;
}

const ScanIcon: React.FC<IconProps> = ({ className }) => (
  <svg
    width="49"
    height="48"
    viewBox="0 0 49 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path
      d="M6.5 14V10C6.5 8.93913 6.92143 7.92172 7.67157 7.17157C8.42172 6.42143 9.43913 6 10.5 6H14.5"
      stroke="#284734"
      stroke-width="4"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M34.5 6H38.5C39.5609 6 40.5783 6.42143 41.3284 7.17157C42.0786 7.92172 42.5 8.93913 42.5 10V14"
      stroke="#284734"
      stroke-width="4"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M42.5 34V38C42.5 39.0609 42.0786 40.0783 41.3284 40.8284C40.5783 41.5786 39.5609 42 38.5 42H34.5"
      stroke="#284734"
      stroke-width="4"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M14.5 42H10.5C9.43913 42 8.42172 41.5786 7.67157 40.8284C6.92143 40.0783 6.5 39.0609 6.5 38V34"
      stroke="#284734"
      stroke-width="4"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M14.5 24H34.5"
      stroke="#284734"
      stroke-width="4"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
);

export default ScanIcon;
