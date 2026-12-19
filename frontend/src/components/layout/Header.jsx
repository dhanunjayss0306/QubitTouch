export default function Header({ user, completed, onToggleAuth }) {
  return (
    <header>
      <div>
        <h1>QubitTouch Studio</h1>
        <p>Build circuits. Compare simulators. Learn quantum by touch.</p>
      </div>
      <div className="row">
        <span className="status">{completed}/24 modules done</span>
        <button onClick={onToggleAuth}>{user ? user.name : "Log in"}</button>
      </div>
    </header>
  );
}
