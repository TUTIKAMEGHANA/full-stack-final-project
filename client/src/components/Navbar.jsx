export default function Navbar({ title, subtitle, children }) {
  return (
    <div className="navbar">
      <div>
        <h1 className="page-title">{title}</h1>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
      </div>
      <div className="navbar-right">{children}</div>
    </div>
  );
}
