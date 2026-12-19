import { useState } from "react";
import { loginUser, logoutUser, registerUser } from "../../services/auth.js";

export default function AuthPanel({ user, setUser }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) {
    return (
      <div className="row auth-bar">
        <span>
          Signed in as <strong>{user.name}</strong> ({user.role})
        </span>
        <button
          onClick={() => {
            logoutUser();
            setUser(null);
          }}
        >
          Log out
        </button>
      </div>
    );
  }

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const signedIn =
        mode === "register"
          ? await registerUser(name, email, password)
          : await loginUser(email, password);
      setUser(signedIn);
      setPassword("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card auth-card" onSubmit={submit}>
      <h2>{mode === "register" ? "Create your account" : "Welcome back"}</h2>
      <p className="muted">
        Demo profiles and progress stay in this browser; they are not secure
        cloud accounts. Do not use a real or reused password. The first
        profile created here becomes the local admin. Guest progress is saved
        too.
      </p>
      {mode === "register" ? (
        <label>
          Full name
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoComplete="name"
          />
        </label>
      ) : null}
      <label>
        Email
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
        />
      </label>
      <label>
        Password
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete={mode === "register" ? "new-password" : "current-password"}
        />
      </label>
      {error ? <p className="fail">{error}</p> : null}
      <div className="row">
        <button className="primary" disabled={busy}>
          {busy ? "Working..." : mode === "register" ? "Register" : "Log in"}
        </button>
        <button
          type="button"
          onClick={() => setMode(mode === "register" ? "login" : "register")}
        >
          {mode === "register" ? "I have an account" : "Create account"}
        </button>
      </div>
    </form>
  );
}
