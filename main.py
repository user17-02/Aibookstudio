# ------------------------
# main.py (Full Professional KDP-ready with Word Search + 6x9 Support)
# ------------------------
import os
import io
import re
import base64
import tempfile
import random
import string
import requests
from fastapi import FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib.units import inch
from dotenv import load_dotenv

from autogen_orchestrator import AutoGenOrchestrator

# ------------------------
# Environment Setup
# ------------------------
load_dotenv()

FEATHERLESS_API_KEY = os.getenv("FEATHERLESS_API_KEY")
REPLICATE_API_TOKEN = os.getenv("REPLICATE_API_TOKEN")

if not FEATHERLESS_API_KEY:
    raise ValueError("❌ FEATHERLESS_API_KEY missing in .env")
if not REPLICATE_API_TOKEN:
    raise ValueError("❌ REPLICATE_API_TOKEN missing in .env")

# ------------------------
# App Setup
# ------------------------
app = FastAPI(title="AI Book Studio Backend")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

orchestrator = AutoGenOrchestrator()

# ------------------------
# Request Schemas
# ------------------------
class GenerateBookRequest(BaseModel):
    title: str
    book_type: str  # journal | planner | puzzle
    page_count: int = 5
    page_size: str = "A4"


class PageContent(BaseModel):
    content: str
    book_type: str


class PDFRequest(BaseModel):
    title: str
    preview_pages: list[PageContent]
    cover_image: str | None = None
    page_size: str = "A4"

# ------------------------
# Helper Functions
# ------------------------
def generate_cover(title: str, book_type: str) -> str | None:
    try:
        import replicate
        client = replicate.Client(api_token=REPLICATE_API_TOKEN)
        model_version = "stability-ai/sdxl:7762fd07cf82c948538e41f63f77d685e02b063e37e496e96eefd46c929f9bdc"
        prompt = f"Minimal, elegant book cover for a {book_type} titled '{title}', clean typography, professional layout, KDP ready"
        output = client.run(model_version, input={"prompt": prompt, "width": 1024, "height": 1536})
        img_url = output[0] if isinstance(output, list) else output
        if img_url:
            r = requests.get(img_url, timeout=30)
            if r.status_code == 200:
                return base64.b64encode(r.content).decode()
    except Exception as e:
        print("⚠️ Cover generation failed:", e)
    return None


# ✅ Added Helper for Page Size
def get_page_size(size_name: str):
    """Return ReportLab page size tuple based on user selection."""
    if size_name and size_name.lower() in ["6x9", "6*9", "6 by 9"]:
        return (6 * inch, 9 * inch)
    return A4  # default


# ------------------------
# PDF Drawing Functions
# ------------------------
def draw_journal_page(c, width, height, content=None, page_number=None):
    c.setFont("Helvetica-Bold", 24)
    c.drawCentredString(width / 2, height - 80, "Journal")

    c.setFont("Helvetica", 12)
    c.drawString(80, height - 110, "Date: ________________________________")

    start_y = height - 140
    line_height = 20
    num_lines = 20
    for i in range(num_lines):
        y = start_y - i * line_height
        c.line(80, y, width - 80, y)

    if content:
        text = c.beginText(85, start_y)
        text.setFont("Helvetica", 11)
        for i, line in enumerate(content.split("\n")[:num_lines]):
            y_offset = start_y - i * line_height + 3
            text.setTextOrigin(85, y_offset)
            text.textLine(line)
        c.drawText(text)

    if page_number:
        c.setFont("Helvetica", 10)
        c.drawRightString(width - 80, 20, str(page_number))


def draw_planner_page(c, width, height, content=None, page_number=None):
    c.setFont("Helvetica-Bold", 24)
    c.drawCentredString(width / 2, height - 80, "Planner")

    margin_x = 80
    margin_top = 120
    margin_bottom = 50
    box_width = width - 2 * margin_x

    # Define sections and their desired lines
    sections = [
        {"title": "Date:", "lines": 1},
        {"title": "To-Do List:", "lines": 5},
        {"title": "Appointments:", "lines": 3},
        {"title": "Notes:", "lines": 6},
    ]

    # Calculate total available vertical space
    total_space = height - margin_top - margin_bottom
    total_lines = sum(sec["lines"] for sec in sections)
    line_height = total_space / (total_lines + len(sections))  # extra space for section titles

    current_y = height - margin_top

    # Draw sections
    c.setFont("Helvetica-Bold", 14)
    for sec in sections:
        # Draw section title
        c.drawString(margin_x, current_y, sec["title"])
        current_y -= line_height

        # Draw section lines or boxes
        c.setFont("Helvetica", 11)
        for _ in range(sec["lines"]):
            if sec["title"] == "Notes:":
                c.line(margin_x, current_y, margin_x + box_width, current_y)
            else:
                c.rect(margin_x, current_y - line_height + 2, box_width, line_height - 2, stroke=1, fill=0)
            current_y -= line_height

        # Extra spacing after section
        current_y -= line_height / 2

    # Optional content filling
    if content:
        lines = content.split("\n")
        line_idx = 0
        current_y = height - margin_top - line_height  # start below Date
        for sec in sections[1:]:  # skip Date
            for _ in range(sec["lines"]):
                if line_idx < len(lines):
                    c.drawString(margin_x + 5, current_y - line_height + 5, lines[line_idx])
                    line_idx += 1
                current_y -= line_height
            current_y -= line_height / 2  # spacing between sections

    # Page number
    if page_number:
        c.setFont("Helvetica", 10)
        c.drawRightString(width - 80, 20, str(page_number))


