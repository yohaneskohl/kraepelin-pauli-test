
import '../styles/Navbar.css';

function Navbar({ title = 'Dashboard' }) {
  return (
    <header className="navbar">
      <div>
        <h3>{title}</h3>
        <p>Selamat datang di Kraepelin & Pauli Test</p>
      </div>


    </header>
  );
}

export default Navbar;
