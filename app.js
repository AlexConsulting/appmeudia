"use strict";
(() => {
const CHAVE = "meu-dia-v1", EPS = EPISODIOS;
const $ = (s, r = document) => r.querySelector(s);
const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const local = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10), hoje = () => local(new Date());
const dataBR = iso => new Date(iso.length > 10 ? iso : iso + "T12:00").toLocaleDateString("pt-BR", { weekday: "short", day: "numeric", month: "short" });

/* ---------- dados neste aparelho ---------- */
const vazio = () => ({ cfg: { nome: "", app: "Meu Dia", tema: "claro", letra: "normal", parado: false, ouvir: false, voz: "", vel: 1, tel: "", url: "", chave: "", alergias: [], alergiasOk: false, outra: "", pronto: false }, eps: {}, humor: {}, pele: {}, diario: [], vistos: {}, dificil: "", atual: "", atualEm: "" });
const juntar = d => { const b = vazio(), r = { ...b, ...d, cfg: { ...b.cfg, ...(d && d.cfg) } }; if (r.cfg.app === "Meu Episódio") r.cfg.app = "Meu Dia"; if (!["claro", "noite", "rosa"].includes(r.cfg.tema)) r.cfg.tema = "claro"; return r; };
let gravou = true, st = vazio();
try { st = juntar(JSON.parse(localStorage.getItem(CHAVE) || localStorage.getItem("meu-episodio-v1") || "{}")); } catch { gravou = false; }
function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(st)); gravou = true; } catch { gravou = false; } }
salvar();
const prog = id => st.eps[id] || (st.eps[id] = {}), leve = () => st.dificil === hoje();
const atual = () => (st.atualEm === hoje() && EPS.find(e => e.id === st.atual)) || EPS.find(e => !(st.eps[e.id] || {}).fim) || EPS[EPS.length - 1];

let timers = [];
const limpar = () => { timers.forEach(clearInterval); timers = []; };
function aviso(t) { const a = $("#aviso"); a.textContent = t; a.classList.add("on"); clearTimeout(aviso.t); aviso.t = setTimeout(() => a.classList.remove("on"), 3200); }
function aparencia() { const r = document.documentElement; r.dataset.tema = st.cfg.tema; r.dataset.letra = st.cfg.letra; document.body.classList.toggle("parado", st.cfg.parado); $("meta[name=theme-color]").content = { noite: "#15172E", rosa: "#FFF0F5" }[st.cfg.tema] || "#F2F6FF"; document.title = st.cfg.app; }

/* ---------- voz do aparelho ---------- */
const temVoz = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
let ficha = 0, falando = false;
const vozes = () => temVoz ? speechSynthesis.getVoices().filter(v => /^pt([-_]BR)?$/i.test(v.lang)) : [];
const nota = v => (/natural|neural|premium|enhanced|aprimorada/i.test(v.name) ? 4 : 0) + (/google|francisca|thalita|luciana|fernanda|maria/i.test(v.name) ? 2 : 0);
const melhorVoz = () => vozes().find(v => v.voiceURI === st.cfg.voz) || vozes().sort((a, b) => nota(b) - nota(a))[0];
if (temVoz) speechSynthesis.getVoices();
const limpo = t => t.replace(/<[^>]+>/g, " ").replace(/R\$ ?(\d+)/g, "$1 reais").replace(/km\/h/g, "quilômetros por hora").replace(/÷/g, " dividido por ").replace(/−/g, " menos ").replace(/×/g, " vezes ").replace(/=/g, " igual a ").replace(/(\d)\.(\d)/g, "$1, $2").replace(/[\p{Extended_Pictographic}\u200d\ufe0f\u20e3]/gu, "").replace(/\bmds\b/g, "meu Deus").replace(/\s+/g, " ").trim();
function calar() { ficha++; falando = false; if (temVoz) speechSynthesis.cancel(); document.body.classList.remove("falando"); }
/* Frases curtas em fila: alguns navegadores cortam falas longas. */
function falar(texto, fim) {
  calar(); if (!temVoz) return aviso("Este navegador não tem leitura em voz alta.");
  const eu = ficha, partes = limpo(texto).match(/[^.!?…]+[.!?…]*["”]?/g) || [], v = melhorVoz();
  const acabou = () => { if (eu !== ficha) return; calar(); fim && fim(); };
  let i = 0; falando = true; document.body.classList.add("falando");
  const prox = () => { if (eu !== ficha) return; if (i >= partes.length) return acabou(); const u = new SpeechSynthesisUtterance(partes[i++].trim()); u.lang = "pt-BR"; if (v) u.voice = v; u.rate = st.cfg.vel; u.onend = prox; u.onerror = e => { if (eu !== ficha) return; calar(); botaoOuvir(); if (e.error === "not-allowed") return; if (!["canceled", "interrupted"].includes(e.error)) aviso("Não consegui falar agora. Confira o volume do aparelho."); }; falar.u = u; speechSynthesis.speak(u); };
  prox();
}
document.addEventListener("visibilitychange", () => { if (document.hidden && falando) { calar(); botaoOuvir(); } });

/* ---------- avisos ao pai (sempre visíveis para ela) ---------- */
async function avisarPai(tipo, extra) {
  if (!st.cfg.url) return "sem";
  const c = new AbortController(), t = setTimeout(() => c.abort(), 15000);
  try {
    const r = await fetch(st.cfg.url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ chave: st.cfg.chave, tipo, ...extra }), signal: c.signal });
    const j = await r.json(); return j.ok === true ? "ok" : "erro";
  } catch { return "erro"; } finally { clearTimeout(t); }
}
/* Só sinais de risco à vida. O texto do diário nunca é enviado. */
const RISCO = [/\b(quero|queria|vontade de) (morrer(?! de (rir|vergonha|amor|fome|calor|fofura))|sumir|desaparecer)\b/, /\bme (machuquei|cortei|feri) de proposito/, /\b(vou|queria|quero|vontade de|penso em|pensei em|pensando em) me (matar|machucar|cortar|ferir)/, /\bme matar\b/, /suicid/, /\b(tirar|acabar com|por fim (a|na)) (a )?minha (propria )?vida/, /\bnao (quero|queria|aguento|consigo) (mais )?(viver|existir|estar viva)/, /\bvontade de nao existir/, /\b(melhor|seria melhor) (se eu )?(morrer|morresse|nao existir|nao existisse)/];
const temRisco = t => { const x = t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); return RISCO.some(r => r.test(x)); };


