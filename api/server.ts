import "dotenv/config";
import express, { type Request, type Response } from "express";
import cors from "cors";
import db from "./db";
import { movieSchema } from "./schemas/movieSchema";
import { validate } from "./middlewares/validate";

interface MovieRow {
  id: number;
  title: string;
  director: string;
  year: number;
  genre: string;
  watched: number | boolean;
}

interface Movie {
  id: number;
  title: string;
  director: string;
  year: number;
  genre: string;
  watched: boolean;
}

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// O driver mysql2 devolve BOOLEAN/TINYINT(1) como 0/1 — normalizamos
// para true/false antes de qualquer resposta JSON.
function toMovie(row: MovieRow): Movie {
  return { ...row, watched: Boolean(row.watched) };
}

// TODO (aluno): implementar GET /movies
// Passo a passo:
//   1. Busque todos os filmes.
//   2. Responda 200 com o array normalizado: movies.map(toMovie).
app.get("/movies", async (req: Request, res: Response) => {
  const movies:MovieRow[]=await db("movies").select("*");
  res.status(200).json(movies.map(toMovie));
});

// TODO (aluno): implementar GET /movies/:id
// Passo a passo:
//   1. Busque o filme.
//   2. Se não existir, responda 404 com { message: 'Filme não encontrado' }.
//   3. Se existir, responda 200 com toMovie(movie).
app.get("/movies/:id", async (req: Request, res: Response) => {
  const{id} = req.params;
  const movie:MovieRow = await db("movies").where({id}).first();
  if(!movie){
    return res.status(404).json({message:'Filme não encontrado' });
  }
  res.status(200).json(toMovie(movie));
});

// TODO (aluno): implementar POST /movies
// Passo a passo:
//   1. Aplique o middleware validate(movieSchema) nesta rota (segundo
//      argumento de app.post, antes do handler).
//   2. Insira o registro.
//      O insert() no MySQL retorna apenas [insertId] — é preciso
//      reconsultar o registro para devolver o objeto completo.
//   3. Responda 201 com toMovie(movie).
app.post("/movies", validate(movieSchema), async (req: Request, res: Response) => {
  const[insertId] = await db("movies").insert(req.body);
  const movie : MovieRow = await db("movies").where({id:insertId}).first();
   res.status(201).json(toMovie(movie));
});

// TODO (aluno): implementar PUT /movies/:id
// Passo a passo:
//   1. Aplique o middleware validate(movieSchema) nesta rota.
//   2. Verifique se o filme existe;
//      se não existir, responda 404 com { message: 'Filme não encontrado' }.
//   3. Atualize o registro.
//   4. Reconsulte o registro atualizado e responda 200 com toMovie(movie).
app.put("/movies/:id", validate(movieSchema), async (req: Request, res: Response) => {
  const{id} = req.params;
  const existing : MovieRow | undefined = await db("movies").where({id}).first();
  if(!existing){
    return res.status(404).json({message: 'Filme não encontrado'});
  }
  await db('movies').where({id}).first();
  res.status(201).json(toMovie(existing));
});

// TODO (aluno): implementar DELETE /movies/:id
// Passo a passo:
//   1. Verifique se o filme existe; se não existir, responda 404 com
//      { message: 'Filme não encontrado' }.
//   2. Remova o registro.
//   3. Responda 204 sem corpo.
app.delete("/movies/:id", async (req: Request, res: Response) => {
const { id } =req.params

  const userExists = await db.select('*').from('users').where({ id })

  if (userExists.length === 0) {
    return res.status(400).json({ message: "Filme não encontrado!" })
  }

  const deleteUser = await db.delete().from('users').where({ id })

  console.log('Remover', deleteUser)

return res.status(204)
});

app.listen(PORT, () => {
  console.log(`API rodando em http://localhost:${PORT}`);
});
