import { useState } from "react";

function FotoBarang({ src, alt, lazy = false, kelas = "kartu-kosong" }) {
  const [rusak, setRusak] = useState(false);

  if (!src) return <span className={kelas || undefined}>Tanpa foto</span>;
  if (rusak) {
    return <span className={kelas || undefined}>Foto tidak tersedia</span>;
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={lazy ? "lazy" : undefined}
      onError={() => setRusak(true)}
    />
  );
}

export default FotoBarang;
