import React from "react";
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from "react-router-dom";
import logo from "./assets/Page Craft.png";
import "./App.css";

// Try to import your components
import Home from "./components/Home";
import BookForm from "./components/BookForm";
import Preview from "./components/Preview";

// Sanity check: log components
console.log("Home component:", Home);
console.log("BookForm component:", BookForm);
console.log("Preview component:", Preview);

function Navbar() {
  const location = useLocation();

  return (
    <nav className="navbar">
      <div className="nav-left">
        <img src={logo} alt="Logo" className="logo" />
        <h2 className="brand-name"></h2>
      </div>
      <div className="nav-right">
        <Link to="/" className={location.pathname === "/" ? "active" : ""}>
          Home
        </Link>
        <Link to="/form" className={location.pathname === "/form" ? "active" : ""}>
          Book Form
        </Link>
        <Link to="/preview" className={location.pathname === "/preview" ? "active" : ""}>
          Preview
        </Link>
      </div>
    </nav>
  );
}

function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={Home ? <Home /> : <div>Home component undefined!</div>} />
        <Route path="/form" element={BookForm ? <BookForm /> : <div>BookForm component undefined!</div>} />
        <Route path="/preview" element={Preview ? <Preview /> : <div>Preview component undefined!</div>} />
      </Routes>
    </Router>
  );
}

export default App;
