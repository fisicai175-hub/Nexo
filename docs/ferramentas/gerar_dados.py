#!/usr/bin/env python3
"""Nexo — gera js/produtos.js, js/ofertas.js e js/historico.js a partir da planilha.

Uso (na pasta do projeto):
    pip install openpyxl            # só na primeira vez
    python3 ferramentas/gerar_dados.py             # valida e gera os arquivos
    python3 ferramentas/gerar_dados.py --simular   # só valida, não grava nada
"""
import argparse
import json
import re
import sys
from datetime import date, datetime
from pathlib import Path

try:
    from openpyxl import load_workbook
except ImportError:
    sys.exit("Falta o openpyxl. Rode: pip install openpyxl")

RAIZ = Path(__file__).resolve().parent.parent
SLUG = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
RASTREIO = ("gclid=", "utm_", "matt_", "fbclid=", "cq_", "gad_")
erros, avisos = [], []

CABECALHOS = {
    "Produtos": ["id", "nome", "categoria", "subcategoria", "simbolo", "imagem", "texto_imagem", "selo", "descricao", "resumo"],
    "Especificacoes": ["id_produto", "rotulo", "valor"],
    "Pontos": ["id_produto", "tipo", "texto"],
    "Lojas": ["id", "nome"],
    "Ofertas": ["id", "id_produto", "id_loja", "url", "afiliado", "observacao"],
    "Historico": ["id_oferta", "data", "preco_min", "preco_max", "fonte"],
}


def erro(aba, linha, msg):
    erros.append(f"[{aba}, linha {linha}] {msg}")


def aviso(aba, linha, msg):
    avisos.append(f"[{aba}, linha {linha}] {msg}")


def texto(v):
    return "" if v is None else str(v).strip()


def ler_aba(wb, nome):
    if nome not in wb.sheetnames:
        erros.append(f"A aba '{nome}' não existe na planilha.")
        return []
    ws = wb[nome]
    cab = [texto(c.value).lower() for c in ws[1]]
    faltando = [h for h in CABECALHOS[nome] if h not in cab]
    if faltando:
        erros.append(f"A aba '{nome}' está sem as colunas: {', '.join(faltando)}.")
        return []
    linhas = []
    for n, row in enumerate(ws.iter_rows(min_row=2, values_only=True), start=2):
        reg = {h: row[cab.index(h)] if cab.index(h) < len(row) else None for h in CABECALHOS[nome]}
        if all(texto(v) == "" for v in reg.values()):
            continue
        linhas.append((n, reg))
    return linhas


def numero(v, aba, linha, campo):
    if isinstance(v, bool) or v is None or texto(v) == "":
        return None
    if isinstance(v, (int, float)):
        return float(v)
    s = texto(v).replace("R$", "").replace(" ", "")
    if "," in s:
        s = s.replace(".", "").replace(",", ".")
    elif re.fullmatch(r"\d{1,3}(\.\d{3})+", s):
        s = s.replace(".", "")
    try:
        return float(s)
    except ValueError:
        erro(aba, linha, f"'{campo}' não é um número válido: {texto(v)!r}.")
        return None


def limpo(n):
    return int(n) if float(n).is_integer() else round(n, 2)


def data_iso(v, aba, linha):
    if isinstance(v, datetime):
        return v.date().isoformat()
    if isinstance(v, date):
        return v.isoformat()
    s = texto(v)
    for fmt in ("%Y-%m-%d", "%d/%m/%Y"):
        try:
            return datetime.strptime(s, fmt).date().isoformat()
        except ValueError:
            pass
    erro(aba, linha, f"data inválida: {s!r}. Use dd/mm/aaaa.")
    return None


