import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, Calendar, Puzzle, Bot, FileText, Settings } from "lucide-react";

const samplePages = {
  journal: [
    "Dear Diary,\nToday I felt amazing!\nWent for a morning walk and enjoyed the sun.",
    "Reflections:\nLearned something new about myself today.",
  ],
  planner: [
    "Date: ________\nTo-Do:\n1. ________\n2. ________\n3. ________",
    "Appointments:\n- Meeting at 10AM\n- Lunch with friend\n- Gym at 6PM",
  ],
  puzzle: [
    "Word Search: BOOK, READ, WRITE, STORY, PAGE",
    "Word Search: AI, JOURNAL, PLANNER, FUN, PUZZLE",
  ],
};

const Home = () => {
  const [activeBook, setActiveBook] = useState("journal");
  const [pageIndex, setPageIndex] = useState(0);
  const navigate = useNavigate(); // ✅ Hook for navigation

  const goToForm = () => {
    navigate("/form");
  };

  const styles = {
    body: {
      fontFamily: "'Inter', sans-serif",
      lineHeight: 1.6,
      color: "#333",
      background: "#f9f9fb",
    },
    hero: {
      background: "linear-gradient(135deg, #4f46e5, #6366f1)",
      color: "#fff",
      textAlign: "center",
      padding: "100px 20px 80px",
      position: "relative",
      overflow: "hidden",
    },
    heroH1: { fontSize: "3rem", fontWeight: 700, marginBottom: "20px" },
    heroP: { fontSize: "1.25rem", maxWidth: "700px", margin: "0 auto 30px" },
    btn: {
      backgroundColor: "#fff",
      color: "#4f46e5",
      padding: "15px 30px",
      borderRadius: "10px",
      fontWeight: 600,
      margin: "0 10px",
      display: "inline-block",
      cursor: "pointer",
      transition: "0.3s",
      border: "none",
    },
    circle: { position: "absolute", borderRadius: "50%", opacity: 0.3 },
    circle1: {
      width: "300px",
      height: "300px",
      backgroundColor: "#c7d2fe",
      top: "-100px",
      left: "-100px",
    },
    circle2: {
      width: "400px",
      height: "400px",
      backgroundColor: "#a5b4fc",
      bottom: "-150px",
      right: "-150px",
    },
    section: {
      maxWidth: "1200px",
      margin: "80px auto",
      textAlign: "center",
      padding: "0 20px",
    },
    sectionH2: { fontSize: "2.5rem", marginBottom: "50px" },
    cardContainer: {
      display: "flex",
      flexWrap: "wrap",
      gap: "30px",
      justifyContent: "center",
    },
    card: {
      background: "#fff",
      borderRadius: "15px",
      boxShadow: "0 10px 20px rgba(0,0,0,0.1)",
      padding: "30px 20px",
      width: "280px",
      cursor: "pointer",
      transition: "0.3s",
    },
    cardHover: { transform: "translateY(-10px)" },
    cardIcon: { color: "#4f46e5", marginBottom: "15px" },
    features: {
      backgroundColor: "#f3f4f6",
      padding: "80px 20px",
      textAlign: "center",
    },
    featureList: {
      display: "flex",
      flexWrap: "wrap",
      gap: "30px",
      justifyContent: "center",
    },
    feature: {
      background: "#fff",
      borderRadius: "15px",
      padding: "30px 20px",
      width: "280px",
      boxShadow: "0 8px 15px rgba(0,0,0,0.1)",
    },
    cta: { textAlign: "center", padding: "80px 20px" },
    ctaBtn: {
      backgroundColor: "#4f46e5",
      color: "#fff",
      padding: "15px 40px",
      borderRadius: "10px",
      fontWeight: 600,
      cursor: "pointer",
      transition: "0.3s",
      border: "none",
    },
    carousel: {
      marginTop: "50px",
      padding: "20px",
      background: "#fff",
      borderRadius: "15px",
      maxWidth: "600px",
      marginLeft: "auto",
      marginRight: "auto",
      boxShadow: "0 10px 20px rgba(0,0,0,0.1)",
    },
    carouselContent: {
      minHeight: "150px",
      fontFamily: "monospace",
      whiteSpace: "pre-line",
      textAlign: "left",
      padding: "20px",
      border: "1px dashed #ccc",
      borderRadius: "10px",
      marginBottom: "20px",
    },
    carouselBtn: {
      margin: "0 10px",
      padding: "10px 20px",
      borderRadius: "8px",
      border: "none",
      cursor: "pointer",
      fontWeight: 600,
      backgroundColor: "#4f46e5",
      color: "#fff",
      transition: "0.3s",
    },
  };

  const nextPage = () => {
    setPageIndex((prev) => (prev + 1) % samplePages[activeBook].length);
  };

  const prevPage = () => {
    setPageIndex(
      (prev) => (prev - 1 + samplePages[activeBook].length) %
      samplePages[activeBook].length
    );
  };

  const icons = {
    journal: <BookOpen size={50} color="#4f46e5" />,
    planner: <Calendar size={50} color="#4f46e5" />,
    puzzle: <Puzzle size={50} color="#4f46e5" />,
  };

  const featureIcons = {
    "AI-Powered Generation": <Bot size={50} color="#4f46e5" />,
    "Print-Ready PDF": <FileText size={50} color="#4f46e5" />,
    "Customizable Pages": <Settings size={50} color="#4f46e5" />,
  };

  return (
    <div style={styles.body}>
      {/* Hero Section */}
      <section style={styles.hero}>
        <h1 style={styles.heroH1}>AI Low-Content Book Studio</h1>
        <p style={styles.heroP}>
          Create Journals, Planners & Puzzle Books effortlessly with AI-powered generation.
          Export print-ready PDFs for KDP.
        </p>
        <div>
          <button style={styles.btn} onClick={goToForm}>Generate Book</button>
          <button style={styles.btn} onClick={goToForm}>Learn More</button>
        </div>
        <div style={{ ...styles.circle, ...styles.circle1 }}></div>
        <div style={{ ...styles.circle, ...styles.circle2 }}></div>
      </section>

      {/* Book Types */}
      <section style={styles.section}>
        <h2 style={styles.sectionH2}>Select Your Book Type</h2>
        <div style={styles.cardContainer}>
          {["journal", "planner", "puzzle"].map((type) => (
            <div
              key={type}
              style={{
                ...styles.card,
                ...(activeBook === type ? { border: "3px solid #4f46e5" } : {}),
              }}
              onClick={() => {
                setActiveBook(type);
                setPageIndex(0);
              }}
            >
              <div style={styles.cardIcon}>{icons[type]}</div>
              <h3>{type.charAt(0).toUpperCase() + type.slice(1)}</h3>
              <p>
                {type === "journal" &&
                  "Structured pages for thoughts and reflections."}
                {type === "planner" &&
                  "Organize daily tasks, appointments, and notes."}
                {type === "puzzle" &&
                  "Fun word search and activity pages for engagement."}
              </p>
            </div>
          ))}
        </div>

        {/* Carousel Preview */}
        <div style={styles.carousel}>
          <h3 style={{ marginBottom: "15px" }}>Preview Page ({pageIndex + 1})</h3>
          <div style={styles.carouselContent}>
            {samplePages[activeBook][pageIndex]}
          </div>
          <div>
            <button style={styles.carouselBtn} onClick={prevPage}>
              Previous
            </button>
            <button style={styles.carouselBtn} onClick={nextPage}>
              Next
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section style={styles.features}>
        <h2 style={styles.sectionH2}>Features</h2>
        <div style={styles.featureList}>
          {Object.entries(featureIcons).map(([title, icon]) => (
            <div key={title} style={styles.feature}>
              <div style={styles.cardIcon}>{icon}</div>
              <h3>{title}</h3>
              <p>
                {title === "AI-Powered Generation" &&
                  "Automatically generate content for journals, planners, and puzzle books using advanced AI models."}
                {title === "Print-Ready PDF" &&
                  "Export your books to KDP-compliant PDFs (A4 or 6x9) with professional layouts."}
                {title === "Customizable Pages" &&
                  "Adjust page counts, sections, and content to suit your audience."}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Call to Action */}
      <section style={styles.cta}>
        <h2 style={styles.sectionH2}>Ready to Create Your Book?</h2>
        <button style={styles.ctaBtn} onClick={goToForm}>
          Start Now
        </button>
      </section>

      {/* Footer */}
      <footer
        style={{
          backgroundColor: "#4f46e5",
          color: "#fff",
          textAlign: "center",
          padding: "20px",
        }}
      >
        © 2025 AI Book Studio. All rights reserved.
      </footer>
    </div>
  );
};

export default Home;
