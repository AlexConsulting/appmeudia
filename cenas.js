/* Cada arquivo de mês chama MES({...}). */
window.EPISODIOS = []; window.CULTURA = {}; window.CENAS_MES = {}; window.MESES = []; window.VIDEOS_MES = [];
window.MES = m => {
  if (MESES.some(x => x.id === m.id)) return;
  MESES.push({ id: m.id, nome: m.nome });
  Object.assign(CULTURA, m.cultura); VIDEOS_MES.push(...(m.videos || []).map(v => ({ ...v, mes: m.id }))); Object.assign(CENAS_MES, m.cenas);
  EPISODIOS.push(...m.episodios.map(e => ({ ...e, mes: m.id })));
};
/* Ilustrações originais dos episódios (também são as cartas do álbum). */
window.cena = (function () {
  let n = 0;
  const grad = (id, cores) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${cores.map((c, i) => `<stop offset="${i / (cores.length - 1)}" stop-color="${c}"/>`).join("")}</linearGradient>`;
  const telhado = (x, y, w, cor, parede) => `<path d="M${x + w * .12} ${y + w * .2}h${w * .76}v${w * .5}h-${w * .76}z" fill="${parede}"/><path d="M${x - w * .08} ${y + w * .2}Q${x + w * .14} ${y + w * .17} ${x + w * .24} ${y}H${x + w * .76}Q${x + w * .86} ${y + w * .17} ${x + w * 1.08} ${y + w * .2}Q${x + w * .5} ${y + w * .3} ${x - w * .08} ${y + w * .2}z" fill="${cor}"/>`;
  const estrelas = (pts, cor) => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${cor}"/>`).join("");
  const f = {
    amanhecer: u => `<defs>${grad(u, ["#5B7BD5", "#F3A6B5", "#FFD9A0"])}</defs><rect width="360" height="450" fill="url(#${u})"/>
      <circle cx="236" cy="190" r="58" fill="#FFF3D6"/><path d="M0 238Q70 176 140 226T270 214T360 232V450H0z" fill="#8C7FC4"/><path d="M0 276Q90 226 180 268T360 262V450H0z" fill="#5E5AA8"/>
      ${telhado(210, 262, 130, "#2A2F66", "#F6C7A5")}${telhado(-24, 280, 150, "#232858", "#F0B7A0")}${telhado(96, 318, 170, "#1B1F49", "#FFD9A8")}
      <rect x="140" y="364" width="24" height="34" fill="#FFF0B8"/><rect x="196" y="364" width="24" height="34" fill="#FFF0B8"/><path d="M0 412Q180 388 360 412V450H0z" fill="#14173A"/>
      <path d="M62 118q9-10 18 0q9-10 18 0M106 146q7-8 14 0q7-8 14 0" fill="none" stroke="#2A2F66" stroke-width="3" stroke-linecap="round"/>`,
    lanternas: u => `<defs>${grad(u, ["#1A1B4B", "#4A2C7A", "#B0457F"])}</defs><rect width="360" height="450" fill="url(#${u})"/>
      ${estrelas([[40, 60, 2], [92, 34, 1.5], [300, 46, 2], [330, 110, 1.5], [180, 28, 2], [250, 92, 1.5]], "#FFE9C9")}
      <path d="M0 70Q180 150 360 60" stroke="#12133A" stroke-width="3" fill="none"/>
      ${[[62, 142, "#FFB74A"], [150, 168, "#FF6F91"], [208, 168, "#58C6A9"], [304, 140, "#FFB74A"]].map(([x, y, c]) => `<path d="M${x} ${y - 46}V${y - 40}" stroke="#12133A" stroke-width="3"/><circle cx="${x}" cy="${y}" r="42" fill="${c}" opacity=".82"/><path d="M${x} ${y + 42}v24" stroke="${c}" stroke-width="4"/>`).join("")}
      <path d="M0 330H360V450H0z" fill="#231A55"/><path d="M0 330Q180 214 360 330V350Q180 246 0 350z" fill="#12133A"/><path d="M60 300v38M120 276v36M180 268v36M240 276v36M300 300v38" stroke="#12133A" stroke-width="7"/>
      ${[[62, "#FFB74A"], [150, "#FF6F91"], [208, "#58C6A9"], [304, "#FFB74A"]].map(([x, c]) => `<path d="M${x - 26} 378h52M${x - 18} 394h36M${x - 24} 410h48M${x - 10} 426h20" stroke="${c}" stroke-width="5" stroke-linecap="round" opacity=".6"/>`).join("")}`,
    zigurate: u => `<defs>${grad(u, ["#0F1B4C", "#2F4E9E", "#E8967A"])}</defs><rect width="360" height="450" fill="url(#${u})"/>
      ${estrelas([[36, 44, 2.5], [80, 96, 2], [128, 40, 3], [170, 84, 2], [216, 36, 2.5], [262, 78, 3], [318, 40, 2], [336, 122, 2.5], [54, 158, 2], [298, 160, 2], [196, 134, 2], [108, 136, 1.6], [20, 110, 1.6], [240, 128, 1.6]], "#FFF6D8")}
      <path d="M276 96a30 30 0 1 0 22 46a24 24 0 1 1-22-46z" fill="#FFF0C2"/>
      <path d="M96 258h168l12 40H84z" fill="#C97B4E"/><path d="M130 216h100l10 42H120z" fill="#DE9560"/><path d="M58 298h244l16 52H42z" fill="#A95F3F"/><path d="M168 216h24l22 134h-68z" fill="#F2BC82"/><path d="M164 238h32M161 256h38M158 274h44M155 292h50M152 310h56M149 328h62" stroke="#A95F3F" stroke-width="3"/>
      <path d="M0 350Q120 330 220 350T360 344V450H0z" fill="#6D3B45"/><path d="M0 396Q100 368 200 392T360 380V450H0z" fill="#3E2445"/>
      <path d="M52 404l10-30 10 30zM76 408l8-22 8 22z" fill="#F2BC82"/>`,
    trem: u => `<defs>${grad(u, ["#7FD0D8", "#CDEFE4", "#FFF1C9"])}</defs><rect width="360" height="450" fill="url(#${u})"/>
      <path d="M0 226L70 150L126 206L206 122L290 210L360 164V320H0z" fill="#5FA9A8"/><path d="M0 262L96 206L190 254L280 212L360 250V330H0z" fill="#2F8178"/>
      <path d="M0 330H360V450H0z" fill="#2D6CA8"/><path d="M0 300H360v16H0z" fill="#1B2450"/><path d="M40 316v60M130 316v60M220 316v60M310 316v60" stroke="#1B2450" stroke-width="12"/>
      <path d="M-20 236H250Q318 238 342 286Q344 298 330 298H-20z" fill="#FDFDFF"/><path d="M-20 276H338q5 9 4 14q-2 8-12 8H-20z" fill="#D6336C"/><path d="M262 248q32 6 48 26h-48z" fill="#1B2450"/>${[0, 44, 88, 132, 176, 220].map(x => `<rect x="${x}" y="248" width="30" height="18" rx="5" fill="#1B2450"/>`).join("")}
      <path d="M20 190h96M150 176h60M-10 206h70" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/><path d="M30 392h90M160 410h120M70 430h60M250 384h70" stroke="#9AD0EA" stroke-width="5" stroke-linecap="round"/>`,
    jardim: u => `<defs>${grad(u, ["#BFE3FF", "#E7D7FA", "#FFDCE8"])}</defs><rect width="360" height="450" fill="url(#${u})"/>
      <path d="M0 300Q100 250 200 292T360 270V450H0z" fill="#6DB58A"/><path d="M0 356Q120 310 230 348T360 330V450H0z" fill="#2F8A6A"/>
      ${[[112, 180, 62, "#FF7DA6", "#FFE08A", 360], [262, 236, 46, "#8E7BE8", "#FFF0B8", 380], [206, 340, 34, "#FFB04A", "#7A3E12", 430], [46, 318, 32, "#5C8DF0", "#FFF0B8", 420], [320, 372, 28, "#FF7DA6", "#FFE08A", 440]].map(([x, y, r, c, m, b]) => `<path d="M${x} ${y}Q${x + 14} ${(y + b) / 2} ${x} ${b + 20}" stroke="#175A48" stroke-width="7" fill="none"/>${[0, 60, 120, 180, 240, 300].map(a => { const q = a * Math.PI / 180; return `<circle cx="${(x + Math.cos(q) * r * .62).toFixed(1)}" cy="${(y + Math.sin(q) * r * .62).toFixed(1)}" r="${(r * .42).toFixed(1)}" fill="${c}" opacity=".9"/>`; }).join("")}<circle cx="${x}" cy="${y}" r="${(r * .34).toFixed(1)}" fill="${m}"/>`).join("")}
      <path d="M182 92q-22-26-34-4q-6 18 34 22q40-4 34-22q-12-22-34 4z" fill="#fff"/><path d="M182 86v30" stroke="#1B2450" stroke-width="4" stroke-linecap="round"/>`
  };
  return nome => `<svg viewBox="0 0 360 450" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${(CENAS_MES[nome] || f[nome] || f.amanhecer)("g" + (++n), { grad, estrelas })}</svg>`;
})();