def gerar(planilha):
    wb = load_workbook(planilha, data_only=True)

    # ---- Produtos
    produtos, ids = [], {}
    for n, r in ler_aba(wb, "Produtos"):
        pid = texto(r["id"])
        if not SLUG.match(pid):
            erro("Produtos", n, f"id inválido {pid!r}: use letras minúsculas, números e hífen, sem acento ou espaço.")
            continue
        if pid in ids:
            erro("Produtos", n, f"id repetido: {pid}.")
            continue
        for campo in ("nome", "categoria"):
            if texto(r[campo]) == "":
                erro("Produtos", n, f"'{campo}' é obrigatório.")
        p = {"id": pid, "name": texto(r["nome"]), "category": texto(r["categoria"])}
        if texto(r["subcategoria"]): p["subcategory"] = texto(r["subcategoria"])
        p["symbol"] = texto(r["simbolo"]) or "◇"
        if texto(r["imagem"]):
            p["image"] = texto(r["imagem"])
            if not (RAIZ / p["image"]).exists():
                aviso("Produtos", n, f"a imagem '{p['image']}' não foi encontrada na pasta do projeto.")
            if texto(r["texto_imagem"]): p["imageAlt"] = texto(r["texto_imagem"])
        p["tag"] = texto(r["selo"])
        p["description"] = texto(r["descricao"])
        p["lead"] = texto(r["resumo"]) or p["description"]
        p["pros"], p["cons"], p["specs"] = [], [], []
        produtos.append(p)
        ids[pid] = p

    for n, r in ler_aba(wb, "Especificacoes"):
        pid = texto(r["id_produto"])
        if pid not in ids:
            erro("Especificacoes", n, f"produto '{pid}' não existe na aba Produtos.")
        elif texto(r["rotulo"]) == "" or texto(r["valor"]) == "":
            erro("Especificacoes", n, "rótulo e valor são obrigatórios.")
        else:
            ids[pid]["specs"].append({"label": texto(r["rotulo"]), "value": texto(r["valor"])})

    for n, r in ler_aba(wb, "Pontos"):
        pid, tipo = texto(r["id_produto"]), texto(r["tipo"]).lower()
        if pid not in ids:
            erro("Pontos", n, f"produto '{pid}' não existe na aba Produtos.")
        elif tipo not in ("vantagem", "limitação", "limitacao"):
            erro("Pontos", n, f"tipo inválido {texto(r['tipo'])!r}: use Vantagem ou Limitação.")
        elif texto(r["texto"]) == "":
            erro("Pontos", n, "o texto é obrigatório.")
        else:
            ids[pid]["pros" if tipo == "vantagem" else "cons"].append(texto(r["texto"]))

    # ---- Lojas
    lojas = {}
    for n, r in ler_aba(wb, "Lojas"):
        lid = texto(r["id"])
        if not SLUG.match(lid):
            erro("Lojas", n, f"id inválido {lid!r}.")
        elif lid in lojas:
            erro("Lojas", n, f"id repetido: {lid}.")
        elif texto(r["nome"]) == "":
            erro("Lojas", n, "o nome é obrigatório.")
        else:
            lojas[lid] = {"name": texto(r["nome"])}

    # ---- Ofertas
    ofertas, oids = [], {}
    for n, r in ler_aba(wb, "Ofertas"):
        oid, pid, lid = texto(r["id"]), texto(r["id_produto"]), texto(r["id_loja"])
        url, af = texto(r["url"]), texto(r["afiliado"]).upper().replace("NAO", "NÃO")
        if not SLUG.match(oid):
            erro("Ofertas", n, f"id inválido {oid!r}.")
            continue
        if oid in oids:
            erro("Ofertas", n, f"id repetido: {oid}.")
            continue
        if pid not in ids: erro("Ofertas", n, f"produto '{pid}' não existe na aba Produtos.")
        if lid not in lojas: erro("Ofertas", n, f"loja '{lid}' não existe na aba Lojas.")
        if af not in ("SIM", "NÃO", ""): erro("Ofertas", n, "'afiliado' deve ser SIM ou NÃO.")
        if url and not url.startswith("https://"): erro("Ofertas", n, "a url deve começar com https://")
        if af == "SIM" and not url: aviso("Ofertas", n, "marcada como afiliado, mas sem url.")
        if any(t in url for t in RASTREIO):
            aviso("Ofertas", n, "a url tem parâmetros de rastreamento (gclid, utm_, matt_...) que podem ser de campanhas de terceiros. Prefira o link limpo ou o seu link de afiliado.")
        o = {"id": oid, "productId": pid, "store": lid, "url": url, "affiliate": af == "SIM"}
        if texto(r["observacao"]): o["note"] = texto(r["observacao"])
        ofertas.append(o)
        oids[oid] = o

    # ---- Histórico
    historico, vistos, hoje = [], set(), date.today().isoformat()
    for n, r in ler_aba(wb, "Historico"):
        oid = texto(r["id_oferta"])
        if oid not in oids:
            erro("Historico", n, f"oferta '{oid}' não existe na aba Ofertas.")
            continue
        dt = data_iso(r["data"], "Historico", n)
        mn = numero(r["preco_min"], "Historico", n, "preco_min")
        mx = numero(r["preco_max"], "Historico", n, "preco_max")
        if mn is None:
            erro("Historico", n, "preco_min é obrigatório.")
            continue
        mx = mn if mx is None else mx
        if mn <= 0 or mx <= 0: erro("Historico", n, "os preços devem ser maiores que zero.")
        if mn > mx: erro("Historico", n, "preco_min não pode ser maior que preco_max.")
        if dt and dt > hoje: erro("Historico", n, f"a data {dt} está no futuro. O Nexo só registra preços já conferidos.")
        if dt and (oid, dt) in vistos: aviso("Historico", n, f"já existe registro da oferta {oid} em {dt}.")
        if dt:
            vistos.add((oid, dt))
            historico.append({"offerId": oid, "date": dt, "min": limpo(mn), "max": limpo(mx),
                              "source": texto(r["fonte"]) or "Informado pelo Nexo"})
    historico.sort(key=lambda x: (x["date"], x["offerId"]))

    # ---- Avisos de completude
    com_oferta = {o["productId"] for o in ofertas}
    for p in produtos:
        if p["id"] not in com_oferta: avisos.append(f"[Produtos] '{p['id']}' não tem oferta cadastrada.")
    com_hist = {h["offerId"] for h in historico}
    for o in ofertas:
        if o["id"] not in com_hist: avisos.append(f"[Ofertas] '{o['id']}' ainda não tem preço no histórico.")
    return produtos, lojas, ofertas, historico


