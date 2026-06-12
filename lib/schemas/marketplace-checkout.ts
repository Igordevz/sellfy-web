import { z } from "zod"
import { isValidCPFOrCNPJ } from "@/lib/validators/document"

export const marketplaceCheckoutSchema = z.object({
  customerName: z.string().min(1, "Nome é obrigatório").max(120),
  customerEmail: z.string().email("E-mail inválido").max(254),
  customerPhone: z.string().min(8, "Telefone inválido").max(20),
  customerDocument: z
    .string()
    .min(11, "CPF/CNPJ inválido")
    .max(18)
    .refine(isValidCPFOrCNPJ, "CPF ou CNPJ inválido"),
  paymentMethod: z.enum(["PIX", "CREDIT_CARD", "SELLFY_BALANCE"]),
})

export type MarketplaceCheckoutValues = z.infer<typeof marketplaceCheckoutSchema>
