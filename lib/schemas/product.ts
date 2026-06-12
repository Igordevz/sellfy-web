import { z } from "zod"

export const PRODUCT_PRICE_MIN = 5
export const PRODUCT_PRICE_MAX = 100_000

export const productFormSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório").max(120),
  description: z.string().min(1, "Descrição é obrigatória").max(5000),
  price: z
    .number()
    .min(PRODUCT_PRICE_MIN, "Preço mínimo é R$ 5,00")
    .max(PRODUCT_PRICE_MAX, "Preço máximo é R$ 100.000,00"),
  tags: z.array(z.string().max(30)).max(10),
  supportEmail: z.string().email("E-mail inválido").max(254).optional().or(z.literal("")),
  producerDisplayName: z.string().max(120).optional(),
  salesPageLink: z.string().url("URL inválida").max(2048).optional().or(z.literal("")),
})

export type ProductFormValues = z.infer<typeof productFormSchema>
