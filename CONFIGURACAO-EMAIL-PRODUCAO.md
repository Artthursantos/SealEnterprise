# 📧 Configuração de E-mail para Produção — Pendências

> Este documento descreve **o que falta** para a confirmação de e-mail (e futuros
> e-mails: reset de senha, etc.) funcionar **para clientes reais**, e não só em
> modo de teste. Guarde este arquivo e siga o passo a passo quando o domínio
> estiver disponível.

---

## ✅ O que JÁ está pronto (não precisa mexer)

A confirmação de e-mail no cadastro está **implementada e funcionando** em modo de teste:

- Código: rota `/auth/callback`, `emailRedirectTo` no cadastro, criação de perfil
  no primeiro login, mensagem clara quando o e-mail ainda não foi confirmado.
- Supabase: opção **"Confirm email"** ligada.
- Envio de e-mail: **Resend** configurado como SMTP do Supabase, usando o
  remetente de **teste** `onboarding@resend.dev`.

### ⚠️ Limitações do modo de teste atual
1. O e-mail só é entregue para **o endereço da conta do Resend** (`santosfarthur.dev@gmail.com`).
   Nenhum outro cliente recebe o e-mail.
2. O e-mail costuma cair na **caixa de Spam/Lixo Eletrônico** (porque não há
   autenticação de domínio — SPF/DKIM).

**Conclusão:** do jeito que está, serve para testar, mas **NÃO serve para
clientes reais se cadastrarem.** Para isso, é preciso um domínio próprio.

---

## 🛑 PASSO 0 — Falar com o chefe (pré-requisito)

Antes de qualquer configuração técnica, é necessário **comprar um domínio**.

- [ ] Conversar com o chefe sobre comprar um domínio para a Seal Enterprise.
- [ ] Definir o domínio (ex.: `sealenterprise.com.br`).
- [ ] Comprar o domínio em um registrador (ex.: Registro.br, Cloudflare, GoDaddy).
- [ ] Garantir que temos **acesso ao painel de DNS** desse domínio
      (provavelmente o mesmo lugar onde foi comprado).

> Custo aproximado: ~R$40/ano para um `.com.br`. Sem o domínio, não dá para
> avançar nos passos abaixo.

---

## 🚀 Passo a passo (quando o domínio estiver disponível)

### 1. Verificar o domínio no Resend
1. Acessar [resend.com](https://resend.com) → menu **Domains** → **Add Domain**.
2. Em **Name**, usar um subdomínio de envio (boa prática), ex.: `mail.sealenterprise.com.br`.
3. Região: **São Paulo (sa-east-1)**.
4. Clicar em **Add domain**.
5. O Resend vai mostrar uma lista de **registros DNS** (SPF, DKIM, DMARC).

### 2. Adicionar os registros DNS
1. Ir no painel de DNS do domínio (Registro.br / Cloudflare / etc.).
2. Adicionar **cada registro** exatamente como o Resend mostrou
   (tipo, nome/host e valor).
3. Voltar no Resend e aguardar o status do domínio virar **"Verified"**
   (pode levar de alguns minutos a algumas horas para o DNS propagar).

### 3. Atualizar o SMTP no Supabase
Em **Supabase → Authentication → Emails → SMTP Settings**, trocar **apenas** o
remetente:

| Campo | Trocar de | Para |
|---|---|---|
| Sender email | `onboarding@resend.dev` | `noreply@mail.sealenterprise.com.br` *(um endereço do domínio verificado)* |

Os demais campos continuam iguais:
- Host: `smtp.resend.com`
- Port: `465`
- Username: `resend`
- Password: a API key do Resend (`re_...`)

### 4. Atualizar as URLs no Supabase (produção / Vercel)
O projeto é publicado na **Vercel**. Em
**Supabase → Authentication → URL Configuration**, adicionar a URL de produção:

- **Site URL:** `https://SEU-DOMINIO-OU-APP.vercel.app` *(ou o domínio final do app)*
- **Redirect URLs:** adicionar `https://SEU-DOMINIO-OU-APP.vercel.app/**`
  *(manter também o `http://localhost:3000/**` para continuar testando localmente)*

> A URL de redirect no código é gerada automaticamente a partir do endereço onde
> o app está rodando (`window.location.origin`), então **não precisa mexer no
> código** — só autorizar a URL de produção aqui na allowlist.

### 5. Garantir que o código está deployado na Vercel
As mudanças de confirmação de e-mail precisam estar publicadas na Vercel para o
fluxo funcionar em produção:
- [ ] Fazer commit e push das alterações.
- [ ] Confirmar que a Vercel fez o deploy da branch.

### 6. Testar em produção
1. Acessar o app publicado → **/registro**.
2. Cadastrar com um e-mail **qualquer** (agora não é mais só o da conta Resend).
3. Conferir que o e-mail chega na **caixa de entrada** (não mais no Spam).
4. Clicar no link → cair logado no dashboard.

---

## 📌 Variáveis de ambiente (lembrete)
As credenciais ficam em `frontend/.env.local` (local) e nas **Environment
Variables da Vercel** (produção). Conferir que em produção existem:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `NEXT_PUBLIC_WHATSAPP_NUMBER`
- (a API key do Resend NÃO fica no app — ela vive dentro do Supabase, no SMTP.)

---

## 🔜 Próximo passo de produto (opcional)
Falta implementar o fluxo de **"Esqueceu a senha?"**. Ele usa a mesma
infraestrutura de e-mail acima (Resend + domínio), então faz sentido fazer
depois que o domínio estiver configurado — ou antes, em modo de teste.
