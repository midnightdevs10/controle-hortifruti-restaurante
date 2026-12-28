// ==============================================================
//  WEB APP — recebe os pedidos do site de HORTIFRUTI e grava na planilha.
//
//  • A planilha COMEÇA VAZIA: na primeira gravação o script cria
//    sozinho TODAS as colunas (Carimbo, Solicitante, Data, Fornecedor,
//    os 59 itens da lista fixa, Observações, STATUS NF, VALOR TOTAL)
//  • Itens "fora da lista" viram colunas "NOME (KG)" ou "NOME (UN)"
//    no FIM da tabela — permanentes, reutilizadas nos próximos pedidos
//  • Se chamado SEM parâmetros de pedido, retorna a lista de itens extras
//    (para o site montar a lista "Itens do pedido" dinamicamente)
//  • STATUS NF = "Aguardando NF" automático; VALOR TOTAL fica em branco
//  • Envia e-mail de aviso a cada novo pedido (como o aviso-email.gs antigo,
//    mas integrado aqui, porque não existe Google Form neste projeto)
//  • Colunas localizadas pelo CABEÇALHO — à prova de deslocamentos
//
//  ⚡ ATUALIZAÇÃO: cole ESTA versão no editor (substitua tudo), salve e:
//     Implantar → Gerenciar implantações → ✏️ →
//     Versão: "Nova versão" → Implantar (a URL /exec é a mesma)
// ==============================================================

// E-mail que recebe o aviso de novo pedido (troque aqui se mudar)
var EMAIL_DESTINO = "ligia.romeiro@gmail.com";

// A planilha começa vazia; usamos a PRIMEIRA aba e a renomeamos para
// "Hortifruti" na primeira gravação (se ainda estiver com nome padrão).
var NOME_ABA_ALVO = "Hortifruti";

// Cabeçalhos das colunas básicas (na ordem)
var COL_BASE = [
  "Carimbo de data/hora",
  "Solicitante",
  "Data do Pedido",
  "Pedido feito para qual fornecedor?"
];

// Cabeçalhos no final da linha
var COL_CAUDA = [
  "Observações Gerais:",
  "STATUS NF",
  "VALOR TOTAL"
];

// Itens da LISTA FIXA: chave que o site envia (q_ + chave) + cabeçalho da coluna
var ITENS = [
  { chave: "abacaxi",        hdr: "Abacaxi (UN)" },
  { chave: "abobrinha",      hdr: "Abobrinha (KG)" },
  { chave: "acelga",         hdr: "Acelga (UN)" },
  { chave: "acerola",        hdr: "Acerola (KG)" },
  { chave: "agriao",         hdr: "Agrião (UN)" },
  { chave: "alecrim",        hdr: "Alecrim (UN)" },
  { chave: "alface",         hdr: "Alface (UN)" },
  { chave: "alho",           hdr: "Alho (KG)" },
  { chave: "almeirao",       hdr: "Almeirão (UN)" },
  { chave: "escarola",       hdr: "Escarola (UN)" },
  { chave: "banana",         hdr: "Banana (KG)" },
  { chave: "batata_doce",    hdr: "Batata Doce (KG)" },
  { chave: "batata_inglesa", hdr: "Batata Inglesa (KG)" },
  { chave: "berinjela",      hdr: "Berinjela (KG)" },
  { chave: "beterraba",      hdr: "Beterraba (KG)" },
  { chave: "brocolis",       hdr: "Brócolis (UN)" },
  { chave: "broto_feijao",   hdr: "Broto de feijão (moyashi) (UN)" },
  { chave: "caju",           hdr: "Caju (UN)" },
  { chave: "cebola",         hdr: "Cebola (KG)" },
  { chave: "cebolinha",      hdr: "Cebolinha (UN)" },
  { chave: "cenoura",        hdr: "Cenoura (KG)" },
  { chave: "cheiro_verde",   hdr: "Cheiro-verde (UN)" },
  { chave: "chuchu",         hdr: "Chuchu (KG)" },
  { chave: "coentro",        hdr: "Coentro (UN)" },
  { chave: "cogumelo",       hdr: "Cogumelo (Champignon / Shimeji) (KG)" },
  { chave: "couve_manteiga", hdr: "Couve Manteiga (UN)" },
  { chave: "couve_flor",     hdr: "Couve-flor (UN)" },
  { chave: "gengibre",       hdr: "Gengibre (KG)" },
  { chave: "goiaba",         hdr: "Goiaba (KG)" },
  { chave: "hortela",        hdr: "Hortelã (UN)" },
  { chave: "inhame_cara",    hdr: "Inhame / Cará (KG)" },
  { chave: "laranja",        hdr: "Laranja (pera / lima) (KG)" },
  { chave: "limao",          hdr: "Limão (KG)" },
  { chave: "maca",           hdr: "Maçã (KG)" },
  { chave: "mamao",          hdr: "Mamão (Formosa / Papaia) (KG)" },
  { chave: "mandioca",       hdr: "Mandioca / Aipim (KG)" },
  { chave: "mandioquinha",   hdr: "Mandioquinha (batata-baroa) (KG)" },
  { chave: "manga",          hdr: "Manga (KG)" },
  { chave: "manjericao",     hdr: "Manjericão (UN)" },
  { chave: "maracuja",       hdr: "Maracujá (KG)" },
  { chave: "melancia",       hdr: "Melancia (KG)" },
  { chave: "melao",          hdr: "Melão (KG)" },
  { chave: "milho_verde",    hdr: "Milho verde (espiga / debulhado) (UN)" },
  { chave: "morango",        hdr: "Morango (KG)" },
  { chave: "palmito",        hdr: "Palmito (KG)" },
  { chave: "pepino",         hdr: "Pepino (KG)" },
  { chave: "pera",           hdr: "Pera (KG)" },
  { chave: "pimenta",        hdr: "Pimenta dedo-de-moça / Pimenta-de-cheiro (KG)" },
  { chave: "pimentao",       hdr: "Pimentão (KG)" },
  { chave: "quiabo",         hdr: "Quiabo (KG)" },
  { chave: "rabanete",       hdr: "Rabanete (UN)" },
  { chave: "repolho_branco", hdr: "Repolho branco (UN)" },
  { chave: "repolho_roxo",   hdr: "Repolho roxo (UN)" },
  { chave: "rucula",         hdr: "Rúcula (UN)" },
  { chave: "salsinha",       hdr: "Salsinha (UN)" },
  { chave: "tomate",         hdr: "Tomate (KG)" },
  { chave: "tomilho",        hdr: "Tomilho (UN)" },
  { chave: "uva",            hdr: "Uva (KG)" },
  { chave: "vagem",          hdr: "Vagem (KG)" }
];

