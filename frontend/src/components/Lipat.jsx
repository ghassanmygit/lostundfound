function Lipat({ buka, children }) {
  return (
    <div className={`lipat ${buka ? "buka" : ""}`}>
      <div className="lipat-isi">{children}</div>
    </div>
  );
}

export default Lipat;
