import os
import requests
import re
from typing import List, Dict
from dotenv import load_dotenv

load_dotenv()
FEATHERLESS_API_KEY = os.getenv("FEATHERLESS_API_KEY")

if not FEATHERLESS_API_KEY:
    raise ValueError("FEATHERLESS_API_KEY is missing in environment variables")

# ------------------------
# Helpers - text cleaning
# ------------------------
PAGE_RANGE_RE = re.compile(r'page\s*\d+\s*(?:to|-)\s*\d+', re.IGNORECASE)
MARKDOWN_RE = re.compile(r'[#*_]{1,}')
MULTI_NEWLINE_RE = re.compile(r'\n{3,}')


def clean_ai_text(text: str) -> str:
    """Clean Featherless AI generated text."""
    if not text:
        return ""
    txt = text.replace('\r\n', '\n').replace('\r', '\n')
    txt = PAGE_RANGE_RE.sub(' ', txt)
    txt = MARKDOWN_RE.sub('', txt)
    txt = MULTI_NEWLINE_RE.sub('\n\n', txt)
    return txt.strip()


# ------------------------
# AutoGen Orchestrator
# ------------------------
class AutoGenOrchestrator:
    def __init__(self, featherless_key: str = FEATHERLESS_API_KEY):
        self.featherless_key = featherless_key
        self.model = "themex1380/Gemma-2-9B-Uncensored"

    def _featherless_completions(self, prompt: str, max_tokens: int = 600) -> str:
        url = "https://api.featherless.ai/v1/completions"
        headers = {
            "Authorization": f"Bearer {self.featherless_key}",
            "Content-Type": "application/json",
        }
        payload = {
            "model": self.model,
            "prompt": prompt,
            "max_tokens": max_tokens,
            "temperature": 0.7,
        }
        resp = requests.post(url, json=payload, headers=headers, timeout=60)
        if resp.status_code != 200:
            raise Exception(f"Featherless API error {resp.status_code}: {resp.text}")
        j = resp.json()
        if isinstance(j, dict) and "choices" in j and j["choices"]:
            ch = j["choices"][0]
            return ch.get("text") or ch.get("message", {}).get("content", "") or ""
        return ""

    def generate_page(self, prompt: str, book_type: str = "journal") -> str:
        """Generate a single page for the book."""
        try:
            raw_text = self._featherless_completions(prompt)
            cleaned = clean_ai_text(raw_text)
            if not cleaned:
                return "Page content could not be generated."
            return cleaned
        except Exception as e:
            return f"Page content could not be generated. ({str(e)})"

    def generate_pages(self, title: str, num_pages: int = 5, book_type: str = "journal") -> List[Dict]:
        """Generate multiple pages for preview and PDF."""
        pages: List[Dict] = []
        for i in range(num_pages):
            prompt = (
                f"Create a printable page {i+1} for a {book_type} book titled '{title}'. "
                "Keep output plain text, short lines, and print-ready."
            )
            page_text = self.generate_page(prompt, book_type)
            pages.append({"content": page_text, "book_type": book_type})
        return pages
