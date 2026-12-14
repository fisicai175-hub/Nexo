# Nexo — Protótipo experimental

Primeira etapa do protótipo independente do Nexo.

## Como executar

1. Extraia a pasta `Nexo-Experimental`.
2. Abra essa pasta no Visual Studio Code.
3. Abra `index.html` no navegador. Também pode utilizar a extensão Live Server, se já estiver instalada.

Não é necessário instalar dependências nem executar comandos de terminal.

## Estrutura

```text
Nexo-Experimental/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
└── README.md
```

## O que funciona nesta etapa

- Navegação entre seções.
- Menu adaptado para telas pequenas.
- Pesquisa nos produtos demonstrativos.
- Filtros por categoria.
- Cards gerados a partir de dados JavaScript.

## O que ainda é demonstrativo

Os produtos, nomes, descrições e imagens simbólicas são exemplos. Não existem preços reais, avaliações verificadas, links de afiliados, backend, cadastro de usuários ou integração com lojas.

## Observações técnicas

- HTML, CSS e JavaScript sem framework.
- Os dados de exemplo estão separados da estrutura HTML.
- A fonte DM Sans/Manrope é carregada do Google Fonts; sem internet, o navegador utilizará fontes alternativas.
- Este projeto é independente do repositório principal do Nexo.


## Evolução 02 — Página individual de produto

Foi adicionada `produtos/smartphone-nova.html`, uma primeira página de detalhes integrada ao estilo do protótipo. Os cards do catálogo agora apontam para essa página demonstrativa.

- Mantém a identidade visual, tipografia, cores, espaçamentos e linguagem de ícones existentes.
- Inclui visão geral, vantagens/limitações como áreas editoriais, ficha técnica, avaliações e comparação.
- O produto é fictício. Não há especificações reais, avaliações, preços, estoque ou links comerciais.
- Para abrir: execute `index.html` e clique em **Ver produto** no card Smartphone Nova.


## Evolução 03 — Dados centralizados e página única de produto

- `js/produtos.js`: base única com todos os produtos (nome, categoria, vantagens, limitações, ficha técnica e dados de afiliado).
- `produto.html`: modelo dinâmico antigo, mantido para compatibilidade com links no formato `produto.html?id=<id-do-produto>`.
- `produtos/<id>.html`: páginas HTML individuais geradas automaticamente para cada produto, com título, descrição, canonical e dados estruturados.
- `js/produto.js`: monta a experiência interativa tanto nas páginas individuais quanto no modelo antigo.
- Botão de compra: preencha `affiliate.url` (e `store`, `price`, `updatedAt`) no produto. Enquanto estiver vazio, o botão aparece desativado como "Link de afiliado em breve".
- Os links de afiliado usam `rel="sponsored nofollow noopener"` e a página exibe o aviso de comissão.
- `produtos/smartphone-nova.html` virou um redirecionamento, para não quebrar links antigos.

### Como adicionar um produto
Copie um bloco em `js/produtos.js`, troque o `id` e os campos. O card no catálogo e a página aparecem automaticamente.


## Evolução 04 — Primeiro produto real

- Cadastrado o Xiaomi POCO X8 Pro (`poco-x8-pro`) em `js/produtos.js`, com `demo: false`.
- Produtos com `demo: false` não mostram os avisos de "produto fictício".
- O link atual é um link direto da loja, só para teste. Troque `affiliate.url` pelo seu link de afiliado quando tiver.
- Vantagens e limitações ainda aparecem como espaço reservado.


## Evolução 05 — Só produtos reais

- Removidos os produtos demonstrativos (Fone Orbita Pro, Notebook Vertex, Smartphone Nova) e a pasta `produtos/`.
- Catálogo atual: Xiaomi POCO X8 Pro (Mercado Livre, link de teste) e Caneca GTA 6 325 ml (Shopee, link de afiliado).
- Os filtros do catálogo agora são gerados automaticamente a partir das categorias dos produtos.
- Card de categoria "Casa inteligente" trocado por "Casa e cozinha".


## Evolução 06 — Dados da caneca

- Caneca GTA 6: faixa de preço (R$ 28,90 a R$ 55,90) e ficha técnica com formato, medidas, material, cores, cuidados e embalagem.
- Os dados da caneca são típicos de anúncios e variam por vendedor; a ficha traz uma observação pedindo para confirmar no anúncio.


## Evolução 07 — Imagens de produto

- Novo campo opcional `image` (e `imageAlt`) em `js/produtos.js`. Sem imagem, o card e a página continuam usando o símbolo.
- Imagens ficam na pasta `img/`. Foto da Caneca GTA 6 adicionada (900x900, ~100 KB).
- Antes de publicar, confirme que você pode usar a foto do anúncio (termos do programa de afiliados da loja ou autorização do vendedor).


## Evolução 08 — Nova estrutura de dados e histórico de preços

Os dados agora são separados em arquivos:
- `js/produtos.js`: dados permanentes do produto (nome, ficha técnica, imagem). Sem preço e sem link.
- `js/ofertas.js`: lojas e ofertas (produto + loja + link). `affiliate: true` só para links gerados no seu painel. `url` vazio deixa o botão desativado.
- `js/historico.js`: registros reais de preço (data, faixa mínima e máxima, fonte). Nunca preencha datas em que o preço não foi conferido.
- `js/dados.js`: funções que combinam tudo (preço, menor e maior registro, variação, gráfico).

