import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

const DefaultLayout = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow">
        <Outlet /> {/* Nơi hiển thị các page con như Home, Products, Cart... */}
      </main>
      <Footer />
    </div>
  );
};

export default DefaultLayout;
