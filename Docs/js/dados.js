// Nexo — funções de apoio que combinam produtos, ofertas e histórico.

function brl(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function dataBR(iso) {
  const [ano, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${ano}`;
}

function precoTexto(registro) {
  if (!registro) return null;
  return registro.min === registro.max ? brl(registro.min) : `${brl(registro.min)} a ${brl(registro.max)}`;
}

function ofertasDoProduto(productId) {
  return OFERTAS.filter((oferta) => oferta.productId === productId);
}

function historicoDoProduto(productId, dias = null) {
  const ids = ofertasDoProduto(productId).map((oferta) => oferta.id);
  let registros = HISTORICO.filter((r) => ids.includes(r.offerId)).sort((a, b) => a.date.localeCompare(b.date));
  if (dias) {
    const limite = new Date();
    limite.setDate(limite.getDate() - dias);
    const limiteIso = limite.toISOString().slice(0, 10);
    registros = registros.filter((r) => r.date >= limiteIso);
  }
  return registros;
}

function ultimoRegistro(registros) {
  return registros.length ? registros[registros.length - 1] : null;
}

function resumoPrecos(registros) {
  if (!registros.length) return null;
  const primeiro = registros[0];
  const ultimo = ultimoRegistro(registros);
  const variacao = registros.length >= 2 ? ((ultimo.min - primeiro.min) / primeiro.min) * 100 : null;
  return {
    menor: Math.min(...registros.map((r) => r.min)),
    maior: Math.max(...registros.map((r) => r.max)),
    quantidade: registros.length,
    variacao,
    ultimo
  };
}

// Preço de vitrine (card): último registro do produto e valor mínimo para ordenação.
function vitrinePreco(productId) {
  const ultimo = ultimoRegistro(historicoDoProduto(productId));
  return { texto: precoTexto(ultimo), ordem: ultimo ? ultimo.min : Infinity };
}

// Gráfico em SVG puro; só deve ser chamado com 2 registros ou mais.
function graficoSVG(registros) {
  const W = 600, H = 220, esq = 60, dir = 16, topo = 16, base = 30;
  const t = registros.map((r) => new Date(r.date).getTime());
  const t0 = t[0], t1 = t[t.length - 1];
  const lo = Math.min(...registros.map((r) => r.min));
  const hi = Math.max(...registros.map((r) => r.max));
  const faixa = hi - lo || hi * 0.1 || 1;
  const x = (i) => esq + ((t[i] - t0) / (t1 - t0 || 1)) * (W - esq - dir);
  const y = (v) => topo + (1 - (v - (lo - faixa * 0.1)) / (faixa * 1.2)) * (H - topo - base);
  const linha = registros.map((r, i) => `${x(i).toFixed(1)},${y(r.min).toFixed(1)}`).join(" ");
  const topoBanda = registros.map((r, i) => `${x(i).toFixed(1)},${y(r.max).toFixed(1)}`);
  const baseBanda = registros.map((r, i) => `${x(i).toFixed(1)},${y(r.min).toFixed(1)}`).reverse();
  const pontos = registros.map((r, i) => `<circle class="chart-dot" cx="${x(i).toFixed(1)}" cy="${y(r.min).toFixed(1)}" r="4"></circle>`).join("");
  return `<svg class="price-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico da evolução do preço">
    <polygon class="chart-band" points="${[...topoBanda, ...baseBanda].join(" ")}"></polygon>
    <polyline class="chart-line" points="${linha}"></polyline>${pontos}
    <text class="chart-text" x="4" y="${y(hi).toFixed(1)}">${brl(hi)}</text>
    <text class="chart-text" x="4" y="${y(lo).toFixed(1)}">${brl(lo)}</text>
    <text class="chart-text" x="${esq}" y="${H - 8}">${dataBR(registros[0].date)}</text>
    <text class="chart-text" x="${W - dir}" y="${H - 8}" text-anchor="end">${dataBR(registros[registros.length - 1].date)}</text>
  </svg>`;
}
