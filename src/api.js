import axios from "axios";

const API_BASE = "http://localhost:8000"; // Your FastAPI backend URL

// Generate book (AI + schema validation)
export async function generateBook(form) {
  const resp = await axios.post(`${API_BASE}/generate`, form);
  return resp.data;
}

// Export PDF
export async function exportPDF(form) {
  const resp = await axios.post(`${API_BASE}/export_pdf`, form, {
    responseType: "blob", // important for downloading files
  });
  return resp;
}
