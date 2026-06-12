import { z } from "zod"

export const profileFormSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório").max(120),
  email: z.string().email("E-mail inválido").max(254),
  avatarUrl: z.string().url().max(2048).optional(),
})

export type ProfileFormValues = z.infer<typeof profileFormSchema>
