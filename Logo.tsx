
import React from 'react';

const Logo: React.FC<{ className?: string }> = ({ className = "h-16 w-16" }) => {
  // Se decide di caricare un file chiamato logo.png nella cartella principale di GitHub, 
  // il sito userà quello. Altrimenti userà il disegno SVG qui sotto.
  return (
    <div className={className + " flex items-center justify-center overflow-hidden"}>
      <img 
        src="/logo.png" 
        alt="Studio Performance" 
        className="h-full w-full object-contain"
        onError={(e) => {
          // Se il file logo.png non esiste, nasconde l'immagine e mostra il logo stilizzato
          (e.target as HTMLImageElement).style.display = 'none';
          (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
        }}
      />
      <svg viewBox="0 0 200 200" className="h-full w-full hidden" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="200" height="200" rx="20" fill="black" />
        <path d="M50 40H150V60H80V90H140V110H80V140H150V160H50V40Z" fill="white" />
        <path d="M110 80C110 80 160 80 160 120C160 160 110 160 110 160L110 140C110 140 140 140 140 120C140 100 110 100 110 100V80Z" fill="#cc9900" />
        <path d="M110 140H60V160H110V140Z" fill="#cc9900" />
      </svg>
    </div>
  );
};

export default Logo;
