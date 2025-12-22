// src/pages/SimilarityPage.js
import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function SimilarityPage() {
  const { token } = useAuth();
  const navigate = useNavigate();

  // language selection for back-translation
  const [srcLang, setSrcLang] = useState("en");
  const [tgtLang, setTgtLang] = useState("hi");

  const [original, setOriginal] = useState(null);
  const [translated, setTranslated] = useState(null);
  const [threshold, setThreshold] = useState(0.7);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lowSimLines, setLowSimLines] = useState([]);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [summary, setSummary] = useState(null);
  const [jsonUrl, setJsonUrl] = useState("");
  const [originalPreview, setOriginalPreview] = useState("");
  const [translatedPreview, setTranslatedPreview] = useState("");

  async function checkSimilarity(originalFile, translatedFile, threshold) {
    const formData = new FormData();
    formData.append("original", originalFile);
    formData.append("translated", translatedFile);
    formData.append("threshold", threshold);
    formData.append("srcLang", srcLang);
    formData.append("tgtLang", tgtLang);

    const res = await fetch("http://localhost:8007/api/similarity", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    if (!res.ok) throw new Error("Server error during similarity check");
    const data = await res.json();
    // backend already includes low_similarity filtered by its threshold
    const lowSim = data.low_similarity || [];
    return { data, lowSim };
  }

  const handleSubmit = async () => {
    if (!original || !translated) return setError("Upload both files!");
    setLoading(true);
    setError("");
    setLowSimLines([]);
    setSummary(null);
    setJsonUrl("");
    setProgress(0.1);
    setStatus("Starting similarity check (10%)...");

    try {
      const { data, lowSim } = await checkSimilarity(
        original,
        translated,
        threshold
      );
      setLowSimLines(lowSim);
      setSummary(data.summary || null);
      if (data.json_file) {
        setJsonUrl(`http://localhost:8007${data.json_file}`);
      }
      setProgress(1);
      setStatus("Similarity check complete (100%)");

      // Also navigate to manual review page with the full data
      navigate("/manual-review", {
        state: {
          report: data.report,
          threshold: data.summary?.threshold ?? threshold,
          summary: data.summary,
        },
      });
    } catch (err) {
      console.error(err);
      setError(err.message || "Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.pageContainer}>
      <div style={styles.hero}>
        <h2 style={styles.heroTitle}>Similarity Checker</h2>
        <p style={styles.heroText}>
          Upload your original and translated SRT files to see which lines have
          low semantic similarity and may need manual review.
        </p>
        <div style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Original SRT file</label>
            <input
              type="file"
              accept=".srt"
              style={styles.input}
              onChange={(e) => {
                const f = e.target.files[0];
                setOriginal(f);
                if (f) {
                  const reader = new FileReader();
                  reader.onload = () => {
                    setOriginalPreview(reader.result || "");
                  };
                  reader.readAsText(f);
                } else {
                  setOriginalPreview("");
                }
              }}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Translated SRT file</label>
            <input
              type="file"
              accept=".srt"
              style={styles.input}
              onChange={(e) => {
                const f = e.target.files[0];
                setTranslated(f);
                if (f) {
                  const reader = new FileReader();
                  reader.onload = () => {
                    setTranslatedPreview(reader.result || "");
                  };
                  reader.readAsText(f);
                } else {
                  setTranslatedPreview("");
                }
              }}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Source language (original file)</label>
            <select
              value={srcLang}
              onChange={(e) => setSrcLang(e.target.value)}
              style={styles.input}
            >
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
              <option value="hi">Hindi</option>
            </select>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Target language (translated file)</label>
            <select
              value={tgtLang}
              onChange={(e) => setTgtLang(e.target.value)}
              style={styles.input}
            >
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
              <option value="hi">Hindi</option>
            </select>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>
              Similarity threshold (0 – 1, lower = more tolerant)
            </label>
            <input
              type="number"
              min="0"
              max="1"
              step="0.01"
              value={threshold}
              onChange={(e) =>
                setThreshold(parseFloat(e.target.value) || 0.7)
              }
              style={styles.input}
            />
          </div>

          {progress > 0 && (
            <div style={{ marginBottom: "1rem" }}>
              <progress value={progress} max={1} style={{ width: "100%" }} />
              <div style={{ marginTop: "0.25rem", fontSize: "0.9rem" }}>
                {Math.round(progress * 100)}%
              </div>
            </div>
          )}

          {status && (
            <div style={{ marginBottom: "0.75rem", fontWeight: "500" }}>
              {status}
            </div>
          )}

          <button
            style={styles.button}
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? "Processing..." : "Check Similarity"}
          </button>

          {error && <p style={styles.error}>{error}</p>}

          {summary && (
            <div style={{ marginTop: "1.2rem", fontSize: "0.95rem" }}>
              <strong>Summary:</strong>
              <div>Threshold used: {summary.threshold}</div>
              {summary.average_similarity != null && (
                <div>
                  Average similarity: {summary.average_similarity.toFixed(3)}
                </div>
              )}
              {jsonUrl && (
                <div style={{ marginTop: "0.3rem" }}>
                  Full JSON report:{" "}
                  <a href={jsonUrl} target="_blank" rel="noreferrer">
                    Download
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {(originalPreview || translatedPreview || lowSimLines.length > 0) && (
        <div style={{ padding: "2rem" }}>
          <div style={styles.previewContainer}>
            {originalPreview && (
              <div style={styles.previewColumn}>
                <h3 style={styles.previewHeading}>Original SRT</h3>
                <pre style={styles.previewBox}>{originalPreview}</pre>
              </div>
            )}
            {translatedPreview && (
              <div style={styles.previewColumn}>
                <h3 style={styles.previewHeading}>Translated SRT</h3>
                <pre style={styles.previewBox}>{translatedPreview}</pre>
              </div>
            )}
          </div>

          {lowSimLines.length > 0 && (
            <div style={{ marginTop: "1.5rem" }}>
              <h3>
                Low similarity lines ({lowSimLines.length}) shown below (also
                available in Manual Review page):
              </h3>
              <ul>
                {lowSimLines.map((line) => (
                  <li key={line.index}>
                    <strong>Line {line.index}:</strong> {line.original} →{" "}
                    {line.translated} ({line.similarity.toFixed(2)})
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}


const styles = {
  pageContainer: {
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    backgroundColor: "#f5f6fa",
  },
  hero: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    padding: "3rem 2rem",
    background: "linear-gradient(to right, #dfe9f3, #ffffff)",
    borderRadius: "0 0 30% 30% / 10%",
    boxShadow: "0 6px 15px rgba(0,0,0,0.05)",
  },
  heroTitle: {
    fontSize: "2rem",
    marginBottom: "0.8rem",
    fontWeight: "bold",
    color: "#333",
  },
  heroText: {
    fontSize: "1rem",
    maxWidth: "650px",
    marginBottom: "2rem",
    color: "#555",
  },
  form: {
    backgroundColor: "#ffffff",
    padding: "2rem",
    borderRadius: "15px",
    width: "100%",
    maxWidth: "500px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
  },
  inputGroup: {
    marginBottom: "1rem",
    display: "flex",
    flexDirection: "column",
    textAlign: "left",
  },
  label: { marginBottom: "0.3rem", fontWeight: "500", color: "#333" },
  input: {
    padding: "0.5rem",
    borderRadius: "8px",
    border: "1px solid " + "#ccc",
    fontSize: "0.95rem",
  },
  button: {
    width: "100%",
    padding: "0.8rem",
    backgroundColor: "#6c63ff",
    color: "#fff",
    border: "none",
    borderRadius: "30px",
    fontWeight: "bold",
    cursor: "pointer",
    fontSize: "1rem",
    transition: "all 0.2s",
    boxShadow: "0 4px 10px rgba(108, 99, 255, 0.3)",
  },
  error: { color: "#ff6b6b", marginTop: "1rem" },
  previewContainer: { display: "flex", gap: "20px" },
  previewColumn: { flex: 1, minWidth: 0 },
  previewHeading: { marginBottom: "10px", textAlign: "center" },
  previewBox: {
    whiteSpace: "pre-wrap",
    border: "1px solid #ccc",
    padding: "10px",
    borderRadius: "5px",
    maxHeight: "300px",
    overflowY: "auto",
    backgroundColor: "#fafafa",
    fontFamily: "monospace",
    fontSize: "13px",
  },
};




