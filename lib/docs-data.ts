export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://api.sellfy.app"

export type DocAuthMode = "api-key" | "jwt" | "none"

export interface DocQueryParam {
  name: string
  description: string
  example?: string
}

export interface DocPathParam {
  name: string
  description: string
  example?: string
}

export interface DocEndpoint {
  id: string
  method: "GET" | "POST" | "PATCH" | "DELETE"
  path: string
  label: string
  group: "produtos" | "cobrancas" | "pagamentos" | "loja" | "modelos"
  description: string
  body?: string
  response: string
  auth?: DocAuthMode
  queryParams?: DocQueryParam[]
  pathParams?: DocPathParam[]
  note?: string
}

export const DOC_ENDPOINTS: DocEndpoint[] = [
  // Produtos
  {
    id: "get-products",
    method: "GET",
    path: "/products",
    label: "Listar produtos",
    group: "produtos",
    auth: "api-key",
    description: "Lista os produtos da sua conta com paginação e filtros opcionais.",
    queryParams: [
      { name: "page", description: "Página", example: "1" },
      { name: "perPage", description: "Itens por página (máx. 100)", example: "20" },
      { name: "search", description: "Busca por nome", example: "curso" },
    ],
    response: `{
  "data": [{ "id": "uuid", "name": "Curso", "slug": "curso", "price": 97 }],
  "meta": { "page": 1, "perPage": 20, "total": 1, "totalPages": 1 }
}`,
  },
  {
    id: "get-product",
    method: "GET",
    path: "/products/:id",
    label: "Buscar produto",
    group: "produtos",
    auth: "api-key",
    description: "Retorna um produto pelo ID.",
    pathParams: [{ name: "id", description: "ID do produto", example: "uuid-do-produto" }],
    response: `{ "id": "uuid", "name": "Curso", "slug": "curso", "price": 97, "description": "..." }`,
  },
  {
    id: "post-products",
    method: "POST",
    path: "/products",
    label: "Criar produto",
    group: "produtos",
    auth: "api-key",
    description: "Cria um novo produto digital na sua loja. O preço deve estar entre R$ 5,00 e R$ 100.000,00.",
    body: `{
  "name": "Curso de TypeScript",
  "price": 97,
  "description": "Do zero ao avançado",
  "tags": ["programação"]
}`,
    response: `{ "id": "uuid", "name": "Curso de TypeScript", "slug": "curso-de-typescript", "price": 97 }`,
  },
  {
    id: "patch-product",
    method: "PATCH",
    path: "/products/:id",
    label: "Atualizar produto",
    group: "produtos",
    auth: "api-key",
    description: "Atualiza campos de um produto existente.",
    pathParams: [{ name: "id", description: "ID do produto", example: "uuid-do-produto" }],
    body: `{ "name": "Novo nome", "price": 127 }`,
    response: `{ "id": "uuid", "name": "Novo nome", "price": 127 }`,
  },
  {
    id: "delete-product",
    method: "DELETE",
    path: "/products/:id",
    label: "Excluir produto",
    group: "produtos",
    auth: "api-key",
    description: "Remove um produto da sua conta.",
    pathParams: [{ name: "id", description: "ID do produto", example: "uuid-do-produto" }],
    response: `{ "message": "Produto removido" }`,
  },

  // Cobranças (autenticadas)
  {
    id: "get-charges",
    method: "GET",
    path: "/charges",
    label: "Listar cobranças",
    group: "cobrancas",
    auth: "api-key",
    description: "Lista cobranças da sua conta com paginação e filtro de status.",
    queryParams: [
      { name: "page", description: "Página", example: "1" },
      { name: "perPage", description: "Itens por página", example: "20" },
      { name: "status", description: "PAID, PENDING ou LATE", example: "PAID" },
    ],
    response: `{
  "data": [{ "id": "uuid", "status": "PAID", "price": 97, "paymentMethod": "PIX" }],
  "meta": { "page": 1, "perPage": 20, "total": 5 }
}`,
  },
  {
    id: "get-charge",
    method: "GET",
    path: "/charges/:id",
    label: "Buscar cobrança",
    group: "cobrancas",
    auth: "api-key",
    description: "Retorna os detalhes completos de uma cobrança.",
    pathParams: [{ name: "id", description: "ID da cobrança", example: "uuid-da-cobranca" }],
    response: `{ "id": "uuid", "status": "PAID", "price": 97, "clientName": "João", "paymentMethod": "PIX" }`,
  },
  {
    id: "get-charge-status",
    method: "GET",
    path: "/charges/:id/status",
    label: "Status da cobrança",
    group: "cobrancas",
    auth: "api-key",
    description: "Consulta apenas o status atual de uma cobrança.",
    pathParams: [{ name: "id", description: "ID da cobrança", example: "uuid-da-cobranca" }],
    response: `{
  "id": "uuid",
  "status": "PAID",
  "paymentMethod": "PIX",
  "price": 97,
  "paidAt": "2026-06-12T14:30:00.000Z"
}`,
  },
  {
    id: "get-charges-metrics",
    method: "GET",
    path: "/charges/metrics",
    label: "Métricas de cobranças",
    group: "cobrancas",
    auth: "api-key",
    description: "Retorna totais agregados de vendas e cobranças.",
    response: `{ "totalRevenue": 12500, "paidCount": 42, "pendingCount": 3 }`,
  },
  {
    id: "delete-charge",
    method: "DELETE",
    path: "/charges/:id",
    label: "Excluir cobrança",
    group: "cobrancas",
    auth: "api-key",
    description: "Remove uma cobrança da sua conta.",
    pathParams: [{ name: "id", description: "ID da cobrança", example: "uuid-da-cobranca" }],
    response: `{ "message": "Cobrança removida com sucesso" }`,
  },

  // Pagamentos (checkout público)
  {
    id: "post-charge-create",
    method: "POST",
    path: "/charges/create",
    label: "Criar pagamento",
    group: "pagamentos",
    auth: "none",
    description:
      "Cria uma cobrança a partir do checkout público. Não requer API Key — use no fluxo de compra do cliente.",
    body: `{
  "productId": "uuid-do-produto",
  "paymentMethod": "PIX",
  "customer": {
    "name": "Maria Silva",
    "email": "maria@email.com",
    "phone": "11999999999",
    "document": "12345678909"
  }
}`,
    response: `{
  "id": "uuid",
  "status": "PENDING",
  "pixQrCode": "...",
  "pixQrCodeBase64": "...",
  "billingUrl": null
}`,
    note: "paymentMethod: PIX, CREDIT_CARD, BOLETO ou SELLFY_BALANCE. Para cartão, envie installments (1–12).",
  },

  // Loja
  {
    id: "get-checkouts-me",
    method: "GET",
    path: "/checkouts/me",
    label: "Minha loja",
    group: "loja",
    auth: "api-key",
    description: "Retorna sua loja padrão e todos os produtos vinculados.",
    response: `{
  "id": "uuid",
  "name": "Minha loja",
  "logoUrl": null,
  "products": [{ "id": "uuid", "name": "Curso", "slug": "curso" }]
}`,
  },
  {
    id: "patch-checkouts",
    method: "PATCH",
    path: "/checkouts/:id",
    label: "Atualizar loja",
    group: "loja",
    auth: "api-key",
    description: "Atualiza nome, logo ou status da loja.",
    pathParams: [{ name: "id", description: "ID da loja", example: "uuid-da-loja" }],
    body: `{ "name": "Minha loja", "logoUrl": "https://cdn.exemplo.com/logo.png" }`,
    response: `{ "id": "uuid", "name": "Minha loja", "logoUrl": "https://..." }`,
  },

  // Modelos de checkout (JWT — dashboard)
  {
    id: "get-checkout-templates",
    method: "GET",
    path: "/checkout-templates",
    label: "Listar modelos",
    group: "modelos",
    auth: "jwt",
    description: "Lista seus modelos de checkout salvos. Requer sessão JWT (login no dashboard).",
    response: `[{ "id": "uuid", "name": "Meu modelo", "shareToken": "...", "layout": "classic" }]`,
  },
  {
    id: "post-checkout-templates",
    method: "POST",
    path: "/checkout-templates",
    label: "Salvar modelo",
    group: "modelos",
    auth: "jwt",
    description: "Salva o tema e blocos atuais como modelo reutilizável.",
    body: `{
  "name": "Checkout Premium",
  "layout": "modern",
  "fontFamily": "Inter",
  "primaryColor": "#0f172a",
  "backgroundColor": "#ffffff",
  "textColor": "#334155",
  "buttonColor": "#0f172a",
  "buttonText": "Comprar agora",
  "blocks": []
}`,
    response: `{ "id": "uuid", "name": "Checkout Premium", "shareToken": "..." }`,
  },
  {
    id: "delete-checkout-template",
    method: "DELETE",
    path: "/checkout-templates/:id",
    label: "Excluir modelo",
    group: "modelos",
    auth: "jwt",
    description: "Remove um modelo salvo.",
    pathParams: [{ name: "id", description: "ID do modelo", example: "uuid-do-modelo" }],
    response: `{ "message": "Modelo removido" }`,
  },
]

