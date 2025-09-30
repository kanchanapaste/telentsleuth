import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Home, Info, DollarSign, Phone } from "lucide-react";
import { useNavigate } from "react-router";

const navItems = [
  { label: "Home", href: "#home", icon: <Home size={18} /> },
  { label: "About", href: "#about", icon: <Info size={18} /> },
  { label: "Pricing", href: "#pricing", icon: <DollarSign size={18} /> },
  { label: "Contact", href: "#contact", icon: <Phone size={18} /> },
];

const GlassyNavbar = ({ isAuthenticated }) => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  return (
    <nav className="fixed top-4 left-1/2 transform -translate-x-1/2 w-[90%] md:w-[70%] bg-white/10 backdrop-blur-lg shadow-lg border border-white/20 rounded-2xl px-6 py-3 flex justify-between items-center z-50">
      {/* Brand Name */}
      <motion.h1
        whileHover={{ scale: 1.1 }}
        className="text-xl font-bold text-white tracking-wider flex items-center gap-2 cursor-pointer"
      >
        🔥 unkown
      </motion.h1>

      {/* Desktop Navigation */}
      <ul className="hidden md:flex gap-6">
        {navItems.map((item, index) => (
          <motion.li
            key={item.href}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
          >
            <a
              href={item.href}
              className="flex items-center gap-2 text-white font-medium hover:text-gray-300 transition-all duration-300 relative after:content-[''] after:absolute after:w-0 after:h-[2px] after:bottom-0 after:left-0 after:bg-white after:transition-all after:duration-300 hover:after:w-full"
            >
              {item.icon}
              {item.label}
            </a>
          </motion.li>
        ))}
      </ul>

      {/* Authentication Buttons (Desktop) */}
      <div className="hidden md:flex gap-4">
        {isAuthenticated ? (
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-xl transition-all shadow-lg flex items-center gap-2"
            onClick={() => navigate("/dashboard")}
          >
            🚀 Get Started
          </motion.button>
        ) : (
          <>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-xl transition-all shadow-md flex items-center gap-2"
              onClick={() => navigate("/register")}
            >
              🔑 Sign In
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-all shadow-md flex items-center gap-2"
              onClick={() => navigate("/login")}
            >
              🔓 Login
            </motion.button>
          </>
        )}
      </div>

      {/* Mobile Menu Button */}
      <button
        className="md:hidden text-white"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X size={28} /> : <Menu size={28} />}
      </button>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute top-16 left-0 w-full bg-black/80 backdrop-blur-lg p-6 flex flex-col items-center gap-6 md:hidden rounded-xl"
          >
            {navItems.map((item, index) => (
              <motion.a
                key={item.href}
                href={item.href}
                whileHover={{ scale: 1.1 }}
                className="flex items-center gap-2 text-white font-medium text-lg"
              >
                {item.icon}
                {item.label}
              </motion.a>
            ))}
            {/* Mobile Authentication Buttons */}
            <div className="flex flex-col gap-4">
              {isAuthenticated ? (
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-xl transition-all shadow-lg flex items-center gap-2"
                >
                  🚀 Get Started
                </motion.button>
              ) : (
                <>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-xl transition-all shadow-md flex items-center gap-2"
                  >
                    🔑 Sign In
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-all shadow-md flex items-center gap-2"
                  >
                    🔓 Login
                  </motion.button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default GlassyNavbar;
