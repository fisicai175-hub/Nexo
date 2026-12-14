// Nexo — busca inteligente (regras explicáveis, sem IA generativa).
// Uma única busca entende: nome do produto, categoria, prioridades ("bateria", "jogos"...) e orçamento ("até R$ 2.000").
// Só usa dados cadastrados (produtos, fichas, histórico de preços). Dado ausente nunca é presumido: aparece como "sem dados".
// Depende de js/dados.js (brl, historicoDoProduto, ultimoRegistro).

const NexoBusca = (() => {
  const norm = (v) => String(v || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const tem = (q, termo) => new RegExp(`(^|[^a-z0-9])${escRe(norm(termo))}s?(?=$|[^a-z0-9])`).test(q);
  const fmt = (n) => Number(n).toLocaleString("pt-BR");
  const num = (s) => {
    const t = String(s).trim();
    return /^\d{1,3}(\.\d{3})+$/.test(t) ? Number(t.replace(/\./g, "")) : Number(t.replace(",", "."));
  };

  const STOP = new Set(("a o as os um uma uns umas de do da dos das em no na nos nas para pra por com sem e ou que quero preciso procuro busco " +
    "algo coisa tipo bom boa bons boas muito muita mais menos meu minha melhor melhores opcao opcoes mostre mostrar ver me ate abaixo reais real r mil uso usar " +
    "longa longo grande alto alta forte otimo otima excelente bastante super dura duradoura").split(" "));

  // Sinônimos para categorias comuns. Subcategorias novas funcionam sozinhas pelo próprio nome.
  const SIN = {
    "smartphones": ["celular", "smartphone", "telefone", "android", "iphone"],
    "fones de ouvido": ["fone", "fone de ouvido", "fones de ouvido", "headphone", "headset", "earbud"],
    "smartwatches": ["smartwatch", "relogio", "relogio inteligente", "watch"],
    "consoles": ["console", "videogame", "video game", "playstation", "ps5", "xbox"],
    "canecas": ["caneca", "copo", "xicara"],
    "notebooks": ["notebook", "laptop"],
    "caixas de som": ["caixa de som", "caixinha", "speaker"]
  };

  const PRIORIDADES = [
    { id: "desempenho", rotulo: "desempenho", termos: ["desempenho", "potente", "potencia", "rapido", "jogos", "jogar", "jogo", "gamer", "fps", "performance", "pesado"] },
    { id: "bateria", rotulo: "bateria", termos: ["bateria", "autonomia", "duracao", "durar", "longe da tomada"] },
    { id: "tela", rotulo: "tela", termos: ["tela", "display", "fluidez", "fluida", "hz", "amoled", "taxa de atualizacao"] },
    { id: "camera", rotulo: "câmera", termos: ["camera", "foto", "fotografia", "fotografar"] },
    { id: "armazenamento", rotulo: "armazenamento", termos: ["armazenamento", "espaco", "memoria", "guardar", "ssd"] },
    { id: "portabilidade", rotulo: "portabilidade", termos: ["leve", "compacto", "compacta", "portatil", "viagem", "transportar"] },
    { id: "resistencia", rotulo: "resistência", termos: ["resistente", "resistencia", "agua", "poeira", "chuva", "piscina", "natacao"] },
    { id: "conectividade", rotulo: "conectividade", termos: ["bluetooth", "conectividade", "conexao", "wifi", "wi-fi"] },
    { id: "preco", rotulo: "preço", termos: ["barato", "economico", "economica", "preco baixo", "menor preco", "custo-beneficio", "custo beneficio"] }
  ];

  // ---------- métricas extraídas da ficha técnica (só quando o dado existe) ----------
  const valores = (p, re) => (p.specs || []).filter((s) => re.test(norm(s.label))).map((s) => s.value);
  const comVersoes = (texto) => /versoes|\bou\s*\d|\d\s*(?:gb|tb)?\s*a\s*\d/.test(norm(texto));
  const precoAtual = (p) => {
    const r = typeof ultimoRegistro === "function" ? ultimoRegistro(historicoDoProduto(p.id)) : null;
    return r ? { min: r.min, max: r.max } : null;
  };

  const METRICAS = {
    bateria: { maior: true, extrair(p) {
      const t = valores(p, /bateria/).join(" ; "), n = norm(t);
      let m = n.match(/ate\s*(\d+)\s*horas/);
      if (m) return { v: Number(m[1]), un: "h", txt: `até ${m[1]} horas` };
      m = n.match(/ate\s*(\d+)\s*dias(\s*em uso tipico)?/);
      if (m) return { v: Number(m[1]) * 24, un: "h", txt: `até ${m[1]} dias${m[2] ? " em uso típico" : ""}` };
      m = t.match(/([\d.,]+)\s*mah/i);
      return m ? { v: num(m[1]), un: "mAh", txt: `${fmt(num(m[1]))} mAh` } : null;
    } },
    desempenho: { maior: true, extrair(p) {
      let m = norm(valores(p, /gpu|placa de video/).join(" ")).match(/([\d.,]+)\s*tflops/);
      if (m) return { v: num(m[1]), un: "TFLOPS", txt: `GPU de ${m[1].replace(".", ",")} TFLOPS` };
      const mem = valores(p, /^memoria/).join(" ");
      m = norm(mem).match(/(\d+)\s*gb/);
      return m ? { v: Number(m[1]), un: "GB de RAM", txt: `${m[1]} GB de memória RAM${comVersoes(mem) ? " (versão de entrada)" : ""}` } : null;
    } },
    tela: { maior: true, extrair(p) {
      const m = norm(valores(p, /^tela/).join(" ")).match(/(\d+)\s*hz/);
      return m ? { v: Number(m[1]), un: "Hz", txt: `até ${m[1]} Hz` } : null;
    } },
    camera: { maior: true, extrair(p) {
      const t = (p.specs || []).filter((s) => /^camera/.test(norm(s.label)) && !/frontal/.test(norm(s.label))).map((s) => s.value).join(" ");
      const m = t.match(/(\d+)\s*mp/i);
      return m ? { v: Number(m[1]), un: "MP", txt: `principal de ${m[1]} MP${/\bOIS\b/.test(t) ? " com OIS" : ""}` } : null;
    } },
    armazenamento: { maior: true, extrair(p) {
      const bruto = valores(p, /^(armazenamento|memoria e armazenamento)/).join(" ");
      const t = norm(bruto);
      let m = t.match(/(\d+)(?:\s*(?:a|-)\s*\d+)?\s*(gb|tb)\s*de\s*armazenamento/) || t.match(/(\d+)\s*(gb|tb)/);
      return m ? { v: Number(m[1]) * (m[2] === "tb" ? 1000 : 1), un: "GB", txt: `${m[1]} ${m[2].toUpperCase()}${comVersoes(bruto) ? " (versão de entrada)" : ""}` } : null;
    } },
    portabilidade: { maior: false, frase: "mais leve", extrair(p) {
      const t = norm(valores(p, /peso|dimens/).join(" "));
      let m = t.match(/(\d+(?:[.,]\d+)?)\s*kg/);
      if (m) return { v: num(m[1]) * 1000, un: "g", txt: `${m[1].replace(".", ",")} kg` };
      m = t.match(/(\d+(?:[.,]\d+)?)\s*g(?![a-z])/);
      return m ? { v: num(m[1]), un: "g", txt: `${m[1]} g` } : null;
    } },
    resistencia: { maior: true, extrair(p) {
      const t = norm(valores(p, /resist|caixa|protecao/).join(" "));
      const ips = [...t.matchAll(/ip(\d)(\d)/g)];
      if (ips.length) {
        const melhor = ips.reduce((a, b) => (Number(b[2]) > Number(a[2]) ? b : a));
        return { v: Number(melhor[2]) * 10 + Number(melhor[1]), un: "IP", txt: [...new Set(ips.map((x) => "IP" + x[1] + x[2]))].join("/") };
      }
      const m = t.match(/(\d+)\s*atm/);
      return m ? { v: Number(m[1]), un: "ATM", txt: `${m[1]} ATM` } : null;
    } },
    conectividade: { maior: true, extrair(p) {
      const m = norm(valores(p, /conex|conectividade/).join(" ")).match(/bluetooth\s*(\d+(?:[.,]\d+)?)/);
      return m ? { v: num(m[1]), un: "BT", txt: `Bluetooth ${m[1]}` } : null;
    } },
    preco: { maior: false, frase: "menor preço", extrair(p) {
      const pr = precoAtual(p);
      return pr ? { v: pr.min, un: "R$", txt: `a partir de ${brl(pr.min)}` } : null;
    } }
  };

  function lerOrcamento(q) {
    const m = q.match(/(?:ate|menos de|no maximo|maximo de|maximo|abaixo de)\s*(?:uns\s*)?(?:r\$?\s*)?(\d[\d.,]*)\s*(mil)?/);
    if (!m) return null;
    const valor = m[2] ? Number(m[1].replace(",", ".")) * 1000 : num(m[1]);
    return valor > 0 ? { valor, trecho: m[0] } : null;
  }

  function montarGrupos(produtos) {
    const subs = new Map(), cats = new Map();
    for (const p of produtos) {
      if (p.subcategory) { const k = norm(p.subcategory); if (!subs.has(k)) subs.set(k, { nome: p.subcategory, chave: k, ids: [] }); subs.get(k).ids.push(p.id); }
      const kc = norm(p.category); if (!cats.has(kc)) cats.set(kc, { nome: p.category, chave: kc, ids: [] }); cats.get(kc).ids.push(p.id);
    }
    const termos = (g, extra) => [...new Set([g.chave, ...(extra || []), ...g.chave.split(/\s+/).filter((w) => w.length >= 5).map((w) => w.replace(/s$/, ""))].map(norm))];
    const S = [...subs.values()].map((g) => ({ ...g, termos: termos(g, SIN[g.chave]) }));
    const C = [...cats.values()].map((g) => ({ ...g, termos: termos(g) }));
    return { subs: S, cats: C };
  }

  function buscar(query, produtos) {
    const bruto = String(query || "").trim();
    if (!bruto) return null;
    let q = norm(bruto).replace(/(^|[^a-z0-9])ps\s?5(?=$|[^a-z0-9])/g, "$1playstation 5");
    const orc = lerOrcamento(q);
    if (orc) q = q.replace(orc.trecho, " ");

    const { subs, cats } = montarGrupos(produtos);
    const subHits = subs.filter((g) => g.termos.some((t) => tem(q, t)));
    const catHits = cats.filter((g) => g.termos.some((t) => tem(q, t)));
    const prios = PRIORIDADES.filter((p) => p.termos.some((t) => tem(q, t)));
    const chavesSub = new Set(subs.map((g) => g.chave));
    const ausentes = Object.keys(SIN).filter((k) => !chavesSub.has(k) && [k, ...SIN[k]].some((t) => tem(q, t)));

    // palavras livres = o que sobra depois de tirar categorias, prioridades e orçamento
    let resto = q;
    for (const t of [...subHits, ...catHits].flatMap((g) => g.termos).concat(prios.flatMap((p) => p.termos), ...ausentes.map((k) => [k, ...SIN[k]])))
      resto = resto.replace(new RegExp(`(^|[^a-z0-9])${escRe(norm(t))}s?(?=$|[^a-z0-9])`, "g"), "$1 ");
    const livres = resto.split(/[^a-z0-9]+/).filter((t) => t && !STOP.has(t) && (t.length >= 3 || /^\d+g$/.test(t)));

    const palavrasQuery = [...new Set(q.split(/[^a-z0-9]+/).filter((t) => t && !STOP.has(t) && t.length >= 3))];
    const corpusDe = (p) => norm([p.name, p.category, p.subcategory, p.description, p.lead, ...(p.specs || []).map((s) => `${s.label} ${s.value}`)].join(" "));
    const palavrasNome = (p) => norm(p.name).split(/[^a-z0-9]+/);
    const intencao = subHits.length || catHits.length || prios.length || orc || ausentes.length;
    const base = { intent: { categorias: subHits.length ? subHits.map((g) => g.nome) : catHits.map((g) => g.nome), prioridades: prios.map((p) => p.rotulo), orcamento: orc ? orc.valor : null, naoEncontrados: [], complexo: Boolean(prios.length || orc) }, resultados: [] };

    // ----- busca simples (sem intenção): todas as palavras precisam aparecer
    if (!intencao) {
      let tokens = q.split(/[^a-z0-9]+/).filter(Boolean);
      const uteis = tokens.filter((t) => !STOP.has(t));
      if (uteis.length) tokens = uteis;
      const achados = produtos.map((p) => ({ p, c: corpusDe(p) })).filter((x) => tokens.every((t) => x.c.includes(t)));
      achados.sort((a, b) => tokens.filter((t) => palavrasNome(b.p).some((w) => w.startsWith(t))).length - tokens.filter((t) => palavrasNome(a.p).some((w) => w.startsWith(t))).length);
      base.resultados = achados.map((x) => ({ product: x.p, score: 0, reasons: [], gaps: [], price: precoAtual(x.p), destaque: false }));
      if (!base.resultados.length) base.vazio = { titulo: `Nada encontrado para “${bruto}”.`, texto: "Tente outras palavras, uma categoria (como celular ou fone) ou descreva o que precisa, por exemplo “celular com boa bateria até R$ 2.000”." };
      return base;
    }

    // ----- busca com intenção
    let candidatos = produtos;
    if (subHits.length) candidatos = produtos.filter((p) => subHits.some((g) => g.ids.includes(p.id)));
    else if (catHits.length) candidatos = produtos.filter((p) => catHits.some((g) => g.ids.includes(p.id)));
    else if (ausentes.length) candidatos = [];

    if (!candidatos.length) {
      const nomes = ausentes.map((k) => k.charAt(0).toUpperCase() + k.slice(1));
      base.vazio = ausentes.length
        ? { titulo: `Ainda não temos produtos em ${nomes.join(" ou ")}.`, texto: "O Nexo não mostra produto de outra categoria só para preencher a lista. Veja o que já está no catálogo." }
        : { titulo: "Não encontramos produtos para esse pedido.", texto: "Tente outras palavras ou escolha uma categoria." };
      return base;
    }

    let acima = 0;
    if (orc) {
      const dentro = [];
      for (const p of candidatos) {
        const pr = precoAtual(p);
        if (!pr) dentro.push(p); else if (pr.min <= orc.valor) dentro.push(p); else acima += 1;
      }
      candidatos = dentro;
      if (!candidatos.length) {
        const todos = produtos.filter((p) => subHits.length ? subHits.some((g) => g.ids.includes(p.id)) : true).map(precoAtual).filter(Boolean);
        const menor = todos.length ? Math.min(...todos.map((x) => x.min)) : null;
        base.vazio = { titulo: `Nenhum produto com preço registrado até ${brl(orc.valor)}.`, texto: menor ? `O menor preço registrado nessa busca é ${brl(menor)}. Os preços vêm das consultas feitas pelo Nexo e podem mudar.` : "Ainda não há preços registrados para comparar." };
        return base;
      }
    }

    // métricas por prioridade, agrupadas por (unidade, subcategoria) para comparar só o que é comparável
    const metricas = {};
    for (const pr of prios) {
      const def = METRICAS[pr.id];
      const porProduto = new Map(candidatos.map((p) => [p.id, def.extrair(p)]));
      const grupos = {};
      for (const p of candidatos) {
        const m = porProduto.get(p.id); if (!m) continue;
        const k = `${m.un}|${p.subcategory || p.category}`;
        const g = grupos[k] || (grupos[k] = { min: Infinity, max: -Infinity, n: 0 });
        g.min = Math.min(g.min, m.v); g.max = Math.max(g.max, m.v); g.n += 1;
      }
      metricas[pr.id] = { def, porProduto, grupos };
    }

    const resultados = candidatos.map((p) => {
      let score = 0; const reasons = [], gaps = [];
      if (subHits.length || catHits.length) score += 40;
      const palavras = palavrasNome(p), corpus = corpusDe(p);
      const noNome = palavrasQuery.filter((t) => palavras.some((w) => w.startsWith(t)));
      const noTexto = livres.filter((t) => !noNome.includes(t) && corpus.includes(t));
      if (noNome.length) { score += Math.min(noNome.length * 20, 40); reasons.push(`O nome corresponde a “${noNome.join(", ")}”`); }
      if (noTexto.length) { score += Math.min(noTexto.length * 8, 24); reasons.push(`A ficha menciona: ${noTexto.join(", ")}`); }
      for (const pr of prios) {
        const { def, porProduto, grupos } = metricas[pr.id];
        const m = porProduto.get(p.id);
        if (!m) { gaps.push(pr.rotulo); continue; }
        const g = grupos[`${m.un}|${p.subcategory || p.category}`];
        const comparavel = g.n >= 2 && g.max !== g.min;
        let s = 0.75;
        if (comparavel) { const t = (m.v - g.min) / (g.max - g.min); s = 0.3 + 0.7 * (def.maior ? t : 1 - t); }
        score += (45 / prios.length) * s;
        const melhor = comparavel && s === 1;
        const grupoNome = String(p.subcategory || p.category).toLowerCase();
        reasons.push(melhor
          ? `${pr.rotulo.charAt(0).toUpperCase() + pr.rotulo.slice(1)}: ${m.txt} — ${def.frase || "melhor"} entre os ${g.n} ${grupoNome} comparados`
          : `${pr.rotulo.charAt(0).toUpperCase() + pr.rotulo.slice(1)}: ${m.txt}`);
      }
      const preco = precoAtual(p);
      if (orc) {
        if (preco) { score += 5; reasons.push(`Preço registrado a partir de ${brl(preco.min)}, dentro do orçamento`); }
        else { score -= 10; gaps.push("preço registrado"); }
      }
      return { product: p, score, reasons, gaps, price: preco, destaque: false };
    });

    resultados.sort((a, b) => b.score - a.score || (orc ? (a.price ? a.price.min : Infinity) - (b.price ? b.price.min : Infinity) : 0));
    if (resultados.length >= 2 && base.intent.complexo && resultados[0].score - resultados[1].score >= 3) resultados[0].destaque = true;

    const todasPalavras = [...new Set(livres)];
    base.intent.naoEncontrados = todasPalavras.filter((t) => !candidatos.some((p) => corpusDe(p).includes(t)));
    base.intent.acimaDoOrcamento = acima;
    base.resultados = resultados;
    return base;
  }

  return { buscar };
})();
