# 🥬 Site "Pedido para Hortifruti" → WhatsApp + Planilha

Mesmo mecanismo do site de bebidas (https://midnightdevs10.github.io/controle-compras-restaurante):
ao enviar, a mensagem pronta é **copiada para a área de transferência** (colar no WhatsApp) e o pedido é **gravado na planilha do controle administrativo**.

## 🔗 Planilha

https://docs.google.com/spreadsheets/d/1rjNQFh1U2X27Z2LWzR6xm719PfNALfU2GFJfDLcYJII/edit

## ⚡ Passo único para a planilha receber os dados (5 min)

A planilha está vazia — **o script cria todas as colunas sozinho** na primeira gravação.

1. Abra a **planilha** → menu **Extensões → Apps Script**
2. Apague o que estiver lá e cole TODO o conteúdo do arquivo **`gravarPedido.gs`** → **Salvar** (Ctrl+S)
3. **Deploy → Novo deploy** → ⚙️ escolha **"Aplicativo da Web"**:
   - *Descrição*: qualquer (ex. "gravador de pedidos hortifruti")
   - *Executar como*: **Eu**
   - *Quem pode acessar*: **Qualquer pessoa**
4. Clique **Deploy** → **Revisar permissões/Conceder acesso** → sua conta → *Avançado* → *Ir para (nome)* → *Permitir* → copie a **URL termina em `/exec`**
5. **Me mande essa URL aqui no chat** — eu atualizo o site do GitHub Pages e pronto.
   (Ou, se preferir sozinho: abra o `index.html`, ache `const WEBAPP_URL = "";` no início do `<script>` e cole a URL entre as aspas.)

✅ **Teste extra**: no Apps Script, selecione a função `teste` e clique ▶ — a planilha ganha os cabeçalhos e uma linha de exemplo (depois pode apagar a linha).

## 🎨 Diferenças para o site de bebidas

| O quê | Antes (bebidas) | Agora (hortifruti) |
|---|---|---|
| Título | Pedido de Bebidas | **Pedido para Hortifruti** |
| Solicitante | Ana, André, Débora, Outro… | **Euza, Rafael, Outro…** |
| Fornecedor | lista escolhida | **campo livre para digitar** |
| Itens | fardos/lata, limite de 15 | **59 itens, cada um KG ou UN, sem limite** (KG aceita decimal, ex. 2,5) |
| Fora da lista | nome + quantidade | **nome + KG/UN + quantidade** (a unidade escolhida vira parte da coluna: "Batata-roxa (KG)") |
| E-mail de aviso | gatilho do Google Form | **enviado direto pelo .gs** (o `EMAIL_DESTINO` está no topo do script) |

## ⚙️ Ajustes rápidos

- **Unidade de um item**: no `index.html`, no array `FIXOS`, troque `un: "KG"` ↔ `un: "UN"` do item
  — e no `gravarPedido.gs` troque a unidade no cabeçalho do item correspondente (ex.: `"Alface (UN)"` → `"Alface (KG)"`).
- **E-mail de aviso**: no `gravarPedido.gs`, `EMAIL_DESTINO`.
- **Itens novos** (adicionados via "Fora da lista") viram colunas permanentes na planilha e aparecem na lista com a tag NOVO.

## 📁 Arquivos desta pasta

| Arquivo | O que é |
|---|---|
| `index.html` | O site (publicado no GitHub Pages) |
| `gravarPedido.gs` | Cole no Apps Script da planilha |
| `INSTRUCOES.md` | Este guia |
