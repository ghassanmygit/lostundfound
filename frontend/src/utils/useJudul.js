import { useEffect } from "react";

const namaSitus = "Lost & Found";

function useJudul(judul) {
  useEffect(() => {
    document.title = judul ? `${judul} · ${namaSitus}` : namaSitus;
  }, [judul]);
}

export default useJudul;
