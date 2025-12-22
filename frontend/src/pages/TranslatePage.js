// src/pages/TranslatePage.js
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const languages = [
  { code: "en", name: "English" },
  { code: "es", name: "Spanish" },
  { code: "fr", name: "French" },
  { code: "de", name: "German" },
  { code: "hi", name: "Hindi" },
];

export default function TranslatePage() {
  const { token } = useAuth();
  const [file, setFile] = useState(null);
  const [srcLang, setSrcLang] = useState("en");
  const [tgtLang, setTgtLang] = useState("es");
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [originalPreview, setOriginalPreview] = useState("");
  const [translatedPreview, setTranslatedPreview] = useState("");

  const handleTranslate = async () => {
    if (!file) return;
    // show immediate feedback
    setProgress(0.1);
    setStatus("Starting translation (10%)...");
    setError("");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("srcLang", srcLang);
    formData.append("tgtLang", tgtLang);

    try {
      const res = await fetch("http://localhost:8007/api/translate", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.error || "Backend returned an error");
      }

      // backend returns a single JSON object once translation is done
      const data = await res.json();

      const finalProgress = data.progress || 1;
      setProgress(finalProgress);

      if (data.srt_file) {
        const srtUrl = `http://localhost:8007${data.srt_file}`;
        const jsonUrl = data.json_file
          ? `http://localhost:8007${data.json_file}`
          : null;

        let msg = `Translation complete!`;
        setStatus(msg);

        // fetch translated SRT text for inline preview
        try {
          const srtRes = await fetch(srtUrl);
          const srtText = await srtRes.text();
          setTranslatedPreview(srtText);
        } catch (e) {
          console.error("Failed to fetch translated SRT for preview", e);
        }
      } else {
        setStatus("Translation completed successfully.");
      }
    } catch (err) {
      console.error(err);
      setError("Translation failed. Check console for details.");
      setStatus("");
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Translate SRT</h2>

      <div style={styles.row}>
        <label>Source Language:</label>
        <select
          value={srcLang}
          onChange={(e) => setSrcLang(e.target.value)}
          style={styles.select}
        >
          {languages.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.name}
            </option>
          ))}
        </select>
      </div>

      <div style={styles.row}>
        <label>Target Language:</label>
        <select
          value={tgtLang}
          onChange={(e) => setTgtLang(e.target.value)}
          style={styles.select}
        >
          {languages.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.name}
            </option>
          ))}
        </select>
      </div>

      <input
        type="file"
        accept=".srt"
        onChange={(e) => {
          const f = e.target.files[0];
          setFile(f);

          // read original file for preview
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
        style={styles.fileInput}
      />

      <button onClick={handleTranslate} disabled={!file} style={styles.button}>
        Translate
      </button>

      {progress > 0 && (
        <div style={styles.progressContainer}>
          <progress value={progress} max={1} style={styles.progressBar} />
          <span>{Math.round(progress * 100)}%</span>
        </div>
      )}

      {status && <p style={styles.status}>{status}</p>}
      {error && <p style={styles.error}>{error}</p>}

      {(originalPreview || translatedPreview) && (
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
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "900px",
    margin: "50px auto",
    padding: "20px",
    border: "1px solid #ddd",
    borderRadius: "10px",
    fontFamily: "Arial, sans-serif",
  },
  heading: { textAlign: "center", marginBottom: "20px" },
  row: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "15px",
  },
  select: { padding: "5px 10px", fontSize: "16px" },
  fileInput: { display: "block", margin: "20px auto" },
  button: {
    display: "block",
    margin: "10px auto",
    padding: "10px 20px",
    fontSize: "16px",
    cursor: "pointer",
    backgroundColor: "#007bff",
    color: "white",
    border: "none",
    borderRadius: "5px",
  },
  progressContainer: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginTop: "20px",
  },
  progressBar: { flex: 1, height: "15px" },
  status: { textAlign: "center", marginTop: "15px", fontWeight: "bold" },
  error: { textAlign: "center", marginTop: "15px", color: "red" },
  previewContainer: { display: "flex", gap: "20px", marginTop: "30px" },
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
