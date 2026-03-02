import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-gray-100 text-gray-600 p-6 text-center mt-12">
      &copy; {new Date().getFullYear()} Workly. All rights reserved.
    </footer>
  );
};

export default Footer;