/* ---------- pedaços ---------- */
const I = { hoje: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', videos: '<rect x="3" y="5" width="18" height="14" rx="4"/><path d="M10 9.5v5l4.5-2.5z"/>', album: '<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>', cuidar: '<path d="M12 20s-8-4.600-8-10.400A4.400 4.400 0 0 1 12 7a4.400 4.400 0 0 1 8 2.600C20 15.400 12 20 12 20z"/>', diario: '<path d="M5 19l1-4L16 5l3 3L9 18z"/>', eng: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', volta: '<path d="M15 5l-7 7 7 7"/>', som: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', pausa: '<path d="M8 6v12M16 6v12"/>' };
const ico = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
/* Lumi: a luzinha que acompanha o app (desenho original) */
const lumi = (c = "") => `<svg class="lumi ${c}" viewBox="0 0 120 130" aria-hidden="true"><path d="M60 6C74 30 104 42 104 78a44 44 0 0 1-88 0C16 52 40 40 60 6z" fill="#FFC531"/><path d="M60 40c8 14 28 22 28 44a28 28 0 0 1-56 0c0-18 18-26 28-44z" fill="#FFE58A"/><circle cx="46" cy="80" r="6" fill="#2B2350"/><circle cx="74" cy="80" r="6" fill="#2B2350"/><circle cx="48" cy="78" r="2" fill="#fff"/><circle cx="76" cy="78" r="2" fill="#fff"/><ellipse cx="36" cy="92" rx="6" ry="4" fill="#FF9AA8"/><ellipse cx="84" cy="92" rx="6" ry="4" fill="#FF9AA8"/><path class="sorriso" d="M52 92q8 9 16 0" fill="none" stroke="#2B2350" stroke-width="4" stroke-linecap="round"/><ellipse class="boca" cx="60" cy="96" rx="7" ry="7" fill="#C2415E"/></svg>`;
const ir = h => { if (location.hash === "#" + h) render(); else location.hash = h; };
const volta = (h = "hoje", t = "Voltar") => `<a class="volta" href="#${h}">${ico("volta")}${t}</a>`;
function casca(html, aba) {
  $("#app").innerHTML = `<div class="casca"><header class="topo"><span class="nome">${esc(st.cfg.app)}</span><a class="ajuda-topo" href="#ajuda">Preciso de ajuda</a><a class="icone" href="#ajustes" aria-label="Ajustes">${ico("eng")}</a></header>${gravou ? "" : '<p class="nota" style="margin:0 1rem 1rem">Este navegador não está guardando seus dados. Saia da janela anônima.</p>'}<main tabindex="-1">${html}</main></div><nav class="nav" aria-label="Seções">${[["hoje", "Hoje"], ["videos", "Vídeos"], ["album", "Cartas"], ["cuidar", "Cuidar"], ["diario", "Diário"]].map(([k, t]) => `<a href="#${k}" ${aba === k ? 'aria-current="page"' : ""}>${ico(k)}${t}</a>`).join("")}</nav>`;
}
/* ---------- vídeos ---------- */
const todosVideos = () => { const l = []; EPS.forEach(e => { l.push({ ...e.aprender.video, cat: "Estudo", mes: e.mes }, { ...e.curtir.video, mes: e.mes }); }); VIDEOS_MES.forEach(v => l.push(v)); return l.filter((v, i) => l.findIndex(x => x.id === v.id) === i); };
const video = (v, g) => `<button class="vid ${g || ""}" data-a="ver" data-v="${v.id}"><span class="tela"><img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" loading="lazy" referrerpolicy="no-referrer"><i></i><small>${v.d}</small></span><b>${v.t}</b><span class="canal">${st.vistos[v.id] ? "Já vi. " : ""}${v.c}</span></button>`;
document.addEventListener("error", e => { if (e.target.matches?.(".tela img")) e.target.remove(); }, true);
function abrirVideo(id) {
  calar(); botaoOuvir(); const v = todosVideos().find(x => x.id === id); if (!v) return; const antes = document.activeElement;
  st.vistos[id] = 1; salvar(); const d = document.createElement("div"); d.className = "cinema"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", v.t);
  d.innerHTML = `<button class="icone fechar" aria-label="Fechar vídeo">${ico("x")}</button><div class="quadro"><iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1" title="${esc(v.t)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div><p><b>${v.t}</b><br>${v.c}, ${v.d}</p><a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">Não abriu? Ver no YouTube</a>`;
  const fechar = () => { d.remove(); removeEventListener("hashchange", fechar); document.removeEventListener("keydown", esc_); antes?.focus?.(); }, esc_ = e => { if (e.key === "Escape") fechar(); };
  $(".fechar", d).onclick = fechar; addEventListener("hashchange", fechar); document.addEventListener("keydown", esc_); document.body.append(d); $(".fechar", d).focus();
}

/* ---------- cartões estilo stories ---------- */
let S = null, missao = "arte";
const texto = ([e, t, x]) => ({ k: "texto", e, t, x });
const receita = r => { const a = r.contem.filter(x => st.cfg.alergias.includes(x)); if (a.length) return { bloqueio: true, h: `<p class="pare">Essa não é pra você: tem <b>${a.join(" e ")}</b>. Escolha outra missão!</p>`, f: `Essa não é pra você. Tem ${a.join(" e ")}. Escolha outra missão.` };
  const alerta = (!st.cfg.alergiasOk ? "Alergias ainda não marcadas: confira com seu pai." : r.contem.length ? "Contém " + r.contem.join(", ") + "." : "") + (st.cfg.outra ? ` Sua lista: ${esc(st.cfg.outra)}.` : "");
  return { h: `${alerta ? `<p class="pare">${alerta}</p>` : ""}<p class="ing">${r.ing.map(x => `<span>${x}</span>`).join("")}</p><ol>${r.passos.map(x => `<li>${x}</li>`).join("")}</ol><p class="mini-t">Fogo e faca, só com alguém junto.</p>`, f: `${r.n}. ${alerta} Você precisa de: ${r.ing.join("; ")}. ${r.passos.join(" ")} Fogo e faca, só com alguém junto.` }; };
const SEQ = {
  fe: e => ({ cor: "sol", nome: "Fé", cards: [{ k: "verso", e: "📖", t: e.fe.v, x: e.fe.ref }, { k: "texto", e: "💛", t: e.titulo, x: e.fe.x }, { k: "texto", e: "🙏", t: "Vamos orar?", x: e.fe.o }], fim: ["Ir para o estudo", "fe-ok"] }),
  aprender: e => ({ cor: "azul", nome: e.materia, cards: [{ k: "video", t: e.aprender.t, v: e.aprender.video }, ...e.aprender.cards.map((c, i) => ({ ...texto(c), venn: e.aprender.venn && i === 1 })), ...e.aprender.quiz.map((q, i) => ({ k: "quiz", q, i }))], fim: ["Ir para a parte divertida", "aprender-ok"] }),
  curtir: e => { const c = CULTURA[e.curtir.cultura]; return { cor: "rosa", nome: "Curtir", cards: [texto(e.curtir.sabia), { k: "missao" }, ...(c && c.liberado ? [{ k: "cultura", c }] : []), { k: "video", t: "Agora, um vídeo legal", v: e.curtir.video }, { k: "texto", e: "🚀", t: "Desafio do dia", x: e.curtir.desafio }], fim: ["Pegar minha carta", "fim"] }; },
  leve: e => ({ cor: "verde", nome: "Dia leve", cards: [{ k: "verso", e: "📖", t: e.fe.v, x: e.fe.ref }, { k: "texto", e: "🫶", t: "Hoje, só um cuidado", x: "Beba água, tome um banho morninho ou fique perto de alguém. Um só já vale!" }, { k: "texto", e: "🤗", t: "Está pesado demais?", x: "Conte para alguém. Você não precisa dar conta sozinha.", ajuda: true }], fim: ["Fiz! Pegar minha carta", "fim"] }),
  dica: (e, d) => ({ cor: DICAS[d].cor, nome: DICAS[d].n, cards: DICAS[d].cards.map(texto), fim: ["Pronto", "sair"], sair: "cuidar" })
};
function abrirStory(tipo, d, modo) { S = { modo, tipo, d, i: 0, ouvindo: false, r: {}, ...SEQ[tipo](atual(), d) }; if (tipo === "curtir") missao = "arte"; if (location.hash === "#story") { renderStory(); } else location.hash = "story"; if (st.cfg.ouvir || modo) setTimeout(() => S && tocar(), 60); }
function corpo(c) {
  if (c.k === "verso") return { h: `<div class="emoji">${c.e}</div><h1 class="verso">${c.t}</h1><p class="ref">${c.x}</p>`, f: `${c.t} ${c.x.replace(/(\d+)\.(\d+)(?:-(\d+))?/, (m, a, b, z) => `${a}, versículo ${b}${z ? " a " + z : ""}`)}.` };
  if (c.k === "texto") return { h: `${c.venn ? venn() : `<div class="emoji">${c.e}</div>`}<h1>${c.t}</h1><p>${c.x}</p>${c.ajuda ? '<a class="pilula" href="#ajuda">Preciso de ajuda</a>' : ""}`, f: `${c.t}. ${c.x}` };
  if (c.k === "video") return { h: `<h1>${c.t}</h1>${video(c.v, "grande")}<p class="mini-t">Não curtiu? Pode pular.</p>`, f: `${c.t}. Toque no vídeo para assistir. Se preferir, pode pular.`, para: true };
  if (c.k === "cultura") { const x = c.c; return { h: `<div class="emoji">${x.e}</div><h1>${x.t}</h1>${x.ficha ? `<span class="selo">${x.ficha}</span>` : ""}<p>${x.x}</p>${x.at ? `<p class="fica">👀 ${x.at}</p>` : ""}<p class="pensa">💭 ${x.p}</p>`, f: `${x.t}. ${x.x} ${x.at ? "Fica ligada: " + x.at : ""} Pra pensar: ${x.p}` }; }
  if (c.k === "missao") { const m = atual().curtir.missoes, r = missao === "cozinha" ? receita(m.cozinha) : null, a = r ? [m.cozinha.e, m.cozinha.n] : m[missao];
    return { h: `<h1>Escolha uma missão</h1><div class="tres">${[["arte", "🎨", "Arte"], ["casa", "🏠", "Casa"], ["cozinha", "🍳", "Cozinha"]].map(([k, e, n]) => `<button data-a="missao" data-v="${k}" aria-pressed="${missao === k}"><span>${e}</span>${n}</button>`).join("")}</div><div class="caixa"><h2>${a[0]} ${a[1]}</h2>${r ? r.h : `<p>${a[2]}</p>`}</div>`, f: r ? r.f : `Missão: ${a[1]}. ${a[2]}`, para: true }; }
  if (c.k === "quiz") { const q = c.q, r = S.r[c.i]; return { h: `<div class="emoji">🤔</div><h1>${q.p}</h1><div class="opcoes">${q.o.map((o, j) => `<button class="${r === j ? (j === q.c ? "certa" : "quase") : ""}" data-a="resp" data-v="${j}">${o}</button>`).join("")}</div>${r == null ? "" : `<p class="retorno" role="status">${r === q.c ? "🎉 <b>Isso!</b> " + q.e : "😅 <b>Quase!</b> Tenta a outra."}</p>`}`, f: `${q.p} ${q.o.join(", ou ")}?`, para: true }; }
}
const venn = () => `<svg class="venn" viewBox="0 0 320 170" role="img" aria-label="Dois círculos que se cruzam no meio"><circle cx="118" cy="85" r="74" fill="#FF8FB4" opacity=".9"/><circle cx="202" cy="85" r="74" fill="#FFD84D" opacity=".8"/><g fill="#1C1B33" text-anchor="middle" font-weight="800" font-size="17"><text x="82" y="90">doramas</text><text x="160" y="90">os dois</text><text x="238" y="90">animes</text></g></svg>`;
function renderStory(foco = true) {
  $("#aviso").classList.remove("on");
  const c = S.cards[S.i], b = corpo(c), ult = S.i === S.cards.length - 1;
  $("#app").innerHTML = `<div class="story ${S.cor}"><div class="barras" role="progressbar" aria-valuemin="1" aria-valuemax="${S.cards.length}" aria-valuenow="${S.i + 1}" aria-label="Cartão ${S.i + 1} de ${S.cards.length}">${S.cards.map((_, i) => `<i class="${i <= S.i ? "on" : ""}"></i>`).join("")}</div><div class="s-topo"><span>${S.nome}</span><button class="icone" data-a="sair" aria-label="Fechar">${ico("x")}</button></div><main tabindex="-1" class="cartao">${b.h}</main><div class="s-pe">${temVoz ? `<button class="ouvir" data-a="ouvir">${lumi()}<span></span></button>` : ""}<div class="setas">${S.i ? `<button class="ant" data-a="ant" aria-label="Voltar um cartão">${ico("volta")}</button>` : ""}<button class="prox" data-a="${ult ? S.fim[1] : "prox"}">${ult ? S.fim[0] : c.k === "video" ? "Continuar" : "Próximo"}</button></div></div></div>`;
  botaoOuvir(); if (foco) { scrollTo(0, 0); $("main").focus({ preventScroll: true }); }
}
function botaoOuvir() { const b = $(".ouvir span"); if (b) b.textContent = falando ? "Parar" : "Ouvir"; if (!falando && S) S.ouvindo = false; }
function tocar() { if (!S || location.hash !== "#story") return; const eu = S, c = corpo(S.cards[S.i]); S.ouvindo = S.modo = true; falar(c.f, () => { if (S !== eu) return; if (!c.para && S.i < S.cards.length - 1) { timers.push(setTimeout(() => { if (S === eu && S.ouvindo) { S.i++; renderStory(); tocar(); } }, 700)); return; } botaoOuvir(); }); botaoOuvir(); }
const mover = n => { const o = S.modo || st.cfg.ouvir; limpar(); calar(); S.i = Math.max(0, Math.min(S.cards.length - 1, S.i + n)); renderStory(); if (o) tocar(); };

/* ---------- telas ---------- */
const HUM = [["😌", "Tranquila"], ["😄", "Animada"], ["🥱", "Cansada"], ["😰", "Ansiosa"], ["😢", "Triste"], ["🆘", "Muito mal"]];
const RESP = { Tranquila: "Que bom! Guarda esse momento.", Animada: "Oba! Aproveita, no seu ritmo.", Cansada: "Tá tudo bem. Que tal o dia leve?", Ansiosa: 'Bora respirar antes? <a href="#respirar">Respirar</a>', Triste: 'Sinto muito. Você não está sozinha. <a href="#ajuda">Falar com alguém</a>', "Muito mal": 'Obrigada por contar. <a href="#ajuda">Vamos chamar alguém agora</a>' };
const TEMAS = [["claro", "Claro", "#F2F6FF", "#1C1B33"], ["rosa", "Rosa", "#FFF0F5", "#4A1230"], ["noite", "Noite", "#15172E", "#F3F3FF"]];
const cores = () => `<div class="cores">${TEMAS.map(([k, n, c, t]) => `<button style="--c:${c};--t:${t}" data-a="tema" data-v="${k}" aria-pressed="${st.cfg.tema === k}">${n}</button>`).join("")}</div>`;
const T = {};
T.inicio = () => { $("#app").innerHTML = `<div class="casca"><main class="miolo entrada-app" tabindex="-1">${lumi("grande")}<h1>Oi! Eu sou a Lumi.</h1><p>Todo dia: um pouquinho de fé, um vídeo e algo legal pra fazer.</p><label class="campo">Como quer ser chamada?<input type="text" id="nome" maxlength="30" autocomplete="off"></label><h2>Você prefere...</h2><div class="dois"><button data-a="modo" data-v="1" aria-pressed="false"><span>🎧</span>Ouvir</button><button data-a="modo" data-v="0" aria-pressed="true"><span>👀</span>Ler</button></div><h2>Sua cor</h2>${cores()}<div class="nota"><h2>Nosso combinado</h2><ul><li>🔒 Seu diário não é enviado a ninguém.</li><li>💌 O resumo da semana, você vê e você envia.</li><li>🛟 Se o diário mostrar perigo pra sua vida, eu abro a tela de ajuda. Se o aviso estiver ligado, seu pai recebe um pedido pra ficar com você, sem o texto. E você vai saber.</li></ul></div><button class="btn" data-a="comecar">Combinado! Começar</button></main></div>`; };

T.hoje = () => {
  const e = atual(), p = prog(e.id), h = st.humor[hoje()], l = leve(), prox = l ? "leve" : !p.devo ? "fe" : !p.estudo ? "aprender" : "curtir";
  const passo = (k, em, n, ok, livre) => `<button class="passo ${k} ${ok ? "ok" : ""}" data-a="passo" data-v="${livre ? k : "trava-" + k}"><span>${ok ? "✅" : livre ? em : "🔒"}</span>${n}</button>`;
  casca(`<div class="miolo"><div class="ola">${lumi()}<div><h1>Oi${st.cfg.nome ? ", " + esc(st.cfg.nome) : ""}!</h1><p>Como você está?</p></div></div>
  <div class="hums">${HUM.map(([em, n]) => `<button data-a="humor" data-v="${n}" aria-pressed="${h === n}"><span>${em}</span>${n}</button>`).join("")}</div>${h ? `<p class="nota">${RESP[h]}</p>` : ""}
  <section class="capa">${cena(e.cena)}<div class="sombra"></div><div class="capa-t"><small>Dia ${e.numero}</small><h2>${e.titulo}</h2>${p.fim ? "<p>Feito! A carta é sua ⭐</p>" : `<button class="btn" data-a="passo" data-v="${prox}">${l ? "Dia leve" : p.devo ? "Continuar" : "Começar"}</button>`}</div></section>
  ${l ? "" : `<div class="passos">${passo("fe", "💛", "Fé", p.devo, true)}${passo("aprender", "🎬", e.materia, p.estudo, p.devo)}${passo("curtir", "🎉", "Curtir", p.fim, p.estudo)}</div>`}
  ${p.fim ? (EPS.every(x => prog(x.id).fim) ? '<p class="nota">Você fez todos os dias! Os próximos chegam em breve.</p>' : "") : `<button class="link" data-a="dificil">${l ? "Quero o dia completo" : "Hoje está difícil? Fazer o dia leve"}</button>`}
  <h2 class="sec">Vídeos de hoje</h2><div class="fila">${[{ ...e.aprender.video }, e.curtir.video].map(v => video(v)).join("")}</div>
  <h2 class="sec">Sua semana</h2><div class="dias">${EPS.filter(x => x.semana === e.semana).map(x => `<button data-a="dia" data-v="${x.id}" aria-current="${x.id === e.id}">${x.dia.slice(0, 3)}<span>${prog(x.id).fim ? "⭐" : x.numero}</span></button>`).join("")}</div></div>`, "hoje");
};
T.story = () => S ? renderStory() : ir("hoje");
let cat = "Tudo";
T.videos = () => { const l = todosVideos(), cs = ["Tudo", ...new Set(l.map(v => v.cat))], f = l.filter(v => cat === "Tudo" || v.cat === cat); casca(`<div class="miolo"><h1>Vídeos</h1><div class="chips">${cs.map(c => `<button data-a="cat" data-v="${c}" aria-pressed="${cat === c}">${c}</button>`).join("")}</div><div class="grade">${f.map(v => video(v)).join("")}</div><h2 class="sec">Doramas, animes e k-pop</h2><div class="cults">${Object.entries(CULTURA).filter(([, c]) => c.liberado).map(([k, c]) => `<button data-a="cult" data-v="${k}"><span>${c.e}</span><b>${c.t}</b></button>`).join("")}</div></div>`, "videos"); };
let mesAlbum = "";
const chipsMes = m => MESES.length > 1 ? `<div class="chips">${MESES.map(x => `<button data-a="mes" data-v="${x.id}" aria-pressed="${x.id === m}">${x.nome}</button>`).join("")}</div>` : "";
T.album = () => { const m = MESES.some(x => x.id === mesAlbum) ? mesAlbum : atual().mes, L = EPS.filter(e => e.mes === m), n = L.filter(e => prog(e.id).fim).length; casca(`<div class="miolo"><h1>Minhas cartas</h1><p>${n ? `${n} de ${L.length}. Elas não somem nunca!` : "Termine um dia e ganhe a primeira."}</p>${chipsMes(m)}<div class="album">${L.map(e => prog(e.id).fim ? `<div class="carta">${cena(e.cena)}<b>${e.titulo}</b></div>` : `<div class="carta vazia">Dia ${e.numero}</div>`).join("")}</div></div>`, "album"); };
T.carta = () => { const e = atual(); $("#app").innerHTML = `<div class="story sol premio"><main tabindex="-1" class="cartao"><h1>Carta nova!</h1><div class="carta gira">${cena(e.cena)}<b>${e.titulo}</b></div><p>${st.cfg.nome ? esc(st.cfg.nome) + ", você" : "Você"} conseguiu!</p></main><div class="s-pe"><div class="setas"><a class="prox" href="#album">Ver minhas cartas</a></div><a class="link" href="#hoje">Voltar ao início</a></div></div>`; };

T.cuidar = () => { const p = st.pele[hoje()] || {}, k = Object.keys(st.pele).filter(d => d !== hoje() && (st.pele[d].coceira || st.pele[d].gatilho)).sort().reverse().slice(0, 14);
  casca(`<div class="miolo"><h1>Cuidar de mim</h1><div class="blocos"><a class="bl verde" href="#respirar"><span>🫁</span>Respirar</a><a class="bl amarelo" href="#frases"><span>💬</span>Mostrar uma frase</a>${Object.entries(DICAS).map(([k, d]) => `<button class="bl ${d.cor}" data-a="dica" data-v="${k}"><span>${d.e}</span>${d.n}</button>`).join("")}</div>
  <section class="painel"><h2>Minha pele hoje</h2><div class="dois"><button data-a="pele" data-v="manha" aria-pressed="${!!p.manha}"><span>☀️</span>Hidratei de manhã</button><button data-a="pele" data-v="noite" aria-pressed="${!!p.noite}"><span>🌙</span>Hidratei à noite</button></div><h3>Coceira</h3><div class="chips">${["Nada", "Pouca", "Média", "Muita"].map(x => `<button data-a="coceira" data-v="${x}" aria-pressed="${p.coceira === x}">${x}</button>`).join("")}</div><label class="campo">O que incomodou?<input type="text" data-c="gatilho" maxlength="120" placeholder="Calor, roupa, produto..." value="${esc(p.gatilho)}"></label>${k.length ? `<details><summary>Outros dias</summary>${k.map(d => `<p><b>${dataBR(d)}</b>: ${esc((st.pele[d].coceira || "sem nota").toLowerCase())}. ${esc(st.pele[d].gatilho || "")}</p>`).join("")}</details>` : ""}</section></div>`, "cuidar"); };
T.frases = () => casca(`<div class="miolo">${volta("cuidar")}<h1>Toque e mostre a tela</h1><div class="frases">${FRASES.map((f, i) => `<button data-a="frase" data-v="${i}">${f}</button>`).join("")}</div></div>`, "cuidar");
T.respirar = () => casca(`<div class="miolo centro">${volta("cuidar")}<div class="respira"><div id="resp" role="status">Pronta?</div></div><button class="btn" data-a="respirar">Começar</button></div>`, "cuidar");

let rascunho = "";
T.diario = () => casca(`<div class="miolo"><h1>Meu diário</h1><p>Não é enviado a ninguém. <a href="#combinado">Nosso combinado</a></p><textarea id="nota" aria-label="Escreva aqui" placeholder="Pode ser uma palavra só. Ou toque no microfone do teclado e fale!">${esc(rascunho)}</textarea><button class="btn" data-a="guardar">Guardar</button>${st.diario.map(d => `<article class="entrada"><time>${dataBR(d.em)}</time><p>${esc(d.texto)}</p><button class="mini" data-a="apagar" data-v="${d.id}">Apagar</button></article>`).join("")}</div>`, "diario");
T.combinado = () => casca(`<div class="miolo">${volta("diario")}<h1>Nosso combinado</h1><ul class="regras"><li>🔒 O diário fica neste aparelho. Quem abrir este navegador consegue ver, então use a senha da tela.</li><li>💌 O resumo da semana tem só humor e dias feitos. Você envia.</li><li>🛟 Palavras de perigo pra sua vida abrem a ajuda. ${st.cfg.url ? "O aviso está ligado: seu pai recebe um pedido pra ficar com você, sem o texto." : "O aviso automático ainda não está ligado."}</li><li>🤝 Eu posso errar. Precisou? Chame alguém, não espere por mim.</li></ul></div>`, "diario");

let estadoAviso = "", motivoAjuda = "";
T.ajuda = () => {
  $("#aviso").classList.remove("on"); const t = st.cfg.tel.replace(/\D/g, ""), z = t.length <= 11 ? "55" + t : t;
  const msg = { ok: "Seu pai foi avisado por e-mail. Ligue também: ele pode demorar a ver.", enviando: "Avisando seu pai...", erro: "Não consegui confirmar o aviso. Ligue ou chame alguém de casa.", sem: "O aviso por e-mail não está ligado. Ligue ou chame alguém de casa." }[estadoAviso];
  casca(`<div class="miolo">${volta("hoje")}<h1>${motivoAjuda ? "Você não precisa carregar isso sozinha" : "Que bom que você veio aqui"}</h1><p>${motivoAjuda ? "Guardei sua anotação. Ela mostra que hoje pode estar muito difícil. Se entendi errado, tudo bem. Sua vida é preciosa, e alguém precisa saber agora." : "Chame alguém para ficar com você. Não precisa explicar tudo."}</p>${msg ? `<p class="nota" role="status">${msg}</p>` : ""}
  ${t ? `<a class="btn" href="tel:+${z}">Ligar para meu pai</a><a class="btn sec" href="https://wa.me/${z}?text=${encodeURIComponent("Pai, preciso de você agora. Pode vir ficar comigo?")}" target="_blank" rel="noopener">WhatsApp do meu pai</a>` : '<p class="nota">Falta cadastrar o telefone do seu pai. <a href="#ajustes">Cadastrar</a></p>'}
  ${st.cfg.url && !["ok", "enviando"].includes(estadoAviso) ? '<button class="btn sec" data-a="avisar">Avisar meu pai por e-mail</button>' : ""}<button class="btn sec" data-a="frase" data-v="pede">Mostrar “preciso de você” na tela</button>
  <section class="painel"><h2>Não se sente segura agora?</h2><p>Se pensa em se machucar ou em não viver mais, vá para perto de um adulto e ligue:</p><a class="btn" href="tel:192">192, emergência</a><a class="btn sec" href="tel:188">188, CVV, 24 horas</a><p class="mini-t">Prefere escrever? O <a href="https://cvv.org.br" target="_blank" rel="noopener">CVV tem chat</a>.</p></section></div>`, "");
};
const semana = () => Array.from({ length: 7 }, (_, i) => local(new Date(Date.now() - (6 - i) * 864e5)));
const resumo = () => { const s = semana(); return s.map(d => `${dataBR(d)}: ${st.humor[d] || "sem registro"}`).join("\n") + `\nDias concluídos: ${EPS.filter(e => s.includes(prog(e.id).fim)).length}`; };
const ALERG = ["leite", "ovo", "trigo", "soja", "amendoim", "castanhas", "gergelim", "peixe", "frutos do mar", "frutas"];
const marca = (g, t) => `<label class="marcar"><input type="checkbox" data-g="${g}" ${(g === "letra" ? st.cfg.letra === "grande" : st.cfg[g]) ? "checked" : ""}>${t}</label>`;
T.ajustes = () => casca(`<div class="miolo">${volta("hoje")}<h1>Ajustes</h1><label class="campo">Meu nome<input type="text" data-g="nome" maxlength="30" value="${esc(st.cfg.nome)}"></label>
  <h2 class="sec">Voz</h2>${marca("ouvir", "Ler em voz alta sozinho")}<div class="chips">${[[.8, "Devagar"], [1, "Normal"], [1.2, "Rápida"]].map(([v, n]) => `<button data-a="vel" data-v="${v}" aria-pressed="${st.cfg.vel === v}">${n}</button>`).join("")}</div>${vozes().length > 1 ? `<label class="campo">Escolher a voz<select data-g="voz"><option value="">Automática</option>${vozes().map(v => `<option value="${esc(v.voiceURI)}" ${st.cfg.voz === v.voiceURI ? "selected" : ""}>${esc(v.name)}</option>`).join("")}</select></label>` : ""}<button class="btn sec" data-a="testar-voz">Testar a voz</button>
  <h2 class="sec">Aparência</h2>${cores()}${marca("letra", "Letra maior")}${marca("parado", "Sem animações")}
  <details><summary>Resumo da semana</summary><p>É só isto que vai para seu pai:</p><pre>${resumo()}</pre><button class="btn" data-a="resumo">Enviar o resumo</button></details>
  <details><summary>Configurar com seu pai</summary><h3>Alergias</h3><div class="chips">${ALERG.map(x => `<button data-a="alergia" data-v="${x}" aria-pressed="${st.cfg.alergias.includes(x)}">${x === "trigo" ? "trigo e glúten" : x}</button>`).join("")}</div><label class="campo">Outras<input type="text" data-g="outra" maxlength="120" value="${esc(st.cfg.outra)}"></label>${marca("alergiasOk", "Conferimos a lista juntos")}<label class="campo">Celular do pai, com DDD<input type="tel" data-g="tel" value="${esc(st.cfg.tel)}"></label><label class="campo">Endereço do aviso por e-mail<input type="url" data-g="url" placeholder="Link do Google Apps Script" value="${esc(st.cfg.url)}"></label><label class="campo">Senha do aviso<input type="text" data-g="chave" autocomplete="off" value="${esc(st.cfg.chave)}"></label><button class="btn sec" data-a="teste">Enviar e-mail de teste</button></details>
  <details><summary>Levar para outro aparelho</summary><p>A cópia inclui o diário. Guarde num lugar seu.</p><button class="btn sec" data-a="exportar">Baixar cópia</button><label class="btn sec">Abrir uma cópia<input type="file" id="importar" accept="application/json,.json"></label></details></div>`, "");

/* Página do pai: endereço do app + #revisao */
T.revisao = () => { const m = MESES.some(x => x.id === mesAlbum) ? mesAlbum : MESES[MESES.length - 1].id, L = EPS.filter(e => e.mes === m), V = todosVideos().filter(v => v.mes === m);
  casca(`<div class="miolo"><h1>Revisão do mês</h1><p>Página do pai. Nada aqui altera o progresso dela.</p>${chipsMes(m)}<details open><summary>Vídeos (${V.length})</summary><ol>${V.map(v => `<li><a href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">${v.t}</a>, ${v.d} (${v.cat})</li>`).join("")}</ol></details><details><summary>Doramas, animes e k-pop</summary>${Object.values(CULTURA).map(c => `<p><b>${c.e} ${c.t}</b>${c.liberado ? "" : " (escondido, aguardando você)"}<br>${c.ficha ? c.ficha + ". " : ""}${c.x} ${c.at ? "Atenção: " + c.at : ""} ${c.p}</p>`).join("")}</details>${L.map(e => { const c = e.curtir.missoes.cozinha; return `<details><summary>${e.numero}. ${e.titulo}</summary><p><b>${e.fe.ref}:</b> ${e.fe.v} ${e.fe.x} ${e.fe.o}</p><p><b>${e.materia}, ${e.aprender.t}:</b> ${e.aprender.cards.map(x => `${x[1]}: ${x[2]}`).join(" ")}</p><p><b>Curtir:</b> ${e.curtir.sabia[1]}. ${e.curtir.sabia[2]} Arte: ${e.curtir.missoes.arte[2]} Casa: ${e.curtir.missoes.casa[2]} Desafio: ${e.curtir.desafio}</p><p><b>${c.n}:</b> ${c.ing.join(", ")}. ${c.passos.join(" ")} ${c.contem.length ? "Contém " + c.contem.join(", ") + "." : ""}</p></details>`; }).join("")}</div>`, ""); };

/* ---------- ações ---------- */
const manter = f => { const y = scrollY; f(); scrollTo(0, y); };
const apertar = (sel, v) => document.querySelectorAll(`[data-a="${sel}"]`).forEach(b => b.setAttribute("aria-pressed", b.dataset.v === v));
const passar = (k, tipo) => { const p = prog(atual().id); const m = S?.modo; p[k] = 1; salvar(); limpar(); calar(); abrirStory(tipo, null, m); };
const A = {
  comecar() { st.cfg.nome = $("#nome").value.trim(); st.cfg.pronto = true; salvar(); aparencia(); ir("hoje"); },
  modo(v) { st.cfg.ouvir = v === "1"; salvar(); apertar("modo", v); if (v === "1") falar("Oi! Eu sou a Lumi. Eu leio tudo pra você."); else calar(); },
  tema(v) { st.cfg.tema = v; salvar(); aparencia(); apertar("tema", v); },
  passo(v) { if (v === "trava-aprender") return aviso("Primeiro a parte da fé. Ela é rapidinha!"); if (v === "trava-curtir") return aviso("Essa abre depois do estudo."); abrirStory(v); },
  dica(v) { abrirStory("dica", v); }, ver(v) { limpar(); abrirVideo(v); },
  prox() { mover(1); }, ant() { mover(-1); }, ouvir() { if (falando || S.ouvindo) { limpar(); calar(); S.ouvindo = S.modo = false; botaoOuvir(); } else tocar(); },
  sair() { const h = S?.sair || "hoje"; S = null; ir(h); },
  "fe-ok"() { passar("devo", "aprender"); }, "aprender-ok"() { passar("estudo", "curtir"); },
  fim() { const e = atual(), p = prog(e.id), novo = !p.fim; st.atual = e.id; st.atualEm = hoje(); p.fim = p.fim || hoje(); salvar(); S = null; ir(novo ? "carta" : "hoje"); },
  resp(v) { S.r[S.cards[S.i].i] = +v; limpar(); calar(); renderStory(false); if (st.cfg.ouvir) falar($(".retorno").textContent, botaoOuvir); botaoOuvir(); },
  missao(v) { missao = v; limpar(); calar(); renderStory(false); if (st.cfg.ouvir) tocar(); },
  cult(k) { const c = CULTURA[k]; S = { tipo: "cult", i: 0, r: {}, ouvindo: false, cor: "rosa", nome: c.tema, cards: [{ k: "cultura", c }], fim: ["Pronto", "sair"], sair: "videos" }; ir("story"); if (st.cfg.ouvir) setTimeout(() => S && tocar(), 60); },
  dia(v) { st.atual = v; st.atualEm = hoje(); salvar(); render(); }, dificil() { st.dificil = leve() ? "" : hoje(); salvar(); render(); },
  humor(v) { st.humor[hoje()] = v; salvar(); manter(render); }, cat(v) { cat = v; render(); }, mes(v) { mesAlbum = v; render(); },
  pele(v, b) { const p = st.pele[hoje()] ||= {}; p[v] = !p[v]; salvar(); b.setAttribute("aria-pressed", p[v]); }, coceira(v) { (st.pele[hoje()] ||= {}).coceira = v; salvar(); apertar("coceira", v); },
  frase(v) { const t = v === "pede" ? "Preciso de você aqui comigo agora." : FRASES[v], d = document.createElement("button"), antes = document.activeElement; d.className = "telona"; d.innerHTML = `${t}<small>Toque para fechar</small>`; d.onclick = () => { calar(); d.remove(); antes?.focus?.(); }; document.body.append(d); d.focus(); if (st.cfg.ouvir) falar(t); },
  respirar(v, b) { limpar(); const c = $(".respira"), t = $("#resp"); b.textContent = "Recomeçar"; let n = 0; const ciclo = () => { if (n++ >= 6) { limpar(); c.className = "respira"; t.textContent = "Muito bem!"; return; } c.className = "respira in"; t.textContent = "Puxe"; if (st.cfg.ouvir) falar("Puxe"); timers.push(setTimeout(() => { c.className = "respira out"; t.textContent = "Solte"; if (st.cfg.ouvir) falar("Solte"); }, 4000)); }; ciclo(); timers.push(setInterval(ciclo, 10000)); },
  vel(v) { st.cfg.vel = +v; salvar(); apertar("vel", v); }, "testar-voz"() { falar("Oi! Eu sou a Lumi. Vamos juntas?"); },
  async guardar() { const x = $("#nota").value.trim(); if (!x) return aviso("Escreva algo antes."); st.diario.unshift({ id: Date.now().toString(36), em: new Date().toISOString(), texto: x }); rascunho = ""; salvar();
    if (!temRisco(x)) { render(); return aviso(gravou ? "Guardado!" : "O navegador não deixou guardar."); }
    motivoAjuda = "diario"; estadoAviso = st.cfg.url ? "enviando" : "sem"; ir("ajuda"); if (st.cfg.url) { estadoAviso = await avisarPai("risco"); if (location.hash === "#ajuda") render(); } },
  apagar(v) { if (confirm("Apagar esta anotação? Não dá para desfazer.")) { st.diario = st.diario.filter(d => d.id !== v); salvar(); render(); } },
  async avisar() { estadoAviso = "enviando"; render(); estadoAviso = await avisarPai("ajuda"); if (location.hash === "#ajuda") render(); },
  async resumo(v, b) { const t = resumo(); if (st.cfg.url) { b.disabled = true; b.textContent = "Enviando..."; const r = await avisarPai("resumo", { texto: t }); b.disabled = false; b.textContent = "Enviar o resumo"; return aviso(r === "ok" ? "Resumo enviado." : "Não consegui confirmar o envio. Tente de novo."); } const n = st.cfg.tel.replace(/\D/g, ""); if (!n) return aviso("Cadastre o celular do seu pai logo abaixo."); window.open(`https://wa.me/${n.length <= 11 ? "55" + n : n}?text=${encodeURIComponent("Meu resumo da semana\n" + t)}`, "_blank", "noopener"); },
  async teste(v, b) { if (!st.cfg.url) return aviso("Cole primeiro o endereço do aviso."); b.disabled = true; const r = await avisarPai("teste"); b.disabled = false; aviso(r === "ok" ? "Enviado. Confira o e-mail e o spam." : "Não funcionou. Confira o endereço e a senha."); },
  alergia(v, b) { const a = st.cfg.alergias; a.includes(v) ? a.splice(a.indexOf(v), 1) : a.push(v); salvar(); b.setAttribute("aria-pressed", a.includes(v)); },
  exportar() { const { url, chave, ...cfg } = st.cfg, u = URL.createObjectURL(new Blob([JSON.stringify({ ...st, cfg }, null, 1)], { type: "application/json" })), a = Object.assign(document.createElement("a"), { href: u, download: "meu-dia.json" }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); }
};
document.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (b && A[b.dataset.a]) A[b.dataset.a](b.dataset.v, b); });
document.addEventListener("input", e => { const t = e.target; if (t.id === "nota") rascunho = t.value;
  if (t.dataset.g) { const g = t.dataset.g; st.cfg[g] = g === "letra" ? (t.checked ? "grande" : "normal") : t.type === "checkbox" ? t.checked : t.value.trim(); salvar(); aparencia(); }
  if (t.dataset.c) { (st.pele[hoje()] ||= {})[t.dataset.c] = t.value; salvar(); } });
document.addEventListener("change", async e => { if (e.target.id !== "importar" || !e.target.files[0]) return;
  try { const d = JSON.parse(await e.target.files[0].text()); if (!d.cfg || !Array.isArray(d.diario) || !d.eps) throw 0; if (!confirm("Isto troca os dados deste aparelho pelos da cópia. Continuar?")) return; const { url, chave } = st.cfg; st = juntar(d); st.diario = st.diario.map((x, i) => ({ id: "i" + i + Date.now().toString(36), em: isNaN(Date.parse(x.em)) ? new Date().toISOString() : String(x.em), texto: String(x.texto || "") })); Object.assign(st.cfg, { url, chave, alergias: ALERG.filter(x => [].concat(st.cfg.alergias).includes(x)), tel: String(st.cfg.tel || ""), vel: [.8, 1, 1.2].includes(st.cfg.vel) ? st.cfg.vel : 1 }); salvar(); aparencia(); ir("hoje"); aviso("Cópia aberta."); } catch { aviso("Este arquivo não é uma cópia do app."); } });

let ultima = "";
function render() {
  limpar(); calar(); let r = location.hash.slice(1) || "hoje";
  if (r === "revisao") { ultima = r; return T.revisao(); }
  if (!st.cfg.pronto) r = "inicio"; else if (!T[r] || r === "inicio") r = "hoje";
  if (r !== "ajuda") { estadoAviso = ""; motivoAjuda = ""; } if (r !== "story") S = null;
  T[r](); if (r !== ultima && r !== "story") { scrollTo(0, 0); if (ultima) $("main")?.focus({ preventScroll: true }); } ultima = r;
}
/* Procura os meses em ordem e para no primeiro que ainda não existe. */
const abrirMes = id => new Promise(ok => { const s = document.createElement("script"); s.src = `conteudo/${id}.js`; s.onload = () => ok(true); s.onerror = () => ok(false); document.head.append(s); });
(async () => {
  aparencia();
  if (!EPS.length) for (let m = 2; m <= 12; m++) if (!await abrirMes("2027-" + String(m).padStart(2, "0"))) break;
  if (!EPS.length) { $("#app").innerHTML = '<div class="miolo"><h1>Não consegui abrir</h1><p>Confira a internet e abra de novo. Se precisa de ajuda agora, chame alguém de casa ou ligue 188 (CVV) ou 192 (emergência).</p></div>'; return; }
  if (location.hash === "#story") history.replaceState(null, "", "#hoje");
  addEventListener("hashchange", render); render();
})();
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
})();