Novidades:
- Página de produto com "Onde comprar" e "Histórico de preços" (menor, maior, variação, registros, períodos de 30/90 dias e gráfico a partir de 2 registros).
- Catálogo com pesquisa em tempo real, ordenação (destaque, menor preço, maior preço, nome) e preço vindo do histórico.
- O link de afiliado da caneca foi removido do código. A oferta da Shopee ficou sem URL até haver um link aprovado.

### Como atualizar um preço
Adicione uma linha em `js/historico.js` com o `offerId`, a data de hoje, `min`, `max` e a fonte.


## Evolução 09 — Cadastro por planilha

Agora os produtos são cadastrados em uma planilha, não no código.

- `dados/nexo-planilha.xlsx`: planilha com as abas LEIA-ME, Produtos, Especificacoes, Pontos, Lojas, Ofertas e Historico. Já vem preenchida com os produtos atuais.
- `ferramentas/gerar_dados.py`: lê a planilha, valida tudo e gera `js/produtos.js`, `js/ofertas.js` e `js/historico.js`.

### Fluxo de trabalho
1. Edite a planilha (novo produto, nova oferta, novo preço no Historico) e salve.
2. Na pasta do projeto, rode `python3 ferramentas/gerar_dados.py` (na primeira vez, `pip install openpyxl`).
3. O gerador atualiza os arquivos JS, cria uma página `produtos/<id>.html` para cada produto e atualiza `sitemap.xml`.
4. Abra `index.html` e as páginas de produto para conferir; depois publique a pasta `docs` no GitHub Pages.

Use `--simular` para só validar sem gravar nada.

### O que o gerador confere
- ids únicos e sem espaço ou acento; referências entre abas (oferta de produto inexistente, por exemplo) e listas de valores válidos.
- datas e preços válidos, preço mínimo não maior que o máximo, e nenhuma data no futuro.
- avisa sobre links com parâmetros de rastreamento (gclid, utm_, matt_), oferta de afiliado sem link, produto sem oferta e oferta sem preço registrado.
- se houver qualquer erro, nada é gravado e os arquivos do site continuam como estavam.

### Importante
- Os três arquivos em `js/` passam a ser gerados: não edite à mão, as alterações seriam perdidas.
- Guarde cópias da planilha. Ela é agora a sua base de dados.
- O selo do card é opcional; se ficar vazio, o card não mostra etiqueta.


## Evolução 10 — Preparação para indexação no Google

- Cada produto cadastrado na planilha passa a ter uma URL estática própria: `produtos/<id>.html`.
- As páginas geradas incluem título e descrição próprios, URL canonical, metadados Open Graph e Schema.org `Product` com informações existentes na planilha.
- `sitemap.xml` é atualizado automaticamente com a página inicial e todas as páginas individuais.
- O catálogo e os links de comparação apontam para as novas URLs. O modelo antigo `produto.html?id=...` continua disponível para compatibilidade.
- O site é um GitHub Pages de projeto (`/Nexo/`). Um `robots.txt` colocado dentro desta pasta seria servido em `/Nexo/robots.txt`, não na raiz do domínio `github.io`; por isso não foi criado um arquivo que daria uma falsa impressão de controlar o rastreamento do domínio.

Depois de publicar, envie `https://fisicai175-hub.github.io/Nexo/sitemap.xml` no Google Search Console. O envio do sitemap ajuda a descoberta das URLs, mas não garante indexação ou posicionamento.

## Evolução — Busca inteligente unificada

- Há **um só campo de busca**. Ele entende nome de produto, categoria, prioridades e orçamento, e mostra os resultados no próprio catálogo, com os motivos de cada um. A seção "Comparar" separada foi removida.
- `js/busca.js` (substitui `js/comparador.js`): interpreta a busca por regras explicáveis, sem IA generativa e sem consultar lojas.
- Exemplos que ela entende: "celular para jogos com boa bateria", "console leve", "relógio resistente à água", "celular com boa câmera até R$ 2.000", "fone barato".
- Prioridades reconhecidas: desempenho, bateria, tela, câmera, armazenamento, portabilidade, resistência, conectividade e preço. Cada uma lê números da ficha técnica (mAh, horas, Hz, MP, GB, TFLOPS, kg, IP/ATM, versão do Bluetooth).
- **Comparação justa:** produtos só são comparados com os da mesma subcategoria e com a mesma unidade (mAh com mAh, horas com horas). Dado ausente nunca é presumido: aparece como "sem dados cadastrados sobre".
- Orçamento ("até R$ 2.000", "até 2 mil"): usa o menor preço registrado no histórico; produtos sem preço registrado ficam por último e avisam.
- Categorias novas funcionam sozinhas pelo nome da subcategoria. Para sinônimos (ex.: "celular" para Smartphones), edite a lista `SIN` no início do `busca.js`.
- A ordem indica correspondência com o pedido, não nota de qualidade.