def js(cabecalho, nome, dados):
    corpo = json.dumps(dados, ensure_ascii=False, indent=2)
    return f"{cabecalho}\n\nconst {nome} = {corpo};\n"



URL_BASE = "https://fisicai175-hub.github.io/Nexo/"


def html_escape(valor):
    return (str(valor or "").replace("&", "&amp;").replace("<", "&lt;")
            .replace(">", "&gt;").replace('"', "&quot;").replace("'", "&#39;"))


def gerar_pagina_produto(produto):
    pid = produto["id"]
    nome = html_escape(produto["name"])
    descricao = html_escape(produto.get("lead") or produto.get("description") or f"Conheça {produto['name']} no Nexo.")
    url = URL_BASE + f"produtos/{pid}.html"
    imagem = produto.get("image")
    imagem_abs = URL_BASE + imagem if imagem else None
    json_ld = {
        "@context": "https://schema.org",
        "@type": "Product",
        "name": produto["name"],
        "description": produto.get("lead") or produto.get("description") or f"Conheça {produto['name']} no Nexo.",
        "category": produto.get("subcategory") or produto.get("category"),
        "url": url,
    }
    if imagem_abs:
        json_ld["image"] = imagem_abs
    json_ld_text = json.dumps(json_ld, ensure_ascii=False).replace("</", "<\\/")
    imagem_meta = f'<meta property="og:image" content="{imagem_abs}">' if imagem_abs else ""
    imagem_html = (f'<img src="../{html_escape(imagem)}" alt="{html_escape(produto.get("imageAlt") or produto["name"])}" loading="lazy">'
                   if imagem else "")
    specs_html = "".join(
        f'<div class="spec-row"><span>{html_escape(item["label"])}</span><span>{html_escape(item["value"])}</span></div>'
        for item in produto.get("specs", [])
    )
    pros_html = "".join(f'<li>{html_escape(item)}</li>' for item in produto.get("pros", []))
    cons_html = "".join(f'<li>{html_escape(item)}</li>' for item in produto.get("cons", []))
    conteudo_inicial = f'''<nav class="breadcrumbs" aria-label="Caminho de navegação"><a href="../index.html">Início</a><span> / </span><a href="../index.html#descobrir">Descobrir</a><span> / </span><span>{nome}</span></nav>
  <div class="product-page">
    <section class="product-overview"><div class="product-gallery">{imagem_html}</div>
      <div class="product-summary"><span class="product-category">{html_escape(produto.get("category"))}</span><h1>{nome}</h1><p class="product-lead">{descricao}</p></div>
    </section>
    <section class="detail-section"><div class="detail-heading"><h2>Vantagens e limitações</h2></div>
      <div class="detail-grid detail-grid-two"><article class="detail-card"><h3>Vantagens</h3>{f'<ul class="check-list">{pros_html}</ul>' if pros_html else '<p>Informações em atualização.</p>'}</article>
      <article class="detail-card"><h3>Limitações</h3>{f'<ul class="check-list">{cons_html}</ul>' if cons_html else '<p>Informações em atualização.</p>'}</article></div>
    </section>
    <section class="detail-section"><div class="detail-heading"><h2>Especificações</h2></div><div class="spec-table">{specs_html if specs_html else '<p>Especificações em atualização.</p>'}</div></section>
  </div>'''
    return f'''<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" id="meta-description" content="{descricao}">
  <meta name="theme-color" content="#080d19">
  <meta property="og:type" content="product">
  <meta property="og:site_name" content="Nexo">
  <meta property="og:title" content="{nome} — Nexo">
  <meta property="og:description" content="{descricao}">
  <meta property="og:url" content="{url}">
  {imagem_meta}
  <link rel="canonical" href="{url}">
  <title>{nome} — Nexo</title>
  <script type="application/ld+json">{json_ld_text}</script>
  <link rel="stylesheet" href="../css/style.css">
  <script src="../js/produtos.js" defer></script>
  <script src="../js/ofertas.js" defer></script>
  <script src="../js/historico.js" defer></script>
  <script src="../js/dados.js" defer></script>
  <script src="../js/produto.js" defer></script>
</head>
<body>
  <div class="ambient ambient-one"></div><div class="ambient ambient-two"></div>
  <header class="site-header"><div class="container header-inner">
    <a class="brand" href="../index.html" aria-label="Nexo - página inicial"><span class="brand-mark">N</span><span>nexo<span class="brand-period">.</span></span></a>
    <nav class="main-nav" aria-label="Navegação principal">
      <a class="nav-link" href="../index.html#inicio">Início</a><a class="nav-link" href="../index.html#categorias">Categorias</a>
      <a class="nav-link active" href="../index.html#descobrir">Descobrir</a><a class="nav-link" href="../index.html#sobre">Sobre o Nexo</a>
    </nav>
    <a class="header-action" href="../index.html#descobrir">Voltar ao catálogo <span aria-hidden="true">↗</span></a>
  </div></header>
  <main class="container" id="product-root">{conteudo_inicial}</main>
  <footer class="site-footer"><div class="container footer-inner"><a class="brand" href="../index.html"><span class="brand-mark">N</span><span>nexo<span class="brand-period">.</span></span></a><p>Descubra melhor. Escolha com confiança.</p><span class="footer-copy">© 2026 Nexo. Protótipo experimental.</span></div></footer>
</body>
</html>'''


