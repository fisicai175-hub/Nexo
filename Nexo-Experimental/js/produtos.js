// Nexo — base de dados dos produtos.
// Para adicionar um produto, copie um bloco abaixo e troque os campos.
// Para ativar o botão de compra, preencha affiliate.url com o seu link de afiliado.
// Não existe campo obrigatório além de id, name e category; o que estiver vazio aparece como "em breve".

const PRODUTOS = [
  {
    id: "poco-x8-pro",
    demo: false,
    name: "Xiaomi POCO X8 Pro",
    category: "Eletrônicos",
    subcategory: "Smartphones",
    symbol: "▯",
    tag: "NOVO",
    description: "Smartphone 5G com tela AMOLED de 6,59\" a 120 Hz, bateria de 6.500 mAh e carregamento de 100 W.",
    lead: "Smartphone 5G com processador MediaTek Dimensity 8500 Ultra, tela AMOLED de 6,59\" a 120 Hz, bateria de 6.500 mAh com carregamento de 100 W e câmera principal de 50 MP com OIS.",
    pros: [],
    cons: [],
    specs: [
      { label: "Processador", value: "MediaTek Dimensity 8500 Ultra" },
      { label: "Tela", value: "AMOLED de 6,59\", 120 Hz" },
      { label: "Memória", value: "8 GB" },
      { label: "Armazenamento", value: "256 GB" },
      { label: "Bateria", value: "6.500 mAh, carregamento de 100 W" },
      { label: "Câmera principal", value: "50 MP com OIS" },
      { label: "Conectividade", value: "5G, dual SIM" }
    ],
    affiliate: {
      url: "https://www.mercadolivre.com.br/celular-xiaomi-poco-x8-pro-5g-8gb-256gb-dual-sim-cor-preto/p/MLB69327206?pdp_filters=item_id%3AMLB5466963733",
      store: "Mercado Livre",
      price: "R$ 2.984",
      updatedAt: "30/11/2026"
    }
  },
  {
    id: "caneca-gta-6",
    demo: false,
    name: "Caneca GTA 6 (325 ml)",
    category: "Casa e cozinha",
    subcategory: "Canecas",
    symbol: "◍",
    image: "img/caneca-gta-6.jpg",
    imageAlt: "Caneca preta temática do GTA 6, vista de dois ângulos, com arte dos personagens e o campo SEU NOME",
    tag: "NOVO",
    description: "Caneca temática do GTA 6 com capacidade de 325 ml.",
    lead: "Caneca temática do GTA 6 com capacidade de 325 ml, para quem quer um item de coleção ou um presente para fã do jogo.",
    pros: [],
    cons: [],
    specs: [
      { label: "Capacidade", value: "325 ml (tamanho padrão de caneca)" },
      { label: "Formato", value: "Redondo, com alça lateral" },
      { label: "Medidas aproximadas", value: "9,5 a 10 cm de altura; 8 a 8,2 cm de diâmetro" },
      { label: "Material e acabamento", value: "Cerâmica ou porcelana, geralmente com acabamento brilhante e estampa por sublimação" },
      { label: "Cores", value: "Branca ou preta (há versões all black, com interior e alça pretos)" },
      { label: "Uso e cuidados", value: "Muitos modelos servem para micro-ondas e, em alguns casos, lava-louças. Para preservar a estampa, use o lado macio da esponja e evite abrasivos" },
      { label: "Embalagem", value: "Vários vendedores enviam em caixinha, comum em opções para presente" },
      { label: "Observação", value: "Detalhes variam conforme o vendedor; confirme no anúncio" }
    ],
    affiliate: {
      url: "https://s.shopee.com.br/4VeoG0Qcih?share_channel_code=1",
      store: "Shopee",
      price: "R$ 28,90 a R$ 55,90",
      updatedAt: "01/12/2026"
    }
  }
];