/** GET e POST funcionam dos dois jeitos (o site usa GET com query). */
function doGet(e) { return processar(e); }
function doPost(e) { return processar(e); }

function processar(e) {
  try {
    var p = (e && e.parameter) || {};
    if (!ehPedido(p)) return listarExtras();   // chamada sem pedido = pedir lista de extras

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = abaPedido(ss);
    montarEstrutura(sh);          // cria as colunas que faltarem (na 1ª vez, todas)
    var headers = lerHeaders(sh);

    // -------------------------------------------------------------
    // 1) Itens fora da lista: agrupa por NOME + UNIDADE (repetidos somam)
    //    e cria as colunas que faltam no FIM da tabela
    // -------------------------------------------------------------
    var outros = agruparOutros(p);
    var novasColunas = 0;
    outros.ordem.forEach(function (o) {
      if (indiceDe(headers, o.chave) < 0) {
        var pos = Math.max(sh.getLastColumn(), 1) + 1;
        sh.getRange(1, pos).setValue(o.chave);   // cabeçalho ex.: "Batata-roxa (KG)"
        headers.push(o.chave);
        novasColunas++;
      }
    });

    // -------------------------------------------------------------
    // 2) Monta a linha — toda coluna localizada pelo cabeçalho
    // -------------------------------------------------------------
    var row = [];
    for (var i = 0; i < Math.max(sh.getLastColumn(), 1); i++) row.push("");

    function escrever(hdr, valor, rotulo) {
      var idx = indiceDe(headers, hdr);
      if (idx >= 0) row[idx] = valor;
      return idx;
    }

    var dataAgora = new Date();
    escrever("Carimbo de data/hora", dataAgora);
    escrever("Solicitante", p["sol"] || "");
    escrever("Data do Pedido", p["data"] || "");
    escrever("Pedido feito para qual fornecedor?", p["forn"] || "");
    ITENS.forEach(function (item) {
      var v = p["q_" + item.chave];
      escrever(item.hdr, v !== undefined && v !== "" ? Number(v) : "", item.chave);
    });
    escrever("Observações Gerais:", p["obs"] || "");
    escrever("STATUS NF", "Aguardando NF");   // ⭐ automático
    // VALOR TOTAL fica em branco de propósito

    // itens fora da lista (colunas garantidas no passo 1)
    outros.ordem.forEach(function (o) {
      var idx = indiceDe(headers, o.chave);
      if (idx >= 0) row[idx] = outros.mapa[o.chave];
    });

    sh.appendRow(row);

    avisarNovoPedido(p);   // e-mail (falha aqui não derruba o pedido)

    return resposta({
      ok: true,
      linha: sh.getLastRow(),
      aba: sh.getName(),
      colunas_novas: novasColunas,
      fornecedor: p["forn"] || ""
    });
  } catch (erro) {
    return resposta({ ok: false, erro: String(erro) });
  }
}

// ---------------------------------------------------------------
// Lista de extras: devolve os cabeçalhos dos itens "fora da lista"
// já cadastrados (ex.: "Batata-roxa (KG)") — o site separa o nome
// da unidade e monta a lista de itens permanentemente.
// ---------------------------------------------------------------
function listarExtras() {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = abaPedido(ss);
    var headers = lerHeaders(sh);
    var conhecidas = nomesConhecidas();
    var extras = [];
    for (var i = Math.min(COL_BASE.length, headers.length); i < headers.length; i++) {
      var nome = String(headers[i]).trim();
      if (!nome) continue;
      if (conhecidas.indexOf(nome.toLowerCase()) >= 0) continue;
      extras.push(nome);
    }
    return resposta({ ok: true, extras: extras });
  } catch (erro) {
    return resposta({ ok: false, extras: [], erro: String(erro) });
  }
}

