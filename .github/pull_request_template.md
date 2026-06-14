<!--
Título do PR: use o padrão de commit, ex: "feat: adiciona seletor de fornecedor"
Veja o fluxo completo em CONTRIBUTING.md
-->

## O que muda
<!-- Resumo do que este PR faz, em 1-3 frases. -->


## Por quê
<!-- Qual problema resolve / qual o objetivo. Link de issue ou contexto se houver. -->


## Como testar
<!-- Passo a passo pra quem revisa validar. Ex: -->
1.
2.
3.

## Screenshots / vídeo
<!-- Se mexeu na UI, mostre o antes/depois. -->


## Checklist
- [ ] Uma única tarefa nesta branch (não misturei assuntos)
- [ ] `next build` passa (rodei com o `npm run dev` parado)
- [ ] Não estou versionando `node_modules`, `.next` ou `.env.local`
- [ ] Mudanças de banco viraram migration em `supabase/migrations/` (com RLS, se tabela nova)
- [ ] Testei o fluxo afetado (staging/local) de ponta a ponta
- [ ] Mensagens de commit no padrão (`feat:`, `fix:`, `chore:`...)
