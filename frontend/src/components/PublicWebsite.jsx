
import { useEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowRight,
  ShieldCheck,
  MapPin,
  HeartHandshake,
  Droplets,
  Utensils,
  HeartPulse,
  Home,
  Menu,
  X,
  CheckCircle2,
  Send,
  Users,
  BrainCircuit,
  Globe2,
  Mic,
  Square,
  AudioLines,
  Languages,
  RefreshCw,
  Upload,
  FileAudio,
  Trash2,
} from "lucide-react";

import {
  submitReport,
  transcribeAudio,
} from "../services/api";

const styles = {
  page: {
    minHeight: "100vh",
    background: "#fbfcfa",
    color: "#263d32",
    fontFamily: "Inter, Arial, sans-serif",
  },
  container: {
    width: "min(1160px, 91%)",
    margin: "0 auto",
  },
  button: {
    background: "#347b50",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    padding: "13px 21px",
    fontWeight: 700,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "9px",
    textDecoration: "none",
  },
};

export default function PublicWebsite() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [anonymous, setAnonymous] = useState(true);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState("");

  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [transcribing, setTranscribing] = useState(false);
  const [language, setLanguage] = useState("Auto-detect");
  const [audioError, setAudioError] = useState("");

  const recorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const streamRef = useRef(null);
  const recordingStartedAtRef = useRef(null);
  const audioUrlRef = useRef(null);

  useEffect(() => {
    return () => {
      if (
        recorderRef.current &&
        recorderRef.current.state !== "inactive"
      ) {
        recorderRef.current.stop();
      }

      streamRef.current?.getTracks().forEach((track) => track.stop());

      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }
    };
  }, []);

  function setSelectedAudio(file) {
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }

    setAudioBlob(file);

    if (file) {
      audioUrlRef.current = URL.createObjectURL(file);
    }
  }

  // START RECORDING
  async function startRecording() {
    setAudioError("");
    setSelectedAudio(null);
    audioChunksRef.current = [];

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          "Audio recording is unavailable. Please use HTTPS or localhost."
        );
      }

      if (!window.MediaRecorder) {
        throw new Error("Your browser does not support audio recording.");
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      streamRef.current = stream;

      const supportedTypes = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/ogg;codecs=opus",
        "audio/ogg",
      ];

      let mimeType = "";

      for (const type of supportedTypes) {
        if (MediaRecorder.isTypeSupported(type)) {
          mimeType = type;
          break;
        }
      }

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      recorderRef.current = recorder;
      audioChunksRef.current = [];
      recordingStartedAtRef.current = Date.now();

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
          console.log("Audio chunk received:", event.data.size, "bytes");
        }
      };

      recorder.onstop = () => {
        const durationSeconds = recordingStartedAtRef.current
          ? (
              (Date.now() - recordingStartedAtRef.current) / 1000
            ).toFixed(2)
          : "Unknown";

        const blob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });

        console.log("RECORDING FINISHED:", {
          mimeType: recorder.mimeType,
          blobType: blob.type,
          sizeBytes: blob.size,
          sizeKB: (blob.size / 1024).toFixed(2),
          durationSeconds,
          chunks: audioChunksRef.current.length,
        });

        setSelectedAudio(blob);

        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;

        setIsRecording(false);

        if (blob.size === 0) {
          setAudioError(
            "No audio was captured. Check your microphone and try again."
          );
        } else if (blob.size < 1000) {
          setAudioError(
            "The recording is too small. Please record for at least 3 seconds."
          );
        }
      };

      recorder.onerror = (event) => {
        console.error("Recording error:", event);

        setAudioError("Recording failed. Please try again.");
        setIsRecording(false);

        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      };

      recorder.start(1000);
      setIsRecording(true);

      console.log("Recording started:", recorder.mimeType);
    } catch (err) {
      console.error("Microphone error:", err);

      setAudioError(
        err.message ||
          "Microphone access failed. Please allow microphone permission."
      );

      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;

      setIsRecording(false);
    }
  }

  // STOP RECORDING
  function stopRecording() {
    const recorder = recorderRef.current;

    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
    }
  }

  // UPLOAD AUDIO FILE
  function handleAudioUpload(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    setAudioError("");

    if (file.size > 10 * 1024 * 1024) {
      setAudioError("Audio file must be smaller than 10 MB.");
      event.target.value = "";
      return;
    }

    const extension = file.name.split(".").pop().toLowerCase();

    const mimeByExtension = {
      wav: "audio/wav",
      mp3: "audio/mpeg",
      m4a: "audio/mp4",
      webm: "audio/webm",
      ogg: "audio/ogg",
      aac: "audio/aac",
      flac: "audio/flac",
    };

    const allowedTypes = Object.values(mimeByExtension);

    let mimeType = (file.type || "").toLowerCase().split(";")[0];

    if (mimeType === "audio/x-wav") {
      mimeType = "audio/wav";
    }

    if (!allowedTypes.includes(mimeType)) {
      mimeType = mimeByExtension[extension];
    }

    if (!mimeType) {
      setAudioError(
        "Unsupported audio format. Upload MP3, WAV, M4A, OGG, WEBM, AAC or FLAC."
      );
      event.target.value = "";
      return;
    }

    const audioFile =
      file.type === mimeType
        ? file
        : new File([file], file.name, {
            type: mimeType,
            lastModified: file.lastModified,
          });

    setSelectedAudio(audioFile);

    console.log("UPLOADED AUDIO:", {
      name: audioFile.name,
      type: audioFile.type,
      size: audioFile.size,
    });
  }

  // REMOVE SELECTED AUDIO
  function removeAudio() {
    setSelectedAudio(null);
    setAudioError("");

    const uploadInput = document.getElementById("cs-audio-upload");
    if (uploadInput) uploadInput.value = "";
  }

  // TRANSCRIBE AUDIO
  async function handleTranscription() {
    if (!audioBlob || audioBlob.size === 0) {
      setAudioError("Please record or upload an audio file first.");
      return;
    }

    if (audioBlob.size > 10 * 1024 * 1024) {
      setAudioError("Audio file must be smaller than 10 MB.");
      return;
    }

    if (audioBlob.size < 1000) {
      setAudioError("Audio file is too small. Please select a longer recording.");
      return;
    }

    setTranscribing(true);
    setAudioError("");

    console.log("AUDIO DETAILS:", {
      type: audioBlob.type,
      sizeBytes: audioBlob.size,
      sizeKB: (audioBlob.size / 1024).toFixed(2),
      language,
    });

    try {
      const result = await transcribeAudio(audioBlob, language);

      console.log(
        "FULL TRANSCRIPTION RESPONSE:",
        JSON.stringify(result, null, 2)
      );

      const transcript = result.transcript?.trim();

      if (!transcript) {
        throw new Error(
          "No understandable speech was detected. Please try another recording."
        );
      }

      if (transcript === "00:01" || transcript === "00:00") {
        throw new Error(
          "Gemini returned a timestamp instead of speech. Please try another recording."
        );
      }

      setDescription((previous) =>
        previous.trim()
          ? `${previous.trim()}\n${transcript}`
          : transcript
      );

      removeAudio();
    } catch (err) {
      console.error("TRANSCRIPTION ERROR:", err);

      setAudioError(
        err.message || "Audio transcription failed. Please try again."
      );
    } finally {
      setTranscribing(false);
    }
  }

  // SUBMIT REPORT
  async function handleSubmit(event) {
    event.preventDefault();

    if (!description.trim()) {
      setError("Please describe the community need.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess(null);

    try {
      const result = await submitReport({
        description: description.trim(),
        location: location.trim() || null,
        is_anonymous: anonymous,
      });

      setSuccess(result.report_id);
      setDescription("");
      setLocation("");
      setAnonymous(true);
      removeAudio();
    } catch (err) {
      setError(err.message || "Your report could not be submitted.");
    } finally {
      setLoading(false);
    }
  }

  const closeMenu = () => setMenuOpen(false);

  return (
    <div style={styles.page}>
      <style>{`
        * { box-sizing: border-box; }
        html { scroll-behavior: smooth; }

        .cs-nav a {
          color: #52685a;
          text-decoration: none;
          font-size: 14px;
          font-weight: 600;
        }

        .cs-nav a:hover { color: #347b50; }

        .cs-hero {
          display: grid;
          grid-template-columns: 1.15fr .85fr;
          gap: 45px;
          align-items: center;
          padding: 78px 0 85px;
        }

        .cs-hero h1 {
          font-size: clamp(38px, 5vw, 62px);
          line-height: 1.1;
          letter-spacing: -2px;
          margin: 18px 0;
          color: #203c2d;
        }

        .cs-hero p {
          color: #68796d;
          line-height: 1.8;
          font-size: 16px;
          max-width: 570px;
        }

        .cs-hero-card {
          background: linear-gradient(145deg, #e7f2e8, #f3f7ed);
          border-radius: 25px;
          padding: 35px;
          min-height: 350px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          position: relative;
          overflow: hidden;
        }

        .cs-section { padding: 75px 0; }

        .cs-section-title {
          font-size: 34px;
          margin: 9px 0 12px;
          color: #203c2d;
          letter-spacing: -1px;
        }

        .cs-muted { color: #718075; line-height: 1.7; }

        .cs-feature-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 18px;
          margin-top: 35px;
        }

        .cs-feature {
          background: white;
          border: 1px solid #e5ece5;
          border-radius: 15px;
          padding: 25px;
        }

        .cs-icon {
          width: 47px;
          height: 47px;
          border-radius: 12px;
          background: #eaf4eb;
          color: #347b50;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .cs-form {
          background: white;
          border: 1px solid #e2eae3;
          border-radius: 18px;
          padding: 30px;
          box-shadow: 0 8px 30px rgba(37, 67, 44, .05);
        }

        .cs-form label {
          display: block;
          color: #354b3c;
          font-size: 13px;
          font-weight: 700;
          margin: 17px 0 8px;
        }

        .cs-form input:not([type=checkbox]),
        .cs-form textarea,
        .cs-form select {
          width: 100%;
          padding: 13px 14px;
          border: 1px solid #dce6dd;
          border-radius: 8px;
          outline: none;
          font: inherit;
          font-size: 14px;
          background: #fff;
          color: #263d32;
        }

        .cs-form input:focus,
        .cs-form textarea:focus,
        .cs-form select:focus {
          border-color: #55966a;
          box-shadow: 0 0 0 3px rgba(85,150,106,.1);
        }

        .cs-form textarea {
          resize: vertical;
          min-height: 125px;
        }

        .cs-form input[type=checkbox] { accent-color: #347b50; }

        .cs-submit {
          width: 100%;
          margin-top: 20px;
          padding: 14px;
          background: #347b50;
          color: white;
          border: 0;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
        }

        .cs-submit:disabled {
          opacity: .6;
          cursor: wait;
        }

        .cs-audio-box {
          background: #f3f8f2;
          border: 1px solid #dce9dc;
          border-radius: 12px;
          padding: 16px;
          margin: 12px 0 18px;
        }

        .cs-audio-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 11px 14px;
          border-radius: 8px;
          border: 0;
          background: #347b50;
          color: white;
          font-weight: 700;
          font-size: 13px;
          cursor: pointer;
        }

        .cs-audio-button:disabled {
          opacity: .55;
          cursor: not-allowed;
        }

        .cs-audio-secondary {
          background: white;
          color: #347b50;
          border: 1px solid #cbdccd;
        }

        .cs-upload-label {
          display: flex !important;
          align-items: center;
          gap: 8px;
          padding: 13px;
          margin-top: 15px !important;
          border: 1px dashed #9bb9a0;
          border-radius: 9px;
          color: #347b50 !important;
          background: white;
          cursor: pointer;
        }

        .cs-upload-input {
          display: none;
        }

        .cs-step {
          display: flex;
          gap: 15px;
          align-items: flex-start;
          padding: 20px;
          background: white;
          border: 1px solid #e5ece5;
          border-radius: 13px;
        }

        .cs-step-number {
          width: 35px;
          height: 35px;
          flex-shrink: 0;
          background: #e8f2e9;
          color: #347b50;
          display: grid;
          place-items: center;
          border-radius: 50%;
          font-weight: 800;
        }

        .cs-footer a {
          color: #d8e9dc;
          text-decoration: none;
        }

        @media(max-width: 760px) {
          .cs-hero {
            grid-template-columns: 1fr;
            padding: 50px 0;
          }

          .cs-feature-grid { grid-template-columns: 1fr; }
          .cs-desktop-nav { display: none !important; }
          .cs-mobile-menu { display: flex !important; }
          .cs-hero-card { min-height: 280px; }
          .cs-section { padding: 52px 0; }
          .cs-section-title { font-size: 28px; }
        }
      `}</style>

      {/* NAVIGATION */}
      <header
        style={{
          background: "#fff",
          borderBottom: "1px solid #e9eee9",
          position: "sticky",
          top: 0,
          zIndex: 20,
        }}
      >
        <div
          style={{
            ...styles.container,
            minHeight: "76px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "20px",
          }}
        >
          <a
            href="#home"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "11px",
              textDecoration: "none",
              color: "#263d32",
            }}
          >
            <div
              style={{
                width: "42px",
                height: "42px",
                background: "#347b50",
                color: "#fff",
                borderRadius: "12px",
                display: "grid",
                placeItems: "center",
              }}
            >
              <Activity size={24} />
            </div>

            <div>
              <strong style={{ fontSize: "18px" }}>Community Signal</strong>
              <div style={{ fontSize: "10px", color: "#829087" }}>
                EVERY VOICE MATTERS
              </div>
            </div>
          </a>

          <nav
            className="cs-nav cs-desktop-nav"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "27px",
            }}
          >
            <a href="#home">Home</a>
            <a href="#about">About</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#report">Report a Need</a>
            <a href="/admin">Coordinator</a>
          </nav>

          <button
            className="cs-mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
            style={{
              display: "none",
              background: "none",
              border: 0,
              color: "#347b50",
            }}
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {menuOpen && (
          <nav
            className="cs-nav"
            style={{
              display: "grid",
              gap: "18px",
              padding: "20px 5%",
              background: "#fff",
              borderTop: "1px solid #edf0ed",
            }}
          >
            <a href="#home" onClick={closeMenu}>Home</a>
            <a href="#about" onClick={closeMenu}>About</a>
            <a href="#how-it-works" onClick={closeMenu}>How It Works</a>
            <a href="#report" onClick={closeMenu}>Report a Need</a>
            <a href="/admin" onClick={closeMenu}>Coordinator</a>
          </nav>
        )}
      </header>

      {/* HERO */}
      <section id="home" style={styles.container}>
        <div className="cs-hero">
          <div>
            <span
              style={{
                color: "#347b50",
                background: "#eaf4eb",
                padding: "8px 13px",
                borderRadius: "30px",
                fontSize: "11px",
                fontWeight: 800,
                letterSpacing: "1px",
              }}
            >
              COMMUNITY-POWERED SUPPORT
            </span>

            <h1>
              When communities speak,
              <span style={{ color: "#43875a" }}> we listen.</span>
            </h1>

            <p>
              Community Signal helps people share urgent needs during
              emergencies and difficult times. Your report can help
              coordinators understand what is happening and where support
              may be needed.
            </p>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "12px",
                marginTop: "28px",
              }}
            >
              <a href="#report" style={styles.button}>
                Report a Community Need <ArrowRight size={18} />
              </a>

              <a
                href="#how-it-works"
                style={{
                  ...styles.button,
                  background: "#fff",
                  color: "#347b50",
                  border: "1px solid #cbdccd",
                }}
              >
                Learn How It Works
              </a>
            </div>

            <div
              style={{
                display: "flex",
                gap: "9px",
                alignItems: "center",
                marginTop: "25px",
                color: "#78877d",
                fontSize: "12px",
              }}
            >
              <ShieldCheck size={17} color="#43875a" />
              Anonymous reporting is available
            </div>
          </div>

          <div className="cs-hero-card">
            <div
              style={{
                position: "absolute",
                width: "210px",
                height: "210px",
                borderRadius: "50%",
                background: "rgba(255,255,255,.42)",
                right: "-55px",
                top: "-55px",
              }}
            />

            <div
              style={{
                width: "74px",
                height: "74px",
                borderRadius: "20px",
                display: "grid",
                placeItems: "center",
                background: "#fff",
                color: "#347b50",
                marginBottom: "24px",
                boxShadow: "0 8px 25px rgba(35,80,45,.08)",
              }}
            >
              <HeartHandshake size={39} />
            </div>

            <h2 style={{ fontSize: "28px", margin: "0 0 12px" }}>
              Stronger communities start with being heard.
            </h2>

            <p style={{ color: "#64766a", lineHeight: 1.8, margin: 0 }}>
              Share a need. Help make community challenges visible.
              Support informed, human-led responses.
            </p>

            <div
              style={{
                display: "flex",
                gap: "10px",
                alignItems: "center",
                marginTop: "25px",
                color: "#347b50",
                fontSize: "13px",
                fontWeight: 700,
              }}
            >
              <Globe2 size={18} />
              Built for inclusive communities
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section
        id="about"
        className="cs-section"
        style={{ background: "#f2f7f1" }}
      >
        <div style={styles.container}>
          <div style={{ textAlign: "center", maxWidth: "700px", margin: "auto" }}>
            <span style={{ color: "#43875a", fontSize: "12px", fontWeight: 800 }}>
              ABOUT COMMUNITY SIGNAL
            </span>

            <h2 className="cs-section-title">
              Turning community voices into meaningful action
            </h2>

            <p className="cs-muted">
              During emergencies, communities may struggle to communicate
              their needs. Community Signal provides a simple way to report
              local challenges and helps coordinators organize the
              information for review.
            </p>
          </div>

          <div className="cs-feature-grid">
            {[
              {
                icon: <Users size={23} />,
                title: "Community First",
                description:
                  "People can report needs from their own communities through a simple form.",
              },
              {
                icon: <BrainCircuit size={23} />,
                title: "AI-Assisted Understanding",
                description:
                  "AI helps categorize reports, summarize needs and suggest urgency levels.",
              },
              {
                icon: <ShieldCheck size={23} />,
                title: "Human-Led Review",
                description:
                  "Coordinators review submissions and AI suggestions before making decisions.",
              },
            ].map((item) => (
              <div className="cs-feature" key={item.title}>
                <div className="cs-icon">{item.icon}</div>
                <h3 style={{ margin: "18px 0 9px", fontSize: "18px" }}>
                  {item.title}
                </h3>
                <p className="cs-muted" style={{ fontSize: "14px", margin: 0 }}>
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* NEED CATEGORIES */}
      <section className="cs-section" style={styles.container}>
        <div style={{ textAlign: "center" }}>
          <span style={{ color: "#43875a", fontSize: "12px", fontWeight: 800 }}>
            WHAT CAN YOU REPORT?
          </span>

          <h2 className="cs-section-title">
            Tell us what your community needs
          </h2>

          <p className="cs-muted">
            Share different kinds of needs so they can be reviewed by
            coordinators.
          </p>
        </div>

        <div className="cs-feature-grid">
          {[
            { icon: <Droplets />, title: "Clean Water", text: "Drinking water and water access." },
            { icon: <Utensils />, title: "Food Support", text: "Food shortages and emergency meals." },
            { icon: <HeartPulse />, title: "Medical Help", text: "Medical supplies and health support." },
            { icon: <Home />, title: "Shelter", text: "Temporary shelter and essential supplies." },
            { icon: <Users />, title: "Rescue Support", text: "Urgent assistance and rescue needs." },
            { icon: <HeartHandshake />, title: "Other Needs", text: "Other challenges affecting your community." },
          ].map((item) => (
            <div className="cs-feature" key={item.title}>
              <div className="cs-icon">{item.icon}</div>
              <h3 style={{ margin: "16px 0 7px", fontSize: "17px" }}>
                {item.title}
              </h3>
              <p className="cs-muted" style={{ margin: 0, fontSize: "13px" }}>
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section
        id="how-it-works"
        className="cs-section"
        style={{ background: "#f2f7f1" }}
      >
        <div style={styles.container}>
          <div style={{ textAlign: "center", marginBottom: "32px" }}>
            <span style={{ color: "#43875a", fontSize: "12px", fontWeight: 800 }}>
              SIMPLE PROCESS
            </span>

            <h2 className="cs-section-title">
              How Community Signal works
            </h2>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
              gap: "14px",
            }}
          >
            {[
              ["01", "Share a Need", "Submit a written or voice report in your language."],
              ["02", "AI Assists", "AI transcribes voice and suggests a category, summary and urgency level."],
              ["03", "Coordinator Reviews", "A coordinator reviews the report and makes a verification decision."],
              ["04", "Support Can Be Organized", "Reviewed information can help people understand where support may be needed."],
            ].map(([number, title, text]) => (
              <div className="cs-step" key={number}>
                <div className="cs-step-number">{number}</div>
                <div>
                  <strong>{title}</strong>
                  <p className="cs-muted" style={{ fontSize: "13px", margin: "7px 0 0" }}>
                    {text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* REPORT FORM */}
      <section id="report" className="cs-section" style={styles.container}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "45px",
            alignItems: "start",
          }}
        >
          <div style={{ paddingTop: "15px" }}>
            <span style={{ color: "#43875a", fontSize: "12px", fontWeight: 800 }}>
              YOUR VOICE MATTERS
            </span>

            <h2 className="cs-section-title">
              Report a need in your community
            </h2>

            <p className="cs-muted">
              Tell us what is happening. You can write your report or
              record it in your own language. Provide as much useful
              information as you can.
            </p>

            <div style={{ display: "grid", gap: "17px", marginTop: "25px" }}>
              <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                <div className="cs-icon"><ShieldCheck size={21} /></div>
                <div>
                  <strong style={{ fontSize: "14px" }}>Anonymous option</strong>
                  <div className="cs-muted" style={{ fontSize: "12px" }}>
                    You can submit without sharing your identity.
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                <div className="cs-icon"><MapPin size={21} /></div>
                <div>
                  <strong style={{ fontSize: "14px" }}>Location matters</strong>
                  <div className="cs-muted" style={{ fontSize: "12px" }}>
                    Add a village, town, city or area if possible.
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                <div className="cs-icon"><Languages size={21} /></div>
                <div>
                  <strong style={{ fontSize: "14px" }}>Multiple languages</strong>
                  <div className="cs-muted" style={{ fontSize: "12px" }}>
                    Share your needs in the language you speak.
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                <div className="cs-icon"><HeartHandshake size={21} /></div>
                <div>
                  <strong style={{ fontSize: "14px" }}>Human review</strong>
                  <div className="cs-muted" style={{ fontSize: "12px" }}>
                    Submissions are intended for coordinator review.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <form className="cs-form" onSubmit={handleSubmit}>
            <h3 style={{ margin: "0 0 5px", fontSize: "21px" }}>
              Community Need Form
            </h3>

            <p className="cs-muted" style={{ margin: 0, fontSize: "13px" }}>
              Write your report or use voice recording.
            </p>

            {/* AUDIO REPORTING */}
            <div className="cs-audio-box">
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "9px",
                  marginBottom: "7px",
                  color: "#347b50",
                }}
              >
                <AudioLines size={21} />
                <strong style={{ fontSize: "15px" }}>Voice Report</strong>
              </div>

              <p
                style={{
                  color: "#718075",
                  fontSize: "12px",
                  lineHeight: 1.6,
                  margin: "0 0 13px",
                }}
              >
                Record your voice or upload an existing recording.
                Gemini will convert your audio into text for review.
              </p>

              <label htmlFor="cs-language">
                <Languages
                  size={15}
                  style={{ display: "inline", marginRight: "6px" }}
                />
                Select spoken language
              </label>

              <select
                id="cs-language"
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
                disabled={isRecording || transcribing}
              >
                <option value="Auto-detect">Auto-detect language</option>
                <option value="Urdu">Urdu</option>
                <option value="English">English</option>
                <option value="Punjabi">Punjabi</option>
                <option value="Roman Urdu">Roman Urdu</option>
                <option value="Roman Punjabi">Roman Punjabi</option>
                <option value="Mixed languages">Mixed languages</option>
                <option value="Other / Unknown">Other / Unknown</option>
              </select>

              {/* UPLOAD AUDIO */}
              <label
                htmlFor="cs-audio-upload"
                className="cs-upload-label"
              >
                <Upload size={18} />
                Upload an audio recording
              </label>

              <input
                id="cs-audio-upload"
                className="cs-upload-input"
                type="file"
                accept=".wav,.mp3,.m4a,.ogg,.webm,.aac,.flac,audio/*"
                onChange={handleAudioUpload}
                disabled={isRecording || transcribing}
              />

              <p
                style={{
                  fontSize: "11px",
                  color: "#849087",
                  margin: "7px 0 0",
                }}
              >
                Supported formats: MP3, WAV, M4A, OGG, WEBM, AAC and FLAC.
                Maximum size: 10 MB.
              </p>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "9px",
                  marginTop: "15px",
                }}
              >
                {!isRecording ? (
                  <button
                    type="button"
                    className="cs-audio-button"
                    onClick={startRecording}
                    disabled={transcribing}
                  >
                    <Mic size={17} />
                    Record Audio
                  </button>
                ) : (
                  <button
                    type="button"
                    className="cs-audio-button"
                    onClick={stopRecording}
                    style={{ background: "#b64242" }}
                  >
                    <Square size={15} />
                    Stop Recording
                  </button>
                )}

                {audioBlob && !isRecording && (
                  <button
                    type="button"
                    className="cs-audio-button cs-audio-secondary"
                    onClick={handleTranscription}
                    disabled={transcribing}
                  >
                    {transcribing ? (
                      <>
                        <RefreshCw size={16} />
                        Transcribing...
                      </>
                    ) : (
                      <>
                        <AudioLines size={16} />
                        Transcribe Audio
                      </>
                    )}
                  </button>
                )}
              </div>

              {isRecording && (
                <div
                  role="status"
                  style={{
                    marginTop: "13px",
                    color: "#b64242",
                    fontSize: "13px",
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <span
                    style={{
                      width: "9px",
                      height: "9px",
                      borderRadius: "50%",
                      background: "#b64242",
                    }}
                  />
                  Recording... Speak clearly and press Stop when finished.
                </div>
              )}

              {audioBlob && !isRecording && (
                <div
                  style={{
                    marginTop: "13px",
                    padding: "11px",
                    background: "#fff",
                    border: "1px solid #dce9dc",
                    borderRadius: "8px",
                  }}
                >
                  <div
                    style={{
                      color: "#347b50",
                      fontSize: "12px",
                      fontWeight: 600,
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                    }}
                  >
                    <CheckCircle2 size={15} />
                    {audioBlob.name || "Recorded audio"}
                  </div>

                  <p
                    style={{
                      color: "#718075",
                      fontSize: "11px",
                      margin: "5px 0 9px",
                    }}
                  >
                    {(audioBlob.size / 1024).toFixed(1)} KB · Ready to transcribe
                  </p>

                  <audio
                    controls
                    src={audioUrlRef.current || undefined}
                    style={{ width: "100%" }}
                  />

                  <button
                    type="button"
                    onClick={removeAudio}
                    disabled={transcribing}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                      marginTop: "9px",
                      border: 0,
                      background: "transparent",
                      color: "#a83e35",
                      fontSize: "12px",
                      cursor: "pointer",
                    }}
                  >
                    <Trash2 size={14} />
                    Remove audio
                  </button>
                </div>
              )}

              {audioError && (
                <div
                  role="alert"
                  style={{
                    background: "#fff0ed",
                    color: "#a83e35",
                    padding: "10px",
                    borderRadius: "7px",
                    marginTop: "12px",
                    fontSize: "12px",
                  }}
                >
                  {audioError}
                </div>
              )}

              <p
                style={{
                  color: "#849087",
                  fontSize: "11px",
                  margin: "13px 0 0",
                  lineHeight: 1.5,
                }}
              >
                Audio is sent to Gemini for transcription. Review the
                resulting text before submitting your report.
              </p>
            </div>

            <label htmlFor="cs-description">
              Your report / transcription *
            </label>

            <textarea
              id="cs-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe what is happening, or record/upload your voice above..."
              required
              minLength={5}
            />

            <label htmlFor="cs-location">Community location</label>

            <input
              id="cs-location"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="Village, town, city or area"
            />

            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: "9px",
                fontWeight: 500,
              }}
            >
              <input
                type="checkbox"
                checked={anonymous}
                onChange={(event) => setAnonymous(event.target.checked)}
              />
              Submit anonymously
            </label>

            {error && (
              <div
                role="alert"
                style={{
                  background: "#fff0ed",
                  color: "#a83e35",
                  padding: "12px",
                  borderRadius: "8px",
                  marginTop: "15px",
                  fontSize: "13px",
                }}
              >
                {error}
              </div>
            )}

            {success !== null && (
              <div
                role="status"
                style={{
                  background: "#edf7ee",
                  color: "#28683d",
                  padding: "15px",
                  borderRadius: "9px",
                  marginTop: "15px",
                }}
              >
                <CheckCircle2 size={22} />

                <strong style={{ display: "block", marginTop: "7px" }}>
                  Your report has been submitted!
                </strong>

                <p style={{ fontSize: "13px", marginBottom: "5px" }}>
                  Your report reference number is:
                </p>

                <strong style={{ fontSize: "22px" }}>#{success}</strong>

                <p style={{ fontSize: "12px", marginBottom: 0 }}>
                  Keep this number for your records. Your report is awaiting
                  coordinator review.
                </p>
              </div>
            )}

            <button
              className="cs-submit"
              type="submit"
              disabled={loading || transcribing || isRecording}
            >
              {loading
                ? "Submitting your report..."
                : "Submit Community Report"}

              {!loading && (
                <Send size={16} style={{ marginLeft: "7px" }} />
              )}
            </button>

            <p
              style={{
                color: "#849087",
                fontSize: "11px",
                lineHeight: 1.6,
                margin: "12px 0 0",
              }}
            >
              Community Signal is a reporting and coordination prototype.
              Submitting a report does not guarantee emergency assistance.
              For immediate danger, contact your local emergency services.
            </p>
          </form>
        </div>
      </section>

      {/* FOOTER */}
      <footer
        className="cs-footer"
        style={{
          background: "#203c2d",
          color: "#fff",
          padding: "38px 0 22px",
        }}
      >
        <div style={styles.container}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: "25px",
              flexWrap: "wrap",
            }}
          >
            <div style={{ maxWidth: "400px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <Activity size={25} />
                <strong style={{ fontSize: "19px" }}>Community Signal</strong>
              </div>

              <p style={{ color: "#c5d7c9", lineHeight: 1.7, fontSize: "13px" }}>
                Every voice matters. Every need counts. Helping communities
                communicate needs through technology and human-led review.
              </p>
            </div>

            <div style={{ display: "grid", gap: "12px", alignContent: "start" }}>
              <strong>Explore</strong>
              <a href="#about">About us</a>
              <a href="#how-it-works">How it works</a>
              <a href="#report">Submit a report</a>
              <a href="/admin">Coordinator portal</a>
            </div>
          </div>

          <div
            style={{
              borderTop: "1px solid #496451",
              marginTop: "30px",
              paddingTop: "18px",
              color: "#b7cbbb",
              fontSize: "11px",
            }}
          >
            © 2026 Community Signal. Built for inclusive communities.
          </div>
        </div>
      </footer>
    </div>
  );
}