function nomesConhecidas() {
  var lista = [];
  COL_CAUDA.forEach(function (h) { lista.push(h); });
  ITENS.forEach(function (item) { lista.push(item.hdr); });
  return lista.map(function (s) { return String(s).trim().toLowerCase(); });
}

// ---------------------------------------------------------------
// utilidades
// ---------------------------------------------------------------

/** Devolve a aba (renomeia a primeira para "Hortifruti" na 1ª vez). */
function abaPedido(ss) {
  var sh = ss.getSheetByName(NOME_ABA_ALVO) || ss.getSheets()[0];
  if (sh.getLastRow() === 0) {
    var nomesPadrao = { "planilha1": 1, "sheet1": 1, "página1": 1 };
    if (nomesPadrao[String(sh.getName()).toLowerCase()]) {
      try { sh.setName(NOME_ABA_ALVO); } catch (err) {}
    }
  }
  return sh;
}

/** É um pedido (tem algum parâmetro de entrada) ou uma consulta de lista? */
function ehPedido(p) {
  return !!(p["sol"] || p["forn"] || p["outroNome1"]);
}

/**
 * Garante que TODAS as colunas base + lista fixa + cauda existam.
 * Na planilha vazia, cria tudo na ordem correta (A, B, C, D, itens, cauda).
 * Nas seguintes, só recria o que a pessoa apagou por engano.
 */
function montarEstrutura(sh) {
  var headers = lerHeaders(sh);
  var alvo = COL_BASE.concat(ITENS.map(function (i) { return i.hdr; }), COL_CAUDA);
  alvo.forEach(function (hdr) {
    if (indiceDe(headers, hdr) < 0) {
      var pos = Math.max(sh.getLastColumn(), 1) + 1;
      sh.getRange(1, pos).setValue(hdr);
      headers.push(hdr);
    }
  });
}

/** Agrupa os itens fora da lista por nome + unidade (repetidos somam). */
function agruparOutros(p) {
  var mapa = {};
  var ordem = [];
  for (var k = 1; k <= 20; k++) {
    var nome = String(p["outroNome" + k] || "").trim();
    var un = String(p["outroUn" + k] || "KG").toUpperCase() === "UN" ? "UN" : "KG";
    var qtd = Number(p["outroQtd" + k]);
    if (!nome || !(qtd > 0)) continue;
    var chave = nome + " (" + un + ")";
    var low = chave.toLowerCase();
    if (mapa[low] === undefined) {
      mapa[low] = 0;
      ordem.push({ nome: nome, chave: chave, low: low });
    }
    mapa[low] += qtd;
  }
  return { mapa: mapa, ordem: ordem };
}

function lerHeaders(sh) {
  var n = Math.max(sh.getLastColumn(), 1);
  return sh.getRange(1, 1, 1, n).getValues()[0];
}

/** Índice (0-based) da coluna cujo cabeçalho bate (ignora espaços/maiúsculas). */
function indiceDe(headers, nomeOuChave) {
  var alvo = String(nomeOuChave).trim().toLowerCase();
  for (var i = 0; i < headers.length; i++) {
    if (String(headers[i]).trim().toLowerCase() === alvo) return i;
  }
  return -1;
}

/** Teste manual: selecione "teste" e clique ▶ (grava uma linha de exemplo). */
function teste() {
  var falso = { parameter: {
    "sol": "Teste",
    "data": "01/01/2026 10:00:00",
    "forn": "Fornecedor de Teste",
    "q_tomate": "2",
    "q_alface": "3",
    "outroNome1": "Batata-roxa Teste",
    "outroUn1": "KG",
    "outroQtd1": "1",
    "obs": "TESTE AUTOMATICO — pode apagar esta linha"
  } };
  var r = processar(falso);
  Logger.log(r.getContent());
}

function resposta(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * ⭐ Aviso por e-mail (o papel que o aviso-email.gs fazia no projeto antigo,
 * agora chamado direto — neste projeto não existe Google Form/gatilho).
 */
function avisarNovoPedido(p) {
  try {
    var solicitante = p["sol"] || "Não informado";
    var fornecedor = p["forn"] || "Não informado";
    MailApp.sendEmail(
      EMAIL_DESTINO,
      "Novo Pedido de Hortifruti - " + solicitante,
      "Chegou um novo pedido na aba '" + NOME_ABA_ALVO + "' da planilha Hortifruti.\n\n" +
      "Solicitante: " + solicitante + "\n" +
      "Fornecedor: " + fornecedor
    );
  } catch (erro) {
    // e-mail falhou ≠ pedido perdido: só registra no log
    Logger.log("Aviso por e-mail falhou: " + erro);
  }
}