export const DOC_GROUPS: { id: DocEndpoint["group"]; label: string }[] = [
  { id: "produtos", label: "Produtos" },
  { id: "cobrancas", label: "Cobranças" },
  { id: "pagamentos", label: "Pagamentos" },
  { id: "loja", label: "Loja" },
  { id: "modelos", label: "Modelos" },
]

export const WEBHOOK_EVENTS = [
  { event: "charge.created", description: "Nova cobrança criada" },
  { event: "charge.paid", description: "Pagamento confirmado" },
  { event: "charge.pending", description: "Aguardando pagamento" },
  { event: "charge.late", description: "Cobrança vencida ou cancelada" },
  { event: "charge.deleted", description: "Cobrança removida" },
  { event: "product.created", description: "Produto criado" },
  { event: "product.updated", description: "Produto atualizado" },
  { event: "product.deleted", description: "Produto excluído" },
  { event: "payout.created", description: "Saque solicitado" },
  { event: "payout.completed", description: "Saque concluído" },
]

export const METHOD_BADGE_STYLES: Record<string, string> = {
  GET: "text-emerald-600 dark:text-emerald-400",
  POST: "text-blue-600 dark:text-blue-400",
  PATCH: "text-violet-600 dark:text-violet-400",
  DELETE: "text-red-600 dark:text-red-400",
}
