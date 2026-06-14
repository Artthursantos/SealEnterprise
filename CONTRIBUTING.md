# Guia de Contribuição — Seal Enterprise

Como trabalhamos no código daqui pra frente. O objetivo é simples: a **`main` sempre funciona**, toda mudança é **rastreável**, e qualquer pessoa do time **acha as coisas** sem precisar perguntar.

> Regra de ouro: **nunca commite direto na `main`.** Toda mudança nasce numa branch e entra por Pull Request (PR).

---

## 1. O ciclo de uma mudança (passo a passo)

```bash
# 1) Sempre comece da main atualizada
git checkout main
git pull origin main

# 2) Crie uma branch pra sua tarefa (1 tarefa = 1 branch)
git checkout -b feat/nome-curto-da-tarefa

# 3) Trabalhe e commite em pedaços pequenos e com sentido
git add <arquivos>
git commit -m "feat: descreve o que mudou"

# 4) Suba a branch
git push -u origin feat/nome-curto-da-tarefa

# 5) Abra o Pull Request no GitHub (botão "Compare & pull request")
#    -> peça revisão de alguém do time

# 6) Após aprovado, faça o merge pela interface do GitHub

# 7) Limpe a branch (já mergeada)
git checkout main && git pull origin main
git branch -d feat/nome-curto-da-tarefa          # local
git push origin --delete feat/nome-curto-da-tarefa  # remoto (ou pelo botão do GitHub)
```

---

## 2. Nome das branches

Formato: `tipo/descricao-curta-em-kebab-case`

| Prefixo | Quando usar | Exemplo |
|---|---|---|
| `feat/` | Funcionalidade nova | `feat/seletor-fornecedor` |
| `fix/` | Correção de bug | `fix/preco-nao-aparece` |
| `refactor/` | Reorganizar código sem mudar comportamento | `refactor/services-pricing` |
| `chore/` | Build, deps, config, limpeza | `chore/atualiza-deps` |
| `docs/` | Documentação | `docs/guia-contribuicao` |
| `hotfix/` | Correção urgente em produção | `hotfix/login-quebrado` |

**1 branch = 1 assunto.** Não misture cadastro + catálogo + preço na mesma branch (foi o que tivemos que desembaralhar). Branch pequena = PR fácil de revisar = menos bug.

---

## 3. Mensagens de commit (Conventional Commits)

Formato: `tipo: descrição no imperativo`

```
feat: adiciona seletor de fornecedor na edição de produto
fix: corrige preço que não aparecia para lojista aprovado
refactor: extrai cálculo de tributação para função pura
chore: remove node_modules do versionamento
docs: cria guia de contribuição
```

- **Tipo** = mesmos prefixos das branches (`feat`, `fix`, `refactor`, `chore`, `docs`).
- Descrição curta (≤ 72 caracteres), dizendo **o que** muda.
- Se precisar explicar **o porquê**, use o corpo do commit (linha em branco + parágrafo).

---

## 4. Pull Request (PR)

- **Título:** mesmo padrão do commit (`feat: ...`).
- **Descrição:** o template (`.github/pull_request_template.md`) já abre preenchido — só completar.
- **Tamanho:** PR pequeno revisa rápido. Se passar de ~400 linhas, considere quebrar.
- **Revisão:** peça pra alguém. Quem revisa olha: faz o que diz? quebra algo? está testado?
- **Merge:** só depois de aprovado e com o build passando.
- **Depois do merge:** apague a branch (mantém o repo limpo).

---

## 5. Regras específicas do projeto (lições que já pagamos pra aprender)

### 🚫 Nunca versionar
- `node_modules/` — a Vercel/CI instala sozinha. (Já está no `.gitignore`.)
- `.next/`, `out/`, build outputs.
- `.env.local` / qualquer chave/segredo. Só o `.env.example` (sem valores) vai pro Git.

### 🗄️ Banco de dados (Supabase)
- Toda alteração de schema vira um arquivo em **`supabase/migrations/`** (numerado: `0001_`, `0002_`...). Nunca só "no SQL Editor e pronto" — senão ninguém consegue recriar o banco.
- **Toda tabela nova precisa de RLS.** O acesso de admin usa `public.is_admin()`. (Foi a causa de vários "não aparece nada" — o navegador é bloqueado pelo RLS.)
- O `database.ts` (tipos) deve refletir o schema real.

### 🖥️ Rodar o app
- **Não rode `next build` com o `npm run dev` ativo** — os dois disputam a pasta `.next` e o dev quebra (CSS some, 404 nos chunks). Pare o dev antes de buildar.
- Antes de abrir PR, garanta que **`next build` passa** (é mais rígido que o `dev`).

### 🧪 Antes de promover pra produção
- Teste no **staging** (Vercel) o fluxo afetado de ponta a ponta.
- Variáveis de ambiente vivem **no painel da Vercel**, não no `.env.local`.

---

## 6. Fluxo de ambientes

```
feat/minha-branch  ──PR──►  main  ──deploy──►  Produção (Vercel)
        │
        └── (validação manual / staging antes de mergear)
```

- **`main`** = sempre estável e deployável. É a fonte da verdade.
- **Staging** = repositório/deploy de teste pra validar antes de promover.
- **Produção** = sai da `main` aprovada.

---

## 7. Cheat sheet (cola rápida)

```bash
git checkout main && git pull            # atualiza a main
git checkout -b feat/x                   # nova branch
git status                               # o que mudou
git add -p                               # revisa e adiciona por pedaço
git commit -m "feat: ..."                # commita
git push -u origin feat/x                # sobe e abre caminho pro PR
git checkout main && git pull            # após o merge
git branch -d feat/x                     # apaga branch local mergeada
```

Dúvida sobre o fluxo? Atualize este arquivo num PR `docs/...` — ele é vivo. 🚀
