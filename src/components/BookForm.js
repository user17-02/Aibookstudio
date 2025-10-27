import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./bookform.css";

function BookForm() {
  const [title, setTitle] = useState("");
  const [bookType, setBookType] = useState("journal");
  const [pageCount, setPageCount] = useState(5);
  const [pageSize, setPageSize] = useState("A4");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleGenerate = async () => {
    if (!title) return alert("Please enter a title!");
    setLoading(true);

    try {
      const res = await fetch("http://127.0.0.1:8000/generate-book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          book_type: bookType,
          page_count: pageCount,
          page_size: pageSize,
        }),
      });

      const data = await res.json();
      if (data.preview_pages && data.preview_pages.length > 0) {
        sessionStorage.setItem("preview_pages", JSON.stringify(data.preview_pages));
        sessionStorage.setItem("cover_image", data.cover_image || "");
        sessionStorage.setItem("book_title", title);
        sessionStorage.setItem("page_size", pageSize);
        navigate("/preview");
      } else {
        alert("Failed to generate book pages. Please try again.");
      }
    } catch (err) {
      console.error(err);
      alert("Error generating book: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bookform-container">
      <div className="bookform-card">
        <h1>Create Your Book</h1>

        <div className="form-group">
          <label>Book Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Book Type</label>
          <select value={bookType} onChange={(e) => setBookType(e.target.value)}>
            <option value="journal">Journal</option>
            <option value="planner">Planner</option>
            <option value="puzzle">Puzzle</option>
          </select>
        </div>

        <div className="form-group">
          <label>Page Count</label>
          <input
            type="number"
            min={1}
            max={20}
            value={pageCount}
            onChange={(e) => setPageCount(Number(e.target.value))}
          />
        </div>

        <div className="form-group">
          <label>Page Size</label>
          <select value={pageSize} onChange={(e) => setPageSize(e.target.value)}>
            <option value="A4">A4</option>
            <option value="6x9">6×9</option>
          </select>
        </div>

        <button className="btn" onClick={handleGenerate} disabled={loading}>
          {loading ? "Generating..." : "Generate Book"}
        </button>
      </div>
    </div>
  );
}

export default BookForm;
