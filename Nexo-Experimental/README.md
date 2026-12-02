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
- `produto.html`: um único modelo de página, aberto por `produto.html?id=<id-do-produto>`. Corrige o problema de todos os cards abrirem o Smartphone Nova.
- `js/produto.js`: monta a página a partir dos dados.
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
