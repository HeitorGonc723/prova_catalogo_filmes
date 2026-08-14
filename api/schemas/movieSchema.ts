import { z } from "zod";

export const movieSchema = z.object({
  title: z
    .string({ error: "Título é obrigatório" })
    .min(1, "Título não pode ser vazio")
    .max(150, "Título deve ter no máximo 150 caracteres"),
  director: z
    .string({ error: "Diretor é obrigatório" })
    .min(1, "Diretor não pode ser vazio")
    .max(100, "Diretor deve ter no máximo 100 caracteres"),
  year: z
    .number({ error: "Ano deve ser um número" })
    .int("Ano deve ser um número inteiro")
    .min(1888, "Ano deve ser a partir de 1888")
    .max(new Date().getFullYear(), "Ano não pode ser no futuro"),
  genre: z
    .string({ error: "Gênero é obrigatório" })
    .min(1, "Gênero não pode ser vazio")
    .max(50, "Gênero deve ter no máximo 50 caracteres"),
  watched: z.boolean().default(false),
});

export type MovieInput = z.input<typeof movieSchema>;
export type MovieData = z.infer<typeof movieSchema>;
