import React from 'react';

interface IconProps {
  className?: string;
}

const HelpIcon: React.FC<IconProps> = ({ className }) => (
  <svg
    width="33"
    height="32"
    viewBox="0 0 33 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <g clipPath="url(#clip0_2141_535)">
      <path
        d="M16.4998 29.3333C23.8636 29.3333 29.8332 23.3638 29.8332 16C29.8332 8.63616 23.8636 2.66663 16.4998 2.66663C9.13604 2.66663 3.1665 8.63616 3.1665 16C3.1665 23.3638 9.13604 29.3333 16.4998 29.3333Z"
        stroke="white"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.6201 12C12.9336 11.1089 13.5523 10.3575 14.3667 9.87887C15.1811 9.40024 16.1386 9.22528 17.0697 9.38498C18.0007 9.54467 18.8452 10.0287 19.4536 10.7514C20.0619 11.4741 20.3949 12.3887 20.3934 13.3334C20.3934 16 16.3935 17.3334 16.3935 17.3334"
        stroke="white"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.5 22.6666H16.5133"
        stroke="white"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
    <defs>
      <clipPath id="clip0_2141_535">
        <rect width="32" height="32" fill="white" transform="translate(0.5)" />
      </clipPath>
    </defs>
  </svg>
);

export default HelpIcon;
