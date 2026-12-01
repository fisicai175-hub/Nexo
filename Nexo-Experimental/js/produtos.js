// Nexo — base de dados dos produtos.
// Para adicionar um produto, copie um bloco abaixo e troque os campos.
// Para ativar o botão de compra, preencha affiliate.url com o seu link de afiliado.
// Não existe campo obrigatório além de id, name e category; o que estiver vazio aparece como "em breve".

const SPEC_DEMO = "Dado ilustrativo — não especificado";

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
    id: "fone-orbita",
    demo: true,
    name: "Fone Orbita Pro",
    category: "Áudio",
    subcategory: "Fones de ouvido",
    symbol: "♫",
    tag: "DESTAQUE",
    description: "Exemplo de produto para demonstrar a organização do catálogo.",
    lead: "Página de exemplo para mostrar como o Nexo apresenta um fone: o que observar, pontos fortes, limitações e ficha técnica.",
    pros: [],
    cons: [],
    specs: [
      { label: "Tipo", value: SPEC_DEMO },
      { label: "Cancelamento de ruído", value: SPEC_DEMO },
      { label: "Autonomia da bateria", value: SPEC_DEMO },
      { label: "Conexão", value: SPEC_DEMO }
    ],
    affiliate: { url: "", store: "", price: "", updatedAt: "" }
  },
  {
    id: "notebook-vertex",
    demo: true,
    name: "Notebook Vertex",
    category: "Computadores",
    subcategory: "Notebooks",
    symbol: "▱",
    tag: "EM EXPLORAÇÃO",
    description: "Modelo demonstrativo para a futura área de comparação.",
    lead: "Página de exemplo para mostrar como o Nexo apresenta um notebook e prepara a futura comparação entre modelos.",
    pros: [],
    cons: [],
    specs: [
      { label: "Tela", value: SPEC_DEMO },
      { label: "Processador", value: SPEC_DEMO },
      { label: "Memória", value: SPEC_DEMO },
      { label: "Armazenamento", value: SPEC_DEMO },
      { label: "Bateria", value: SPEC_DEMO }
    ],
    affiliate: { url: "", store: "", price: "", updatedAt: "" }
  },
  {
    id: "smartphone-nova",
    demo: true,
    name: "Smartphone Nova",
    category: "Eletrônicos",
    subcategory: "Smartphones",
    symbol: "▯",
    tag: "NOVO",
    description: "Exemplo de página de produto a ser detalhada em uma próxima etapa.",
    lead: "Uma página de produto pensada para reunir, em um só lugar, as informações que ajudam alguém a entender uma opção antes de decidir pela compra.",
    pros: [],
    cons: [],
    specs: [
      { label: "Tela", value: SPEC_DEMO },
      { label: "Processador", value: SPEC_DEMO },
      { label: "Memória", value: SPEC_DEMO },
      { label: "Armazenamento", value: SPEC_DEMO },
      { label: "Bateria", value: SPEC_DEMO }
    ],
    affiliate: { url: "", store: "", price: "", updatedAt: "" }
  }
];
