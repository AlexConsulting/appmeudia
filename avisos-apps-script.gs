/* AVISO POR E-MAIL do app Meu Dia.
   Cole em script.google.com, na conta Google do pai. NÃO suba no GitHub. */
const EMAIL = "alims@gmail.com";
const CHAVE = "TROQUE-POR-UMA-SENHA-LONGA";

/* PASSO 1: escolha "testarEmail" no menu do topo e clique em Executar.
   O Google pede autorização na primeira vez. O e-mail deve chegar. */
function testarEmail() {
  MailApp.sendEmail(EMAIL, "Meu Dia: teste do script", "O script consegue enviar e-mail. Agora falta publicar como App da Web.");
}

/* PASSO 2: depois de publicar, abra o endereço /exec no navegador. */
function doGet() {
  return ContentService.createTextOutput(CHAVE.indexOf("TROQUE") === 0 ? "No ar, mas falta trocar a senha (CHAVE) e publicar uma nova versao." : "No ar. Pode colar este endereco no app.");
}

function doPost(e) {
  const sair = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
  try {
    const d = JSON.parse(e.postData.contents);
    if (CHAVE.indexOf("TROQUE") === 0 || d.chave !== CHAVE) return sair({ ok: false });
    const tipos = {
      risco: ["URGENTE: ela precisa de você agora", "O diário do app teve palavras que podem indicar risco à vida. Ela viu a tela de ajuda e sabe que você foi avisado.\n\nVá até ela agora, com calma. Escute antes de aconselhar e pergunte diretamente se ela pensa em se machucar ou em morrer. Não a deixe sozinha.\n\nSe houver perigo imediato, ligue 192. O CVV atende no 188, 24 horas. Avise também a terapeuta ou o psiquiatra.\n\nO aplicativo pode ter se enganado. O texto do diário não é enviado, para proteger a confiança entre vocês."],
      ajuda: ["Ela pediu sua ajuda no app", "Ela tocou em \"Avisar meu pai\". Procure por ela agora."],
      resumo: ["Resumo da semana", "Enviado por ela:\n\n" + String(d.texto || "").slice(0, 1500)],
      teste: ["Teste do aviso", "Funcionou. Os avisos do app chegam neste e-mail."]
    };
    if (!Object.prototype.hasOwnProperty.call(tipos, d.tipo)) return sair({ ok: false });
    MailApp.sendEmail(EMAIL, tipos[d.tipo][0], tipos[d.tipo][1]);
    return sair({ ok: true });
  } catch (err) { return sair({ ok: false }); }
}
