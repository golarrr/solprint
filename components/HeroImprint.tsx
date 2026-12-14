import Image from 'next/image';
import './HeroImprint.css';

/** Original sculptural cover artwork. Decorative; the form remains the focus. */
export default function HeroImprint() {
  return <div className="print-art" aria-hidden="true">
    <div className="print-art-frame">
      <Image className="print-sculpture" src="/art/solprint-sculpture.webp" alt="" width={1254} height={1254} priority sizes="(max-width: 700px) 95vw, 52vw" />
    </div>
    <span className="print-art-index">SOLPRINT / YOUR YEAR ON SOLANA</span>
  </div>;
}
