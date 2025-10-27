import React, { useRef, useState, useEffect } from "react";
import HTMLFlipBook from "react-pageflip";
import pageTexture from "../assets/page-texture.jpg";
import logo from "../assets/Page Craft.png";
import "./preview.css";

function Preview() {
  const flipBookRef = useRef();
  const [previewPages, setPreviewPages] = useState([]);
  const [coverImage, setCoverImage] = useState(null);
  const [bookTitle, setBookTitle] = useState("Untitled Book");
  const [pageSize, setPageSize] = useState("A4");

  useEffect(() => {
    const pages = JSON.parse(sessionStorage.getItem("preview_pages") || "[]");
    const cover = sessionStorage.getItem("cover_image");
    const title = sessionStorage.getItem("book_title") || "Untitled Book";
    const size = sessionStorage.getItem("page_size") || "A4";

    setPreviewPages(Array.isArray(pages) ? pages : []);
    setCoverImage(cover || null);
    setBookTitle(title);
    setPageSize(size);
  }, []);

  const handleDownload = async () => {
    if (previewPages.length === 0) return alert("PDF not available!");
    try {
      const response = await fetch("http://127.0.0.1:8000/download-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: bookTitle,
          cover_image: coverImage,
          preview_pages: previewPages,
          page_size: pageSize,
        }),
      });

      if (!response.ok) throw new Error("PDF download failed");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${bookTitle}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert("PDF not available! Please generate your book again.");
      console.error(err);
    }
  };

  const renderPageContent = (page) => {
    const content = page?.content || "";
    return <div className="page-text">{content}</div>;
  };

  const renderPage = (page, idx) => (
    <div className="book-page" key={idx}>
      <img src={pageTexture} alt="texture" className="page-texture" />
      <div className="page-content">{renderPageContent(page)}</div>
    </div>
  );

  const renderBackCover = () => (
    <div className="book-page back-cover">
      <img src={pageTexture} alt="texture" className="page-texture" />
      <div className="back-cover-content">
        <img src={logo} alt="Page Craft Logo" className="back-logo" />
      </div>
    </div>
  );

  return (
    <div className="preview-container">
      <h1 className="preview-title">Book Preview</h1>

      {previewPages.length > 0 ? (
        <>
          <HTMLFlipBook
            className="flipbook"
            width={pageSize === "A4" ? 450 : 380}
            height={pageSize === "A4" ? 650 : 570}
            minWidth={pageSize === "A4" ? 400 : 350}
            maxWidth={pageSize === "A4" ? 500 : 400}
            minHeight={pageSize === "A4" ? 600 : 540}
            maxHeight={pageSize === "A4" ? 700 : 600}
            maxShadowOpacity={0.4}
            showCover={true}
            drawShadow={true}
            flippingTime={700}
            useMouseEvents={true}
            mobileScrollSupport={true}
            ref={flipBookRef}
            style={{ margin: "0 auto" }}
          >
            {/* Cover */}
            <div className="book-page cover-page">
              {coverImage ? (
                <>
                  <img
                    src={`data:image/png;base64,${coverImage}`}
                    alt="Cover"
                    className="cover-image"
                  />
                  <div className="cover-overlay">
                    <h1 className="cover-title">{bookTitle}</h1>
                  </div>
                </>
              ) : (
                <div className="cover-placeholder">
                  <h1>{bookTitle}</h1>
                </div>
              )}
            </div>

            {/* Content Pages */}
            {previewPages.map((page, idx) => renderPage(page || {}, idx))}

            {/* Back Cover */}
            {renderBackCover()}
          </HTMLFlipBook>

          <button className="download-btn" onClick={handleDownload}>
            Download PDF
          </button>
        </>
      ) : (
        <p className="no-preview">No preview available. Please generate a book first.</p>
      )}
    </div>
  );
}

export default Preview;