# ------------------------
# Word Search Puzzle Functions
# ------------------------
def generate_word_search(words, grid_size=9):
    """Create a word search grid with given words."""
    grid = [["" for _ in range(grid_size)] for _ in range(grid_size)]
    directions = [(0,1),(1,0),(1,1),(-1,1)]  # Right, Down, Diagonal, Anti-diagonal

    for word in words:
        placed = False
        attempts = 0
        while not placed and attempts < 50:
            attempts += 1
            dir_x, dir_y = random.choice(directions)
            if dir_x == 0:
                max_x = grid_size - 1
            else:
                max_x = grid_size - len(word) if dir_x>0 else len(word)-1
            if dir_y == 0:
                max_y = grid_size - 1
            else:
                max_y = grid_size - len(word) if dir_y>0 else len(word)-1
            start_x = random.randint(0, max_x)
            start_y = random.randint(0, max_y)
            fits = True
            for i, ch in enumerate(word.upper()):
                x = start_x + i * dir_x
                y = start_y + i * dir_y
                if grid[y][x] not in ("", ch):
                    fits = False
                    break
            if fits:
                for i, ch in enumerate(word.upper()):
                    x = start_x + i * dir_x
                    y = start_y + i * dir_y
                    grid[y][x] = ch
                placed = True

    # Fill empty spaces
    for y in range(grid_size):
        for x in range(grid_size):
            if grid[y][x] == "":
                grid[y][x] = random.choice(string.ascii_uppercase)
    return ["".join(row) for row in grid]


def draw_puzzle_page(c, width, height, content=None, page_number=None):
    c.setFont("Helvetica-Bold", 24)
    c.drawCentredString(width / 2, height - 80, "Puzzle")

    start_y = height - 130
    line_height = 18
    c.setFont("Courier", 14)

    # Extract words from content if available
    words = []
    if content:
        words = re.findall(r"\b\w{3,8}\b", content.upper())
        words = words[:7] if len(words) > 7 else words
    if not words:
        words = ["BOOK", "READ", "WRITE", "STORY", "PAGE"]

    grid = generate_word_search(words)

    for i, row in enumerate(grid):
        y = start_y - i * line_height
        c.drawString(100, y, " ".join(row))

    # Draw word list
    c.setFont("Helvetica-Bold", 12)
    word_y = start_y - len(grid) * line_height - 30
    word_x = 120
    for i, word in enumerate(words):
        if i < 3:
            c.drawString(word_x + i * 100, word_y, word)
        else:
            c.drawString(word_x + (i - 3) * 120, word_y - 25, word)

    if page_number:
        c.setFont("Helvetica", 10)
        c.drawRightString(width - 80, 20, str(page_number))


# ------------------------
# Generic Functions
# ------------------------
def draw_cover(c, width, height, title: str, cover_b64: str | None):
    if cover_b64:
        try:
            img_data = base64.b64decode(cover_b64)
            with tempfile.NamedTemporaryFile(delete=False, suffix=".png") as tf:
                tf.write(img_data)
                tf.flush()
                c.drawImage(tf.name, 0, 0, width=width, height=height, preserveAspectRatio=True)
        except Exception as e:
            print("⚠️ Failed to draw cover:", e)
    c.setFont("Helvetica-Bold", 28)
    c.drawCentredString(width / 2, height - 1.0 * inch, title)


def draw_page(c, width, height, page_idx, page: PageContent):
    content = page.content
    book_type = page.book_type.lower()
    if book_type == "journal":
        draw_journal_page(c, width, height, content, page_number=page_idx)
    elif book_type == "planner":
        draw_planner_page(c, width, height, content, page_number=page_idx)
    elif book_type == "puzzle":
        draw_puzzle_page(c, width, height, content, page_number=page_idx)
    else:
        margin = 0.7 * inch
        c.setFont("Helvetica", 12)
        y = height - 1.0 * inch
        for line in content.split("\n"):
            if y < 0.7 * inch:
                c.showPage()
                y = height - 1.0 * inch
            c.drawString(margin, y, line)
            y -= 14
        c.setFont("Helvetica", 10)
        c.drawRightString(width - 80, 20, str(page_idx))


# ------------------------
# API Endpoints
# ------------------------
@app.post("/generate-book")
def generate_book(req: GenerateBookRequest):
    try:
        pages = orchestrator.generate_pages(
            title=req.title,
            num_pages=req.page_count,
            book_type=req.book_type
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AutoGen generation failed: {e}")

    cover_image = generate_cover(req.title, req.book_type)
    return {"title": req.title, "preview_pages": pages, "cover_image": cover_image}


@app.post("/download-pdf")
def download_pdf(req: PDFRequest):
    buffer = io.BytesIO()

    # ✅ Use selected page size (A4 or 6x9)
    page_size = get_page_size(req.page_size)
    c = canvas.Canvas(buffer, pagesize=page_size)
    width, height = page_size

    draw_cover(c, width, height, req.title, req.cover_image)
    c.showPage()

    for idx, page in enumerate(req.preview_pages, start=1):
        draw_page(c, width, height, idx, page)
        c.showPage()

    c.save()
    pdf_bytes = buffer.getvalue()
    buffer.close()

    safe_filename = re.sub(r"[^A-Za-z0-9 _-]", "", req.title)
    headers = {"Content-Disposition": f'attachment; filename=\"{safe_filename}.pdf\"'}
    return Response(content=pdf_bytes, media_type="application/pdf", headers=headers)


@app.get("/")
def root():
    return {"status": "✅ AI Book Studio Backend running successfully"}
