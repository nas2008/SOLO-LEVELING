import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import LevelUpLogo from "./LevelUpLogo";
import "./AuthGate.css";

export default function AuthGate({ initialMode = "SIGN_IN", onPasswordUpdated }) {
  const [mode, setMode] = useState(initialMode); // SIGN_IN | SIGN_UP | FORGOT_PASSWORD | UPDATE_PASSWORD
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const searchParams = new URLSearchParams(window.location.search);
    const errDesc = hashParams.get("error_description") || searchParams.get("error_description");
    if (errDesc) {
      setError(errDesc.replace(/\+/g, " ").toUpperCase());
    }
  }, []);

  function switchMode(nextMode) {
    setMode(nextMode);
    setError("");
    setSuccess("");
  }

  async function handleSignIn(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!email.trim() || !password) {
      setError("ENTER YOUR EMAIL AND PASSWORD.");
      return;
    }
    setLoading(true);
    const { error: err } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading(false);
    if (err) setError(err.message.toUpperCase());
  }

  async function handleSignUp(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!email.trim() || !password || !confirmPassword) {
      setError("ALL FIELDS ARE REQUIRED.");
      return;
    }
    if (password.length < 6) {
      setError("PASSWORD MUST BE AT LEAST 6 CHARACTERS.");
      return;
    }
    if (password !== confirmPassword) {
      setError("PASSWORDS DO NOT MATCH.");
      return;
    }
    setLoading(true);
    const { data, error: err } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: window.location.origin },
    });
    setLoading(false);
    if (err) {
      setError(err.message.toUpperCase());
      return;
    }
    if (!data.session) {
      setSuccess("ACCOUNT CREATED. CHECK YOUR EMAIL TO VERIFY BEFORE SIGNING IN.");
    }
  }

  async function handleGoogleSignIn() {
    setError("");
    setLoading(true);
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    setLoading(false);
    if (err) setError(err.message.toUpperCase());
  }

  async function handleForgotPassword(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!email.trim()) {
      setError("ENTER YOUR ACCOUNT EMAIL.");
      return;
    }
    setLoading(true);
    const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin,
    });
    setLoading(false);
    if (err) {
      setError(err.message.toUpperCase());
      return;
    }
    setSuccess("PASSWORD RESET LINK SENT. CHECK YOUR EMAIL.");
  }

  async function handleUpdatePassword(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (password.length < 6) {
      setError("NEW PASSWORD MUST BE AT LEAST 6 CHARACTERS.");
      return;
    }
    if (password !== confirmPassword) {
      setError("PASSWORDS DO NOT MATCH.");
      return;
    }
    setLoading(true);
    const { error: err } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (err) {
      setError(err.message.toUpperCase());
      return;
    }
    setSuccess("PASSWORD UPDATED. ENTERING SYSTEM...");
    onPasswordUpdated?.();
  }

  return (
    <div className="auth-gate-container">
      <div className="auth-gate-card">
        <div className="auth-header">
          <LevelUpLogo variant="compact" size={44} glow={true} />
          <span className="auth-tag">// SYSTEM ACCESS</span>
          <h1 className="auth-title">
            {mode === "SIGN_IN" && "HUNTER SIGN IN"}
            {mode === "SIGN_UP" && "HUNTER REGISTRATION"}
            {mode === "FORGOT_PASSWORD" && "PASSWORD RECOVERY"}
            {mode === "UPDATE_PASSWORD" && "UPDATE PASSWORD"}
          </h1>
        </div>

        {mode === "SIGN_IN" && (
          <form className="auth-form" onSubmit={handleSignIn}>
            <div className="auth-field">
              <label className="auth-label">EMAIL</label>
              <input className="auth-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="hunter@levelup.app" />
            </div>
            <div className="auth-field">
              <label className="auth-label">PASSWORD</label>
              <input className="auth-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
            </div>
            {error && <div className="auth-error">⚠ {error}</div>}
            {success && <div className="auth-success">✓ {success}</div>}
            <button className="auth-btn-primary" type="submit" disabled={loading}>
              {loading ? "INITIALIZING..." : "SIGN IN"}
            </button>
            <div className="auth-divider">OR</div>
            <button className="auth-btn-google" type="button" onClick={handleGoogleSignIn} disabled={loading}>
              CONTINUE WITH GOOGLE
            </button>
            <div className="auth-links">
              <button type="button" className="auth-link-btn" onClick={() => switchMode("SIGN_UP")}>
                CREATE ACCOUNT
              </button>
              <button type="button" className="auth-link-btn" onClick={() => switchMode("FORGOT_PASSWORD")}>
                FORGOT PASSWORD?
              </button>
            </div>
          </form>
        )}

        {mode === "SIGN_UP" && (
          <form className="auth-form" onSubmit={handleSignUp}>
            <div className="auth-field">
              <label className="auth-label">EMAIL</label>
              <input className="auth-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="hunter@levelup.app" />
            </div>
            <div className="auth-field">
              <label className="auth-label">PASSWORD</label>
              <input className="auth-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 6 characters" />
            </div>
            <div className="auth-field">
              <label className="auth-label">CONFIRM PASSWORD</label>
              <input className="auth-input" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm password" />
            </div>
            {error && <div className="auth-error">⚠ {error}</div>}
            {success && <div className="auth-success">✓ {success}</div>}
            <button className="auth-btn-primary" type="submit" disabled={loading}>
              {loading ? "REGISTERING..." : "CREATE ACCOUNT"}
            </button>
            <div className="auth-links">
              <button type="button" className="auth-link-btn" onClick={() => switchMode("SIGN_IN")}>
                ← BACK TO SIGN IN
              </button>
            </div>
          </form>
        )}

        {mode === "FORGOT_PASSWORD" && (
          <form className="auth-form" onSubmit={handleForgotPassword}>
            <div className="auth-field">
              <label className="auth-label">ACCOUNT EMAIL</label>
              <input className="auth-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="hunter@levelup.app" />
            </div>
            {error && <div className="auth-error">⚠ {error}</div>}
            {success && <div className="auth-success">✓ {success}</div>}
            <button className="auth-btn-primary" type="submit" disabled={loading}>
              {loading ? "SENDING..." : "SEND RESET LINK"}
            </button>
            <div className="auth-links">
              <button type="button" className="auth-link-btn" onClick={() => switchMode("SIGN_IN")}>
                ← BACK TO SIGN IN
              </button>
            </div>
          </form>
        )}

        {mode === "UPDATE_PASSWORD" && (
          <form className="auth-form" onSubmit={handleUpdatePassword}>
            <div className="auth-field">
              <label className="auth-label">NEW PASSWORD</label>
              <input className="auth-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 6 characters" />
            </div>
            <div className="auth-field">
              <label className="auth-label">CONFIRM NEW PASSWORD</label>
              <input className="auth-input" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm new password" />
            </div>
            {error && <div className="auth-error">⚠ {error}</div>}
            {success && <div className="auth-success">✓ {success}</div>}
            <button className="auth-btn-primary" type="submit" disabled={loading}>
              {loading ? "UPDATING..." : "UPDATE PASSWORD"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
