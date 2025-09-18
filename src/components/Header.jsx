import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { IoIosHeartEmpty } from "react-icons/io";
import {
  IoCloseSharp,
  IoMenu,
  IoSearchOutline,
  IoPersonOutline,
} from "react-icons/io5";
import { Link } from "react-router-dom";
import CartIcon from "./CartIcon";

const Header = () => {
  const [openMenu, setOpenMenu] = useState(false);
  const location = useLocation();
  const isAuthPage = ['/login', '/register'].includes(location.pathname);
  return (
    <>
      <header className="px-4 w-screen">
        <div className=" mx-auto flex items-center justify-between mt-8 gap-6 relative">
          <div className=" flex items-center justify-between flex-1">
            <div className="text-2xl font-bold tracking-wide">Exclusive</div>
            {/* Desktop View */}
            {!isAuthPage && (
              <nav className="hidden md:block">
                <ul className="flex items-center md:gap-4 lg:gap-6 text-base">
                  <li className="whitespace-nowrap">
                    <Link to="/" className={`hover:text-blue-600 transition-colors ${location.pathname === '/' ? 'font-bold underline' : ''}`}>Home</Link>
                  </li>
                  <li className="whitespace-nowrap">
                    <Link to="/contact" className={`hover:text-blue-600 transition-colors ${location.pathname === '/contact' ? 'font-bold underline' : ''}`}>Contact</Link>
                  </li>
                  <li className="whitespace-nowrap">
                    <Link to="/about" className={`hover:text-blue-600 transition-colors ${location.pathname === '/about' ? 'font-bold underline' : ''}`}>About</Link>
                  </li>
                  <li className="whitespace-nowrap">
                    <Link to="/account" className={`hover:text-blue-600 transition-colors flex items-center gap-1 ${location.pathname === '/account' ? 'font-bold underline' : ''}`}>
                      <IoPersonOutline className="text-xl" />
                      <span>Account</span>
                    </Link>
                  </li>
                </ul>
              </nav>
            )}
          </div>
          {/* Mobile menu button and cart icon - only show on non-auth pages */}
          {!isAuthPage && (
            <>
              <div className="block md:hidden text-3xl">
                {openMenu ? (
                  <IoCloseSharp onClick={() => setOpenMenu(false)} />
                ) : (
                  <IoMenu onClick={() => setOpenMenu(true)} />
                )}
              </div>
              
              {/* Cart icon - visible on mobile */}
              <div className="md:hidden text-2xl">
                <Link to="/cart" className="hover:text-blue-600 transition-colors">
                  <CartIcon />
                </Link>
              </div>
            </>
          )}
          <nav
            className={`md:hidden absolute top-full z-10 w-screen -mx-4 scale-y-0 origin-top transition-all duration-200 bg-white shadow-lg ${
              openMenu && !isAuthPage ? "scale-y-100" : ""
            }`}
          >
            <ul className="text-center space-y-0.5">
              <li className="py-3 bg-white hover:bg-gray-50 border-b border-gray-100">
                <Link to="/" className={`block w-full font-medium ${location.pathname === '/' ? 'font-bold underline' : ''}`} onClick={() => setOpenMenu(false)}>
                  Home
                </Link>
              </li>
              <li className="py-3 bg-white hover:bg-gray-50 border-b border-gray-100">
                <Link to="/contact" className={`block w-full font-medium ${location.pathname === '/contact' ? 'font-bold underline' : ''}`} onClick={() => setOpenMenu(false)}>
                  Contact
                </Link>
              </li>
              <li className="py-3 bg-white hover:bg-gray-50 border-b border-gray-100">
                <Link to="/about" className={`block w-full font-medium ${location.pathname === '/about' ? 'font-bold underline' : ''}`} onClick={() => setOpenMenu(false)}>
                  About
                </Link>
              </li>
              <li className="py-3 bg-white hover:bg-gray-50 border-b border-gray-100">
                <Link to="/account" className={`flex items-center justify-center gap-2 w-full font-medium ${location.pathname === '/account' ? 'font-bold underline' : ''}`} onClick={() => setOpenMenu(false)}>
                  <IoPersonOutline className="text-lg" />
                  <span>My Account</span>
                </Link>
              </li>
              {!isAuthPage && (
                <li className="py-3 bg-white hover:bg-gray-50 border-b border-gray-100">
                  <Link to="/cart" className={`flex items-center justify-center gap-2 w-full font-medium ${location.pathname === '/cart' ? 'font-bold underline' : ''}`} onClick={() => setOpenMenu(false)}>
                    <IoPersonOutline className="text-lg" />
                    <span>My Cart</span>
                  </Link>
                </li>
              )}
              {!isAuthPage && (
                <>
                  <li className="py-3 bg-white hover:bg-gray-50 border-b border-gray-100">
                    <Link to="/login" className="block w-full text-blue-600 font-medium" onClick={() => setOpenMenu(false)}>
                      Login
                    </Link>
                  </li>
                  <li className="py-3 bg-white hover:bg-gray-50">
                    <Link to="/register" className="block w-full text-blue-600 font-medium" onClick={() => setOpenMenu(false)}>
                      Create Account
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </nav>
          {/* Desktop view */}
          <div className="md:flex md:gap-2 lg:gap-6 items-center hidden">
            <div className="bg-secondary relative text-black text-xs rounded-md">
              <input
                type="text"
                placeholder="What are you looking for?"
                className="bg-transparent w-60 focus:outline-none p-2 pl-4 pr-10"
              />
              <IoSearchOutline className="absolute right-2 top-1/2 -translate-y-1/2 text-xl" />
            </div>
            {!isAuthPage && (
              <div className="text-xl flex items-center md:gap-2 lg:gap-4">
                <Link to="/wishlist" className="hover:text-blue-600 transition-colors">
                  <IoIosHeartEmpty />
                </Link>
                <Link to="/cart" className="hover:text-blue-600 transition-colors">
                  <CartIcon />
                </Link>
              </div>
            )}
          </div>
        </div>
        {/* Mobile View - Search is already in the mobile menu */}
      </header>
      <hr className="mt-3" />
    </>
  );
};

export default Header;
