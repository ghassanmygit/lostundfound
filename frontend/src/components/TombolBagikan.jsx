import { useEffect, useRef, useState } from "react";

const durasiUmpanBalikMs = 2000;

// HTTP biasa tidak punya Clipboard API. Textarea tetap di layar (position
// fixed) supaya fokus tidak menggeser guliran, lalu elemennya dihapus.
const salinLewatTextarea = (tautan) => {
  const area = document.createElement("textarea");
  area.value = tautan;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.top = "0";
  area.style.left = "0";
  area.style.width = "1px";
  area.style.height = "1px";
  area.style.padding = "0";
  area.style.border = "0";
  area.style.opacity = "0";
  document.body.appendChild(area);

  const gulirX = window.scrollX;
  const gulirY = window.scrollY;
  let berhasil = false;
  try {
    area.focus({ preventScroll: true });
    area.select();
    berhasil = document.execCommand("copy");
  } catch {
    berhasil = false;
  } finally {
    area.remove();
    window.scrollTo(gulirX, gulirY);
  }
  return berhasil;
};

const salinTeks = async (tautan) => {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(tautan);
    return;
  }
  if (!salinLewatTextarea(tautan)) {
    throw new Error("Gagal menyalin");
  }
};

function TombolBagikan() {
  const [label, setLabel] = useState("Bagikan");
  const timer = useRef(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const tampilkanSesaat = (teks) => {
    setLabel(teks);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      timer.current = null;
      setLabel("Bagikan");
    }, durasiUmpanBalikMs);
  };

  const handleClick = async () => {
    const tautan = window.location.origin + window.location.pathname;
    try {
      await salinTeks(tautan);
      tampilkanSesaat("Tautan disalin");
    } catch {
      tampilkanSesaat("Gagal menyalin");
    }
  };

  return (
    <button className="btn" type="button" onClick={handleClick}>
      {label}
    </button>
  );
}

export default TombolBagikan;
