import { useState } from "react";
import Login from "./components/Login";
import Register from "./components/Register";
import "./App.css";

function App() {
  const [page, setPage] = useState("login"); // "login" or "register"

  return (
    <div className="auth-app">
      {page === "login" ? (
        <Login onSwitch={() => setPage("register")} />
      ) : (
        <Register onSwitch={() => setPage("login")} />
      )}

      {/* Developer Credit */}
      <footer className="auth-footer">
        <div className="auth-footer__inner">
          <span className="auth-footer__dot" />
          <p>
            Developed by{" "}
            <strong>Shreenivas Nayakawadi</strong>
            <span className="auth-footer__separator">|</span>
            KodNest ID: <strong>KODK9E0EJ</strong>
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
