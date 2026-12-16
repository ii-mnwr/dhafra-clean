"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";

// A real QR code (not a picture of one). Dark modules in goat-hair black on card stock, with a quiet zone.
export function Qr({ text, size, label }: { text: string; size: number; label?: string }) {
  const [svg, setSvg] = useState("");
  useEffect(() => {
    let live = true;
    QRCode.toString(text, { type: "svg", margin: 2, errorCorrectionLevel: "M", color: { dark: "#1B1714", light: "#FBF7EE" } }).then((s) => live && setSvg(s));
    return () => { live = false; };
  }, [text]);
  return <div className="qr" role="img" aria-label={label ?? text} style={{ width: size, height: size }} dangerouslySetInnerHTML={{ __html: svg }} />;
}