def main():
    ap = argparse.ArgumentParser(description="Gera os arquivos de dados do site Nexo a partir da planilha.")
    ap.add_argument("--planilha", default=str(RAIZ / "dados" / "nexo-planilha.xlsx"))
    ap.add_argument("--saida", default=str(RAIZ / "js"))
    ap.add_argument("--simular", action="store_true", help="só valida, sem gravar arquivos")
    a = ap.parse_args()

    if not Path(a.planilha).exists():
        sys.exit(f"Planilha não encontrada: {a.planilha}")
    produtos, lojas, ofertas, historico = gerar(a.planilha)

    for m in avisos: print("AVISO:", m)
    if erros:
        for m in erros: print("ERRO: ", m)
        sys.exit(f"\n{len(erros)} erro(s) encontrado(s). Nada foi gravado. Corrija a planilha e rode de novo.")

    print(f"OK: {len(produtos)} produtos, {len(ofertas)} ofertas, {len(historico)} registros de preço.")
    if a.simular:
        print("Modo simulação: nenhum arquivo foi gravado.")
        return
    aviso_topo = "// ARQUIVO GERADO por ferramentas/gerar_dados.py a partir de dados/nexo-planilha.xlsx.\n// Não edite à mão: as alterações serão perdidas. Edite a planilha e gere de novo."
    saida = Path(a.saida)
    saida.mkdir(parents=True, exist_ok=True)
    (saida / "produtos.js").write_text(js(aviso_topo + "\n// Produtos (dados permanentes). Preços e links ficam em ofertas.js e historico.js.", "PRODUTOS", produtos), encoding="utf-8")
    (saida / "ofertas.js").write_text(
        aviso_topo + "\n// Lojas e ofertas (produto + loja + link).\n\n"
        + f"const LOJAS = {json.dumps(lojas, ensure_ascii=False, indent=2)};\n\n"
        + f"const OFERTAS = {json.dumps(ofertas, ensure_ascii=False, indent=2)};\n", encoding="utf-8")
    (saida / "historico.js").write_text(js(aviso_topo + "\n// Histórico de preços: somente registros reais, com data e fonte.", "HISTORICO", historico), encoding="utf-8")

    # Gera uma página HTML indexável para cada produto cadastrado.
    pasta_paginas = RAIZ / "produtos"
    pasta_paginas.mkdir(parents=True, exist_ok=True)
    slugs_atuais = {p["id"] for p in produtos}
    for produto in produtos:
        (pasta_paginas / f"{produto['id']}.html").write_text(gerar_pagina_produto(produto), encoding="utf-8")

    # Sitemap do site de projeto publicado na subpasta /Nexo/.
    urls = [URL_BASE, *(URL_BASE + f"produtos/{p['id']}.html" for p in produtos)]
    sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n'
    sitemap += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    sitemap += "".join(f"  <url><loc>{html_escape(u)}</loc></url>\n" for u in urls)
    sitemap += "</urlset>\n"
    (RAIZ / "sitemap.xml").write_text(sitemap, encoding="utf-8")
    print(f"Páginas individuais geradas: {len(produtos)}")
    print(f"Sitemap gerado: {RAIZ / 'sitemap.xml'}")
    print(f"Arquivos gravados em {saida}")


if __name__ == "__main__":
    main()
