// Lay out the student's text on A4 canvases, then embed the pages as JPEGs.
function maakAntwoordPdf(kop, onderdelen, bewijs) {
  const breedte = 595;
  const hoogte = 842;
  const marge = 46;
  const stap = 16;
  const canvas = document.createElement('canvas');
  canvas.width = breedte * 2;
  canvas.height = hoogte * 2;
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);
  const paginas = [];
  let y;

  function nieuwePagina() {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, breedte, hoogte);
    ctx.fillStyle = '#5031ad';
    ctx.fillRect(0, 0, breedte, 9);
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('WIZNOVA  /  WON VWO 2', marge, 38);
    ctx.font = '10px sans-serif';
    ctx.fillText('Antwoordblad  |  ' + (paginas.length + 1), marge, hoogte - 25);
    y = 63;
  }

  function bewaarPagina() {
    const data = canvas.toDataURL('image/jpeg', 0.9).split(',')[1];
    paginas.push(Uint8Array.from(atob(data), letter => letter.charCodeAt(0)));
  }

  function regels(tekst) {
    const regels = [];
    for (const alinea of tekst.split(/\r?\n/)) {
      let regel = '';
      for (const woord of alinea.trim().split(/\s+/)) {
        const samen = regel ? regel + ' ' + woord : woord;
        if (ctx.measureText(samen).width <= breedte - 2 * marge) {
          regel = samen;
          continue;
        }
        if (regel) regels.push(regel);
        regel = '';
        for (const teken of woord) {
          if (ctx.measureText(regel + teken).width > breedte - 2 * marge) {
            regels.push(regel);
            regel = '';
          }
          regel += teken;
        }
      }
      regels.push(regel);
    }
    return regels;
  }

  function schrijfRegels(regels, lettertype, kleur) {
    for (const regel of regels) {
      if (y > hoogte - 52) {
        bewaarPagina();
        nieuwePagina();
      }
      ctx.fillStyle = kleur;
      ctx.font = lettertype;
      ctx.fillText(regel, marge, y);
      y += stap;
    }
  }

  nieuwePagina();
  ctx.font = 'bold 16px sans-serif';
  schrijfRegels(regels(kop), ctx.font, '#24203c');
  y += 14;
  for (const [vraag, antwoord] of onderdelen) {
    ctx.font = 'bold 12px sans-serif';
    const vraagregels = regels(vraag);
    if (y + vraagregels.length * stap > hoogte - 52) {
      bewaarPagina();
      nieuwePagina();
    }
    schrijfRegels(vraagregels, 'bold 12px sans-serif', '#5031ad');
    ctx.font = '12px sans-serif';
    schrijfRegels(regels(antwoord.trim() || '(niet ingevuld)'), ctx.font, '#24203c');
    y += 10;
  }
  if (bewijs) {
    const beschikbareBreedte = breedte - 2 * marge;
    const schaal = Math.min(beschikbareBreedte / bewijs.width, 420 / bewijs.height);
    const beeldHoogte = bewijs.height * schaal;
    if (y + beeldHoogte + 24 > hoogte - 48) {
      bewaarPagina();
      nieuwePagina();
    }
    schrijfRegels(['Bijgevoegd bewijs'], 'bold 12px sans-serif', '#5031ad');
    ctx.drawImage(bewijs, marge, y, bewijs.width * schaal, beeldHoogte);
  }
  bewaarPagina();

  const delen = [];
  const offsets = [0];
  const encoder = new TextEncoder();
  let positie = 0;
  function voegToe(deel) {
    const bytes = typeof deel === 'string' ? encoder.encode(deel) : deel;
    delen.push(bytes);
    positie += bytes.length;
  }
  function object(nummer, ...inhoud) {
    offsets[nummer] = positie;
    voegToe(nummer + ' 0 obj\n');
    for (const deel of inhoud) voegToe(deel);
    voegToe('\nendobj\n');
  }
  voegToe('%PDF-1.4\n');
  object(1, '<< /Type /Catalog /Pages 2 0 R >>');
  object(2, '<< /Type /Pages /Count ' + paginas.length + ' /Kids [' +
    paginas.map((_, i) => (3 + 3 * i) + ' 0 R').join(' ') + '] >>');
  paginas.forEach((foto, i) => {
    const n = 3 + 3 * i;
    object(n, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /F ' +
      (n + 1) + ' 0 R >> >> /Contents ' + (n + 2) + ' 0 R >>');
    object(n + 1, '<< /Type /XObject /Subtype /Image /ColorSpace /DeviceRGB /BitsPerComponent 8 /Width ' +
      canvas.width + ' /Height ' + canvas.height + ' /Filter /DCTDecode /Length ' + foto.length +
      ' >>\nstream\n', foto, '\nendstream');
    const instructies = 'q 595 0 0 842 0 0 cm /F Do Q\n';
    object(n + 2, '<< /Length ' + instructies.length + ' >>\nstream\n' + instructies + 'endstream');
  });
  const tabel = positie;
  voegToe('xref\n0 ' + offsets.length + '\n0000000000 65535 f \n');
  for (const offset of offsets.slice(1)) voegToe(String(offset).padStart(10, '0') + ' 00000 n \n');
  voegToe('trailer\n<< /Size ' + offsets.length + ' /Root 1 0 R >>\nstartxref\n' + tabel + '\n%%EOF\n');
  return new Blob(delen, {type:'application/pdf'});
}
