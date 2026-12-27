import { useCallback, useEffect, useState } from "react";

export function useOtpCountdown(soGiayMacDinh = 60) {
  const [demNguocGiay, setDemNguocGiay] = useState(0);

  useEffect(() => {
    if (demNguocGiay <= 0) return undefined;
    const timer = setTimeout(() => {
      setDemNguocGiay((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearTimeout(timer);
  }, [demNguocGiay]);

  const batDauDemNguoc = useCallback(() => {
    setDemNguocGiay(soGiayMacDinh);
  }, [soGiayMacDinh]);

  return { demNguocGiay, batDauDemNguoc };
}
