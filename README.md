# Pão Caseiro da Claudia

Vitrine online feita para o celular: o cliente escolhe os pães, monta a cesta e o pedido chega pronto no WhatsApp da Claudia.

> ⚠️ **Antes de divulgar:** o site está em **modo demonstração**. Produtos, preços, fotos (geradas por IA), cidade, formas de pagamento, períodos, aviso de festas e o recado da Claudia são exemplos. Veja a [lista para publicar](#antes-de-publicar).

## O que o site faz

- Vitrine por categorias, com menu que acompanha a rolagem.
- Cesta na barra inferior: o pãozinho "voa" até ela e a cesta vai enchendo.
- **Monte sua mesa:** sugere a quantidade pelo número de pessoas e pelo momento (café da manhã, café da tarde, visita ou festa).
- **Comanda:** quantidades, opção de fatiar, dia e período, retirada ou entrega, forma de pagamento, troco e observações. O pedido abre no WhatsApp já escrito.
- Lembra a cesta e os dados do cliente, e oferece **"repetir meu último pedido"**.
- SEO para busca local: título, descrição, prévia no WhatsApp, dados estruturados de padaria e cardápio, sitemap.

Não tem servidor, banco de dados nem pagamento online. A Claudia confirma cada pedido na conversa.

## Como mudar o cardápio

Tudo o que é da Claudia fica em um arquivo só: [`src/dados/cardapio.js`](src/dados/cardapio.js).

| Para mudar | Onde |
| --- | --- |
| WhatsApp que recebe os pedidos | `loja.whatsapp` (55 + DDD + número, só dígitos) e `loja.telefoneExibicao` |
| Cidade e estado | `loja.cidade`, `loja.uf` |
| Pagamentos, períodos, entrega e retirada | `loja.pagamentos`, `loja.periodos`, `loja.aceitaEntrega`, `loja.aceitaRetirada`, `loja.taxaEntrega` |
| Faixa de aviso no topo (datas especiais) | `loja.aviso` (`texto`, `de`, `ate`) |
| Recado da Claudia | `loja.bilhete` |
| Produtos e preços | `produtos` (centavos com ponto: `12.5`) |
| Sugestões do "Monte sua mesa" | `momentos` |

### Trocar as fotos

1. Salve a foto em `assets/fotos/` com o mesmo `id` do produto (ex.: `baguete.jpg`; também aceita `.png` e `.webp`). A foto grande do topo é `destaque.jpg`.
2. Se já existir uma foto com outra extensão para aquele `id`, apague a antiga.
3. Rode `npm run dev` ou `npm run build`. O site recorta, comprime e gera as versões para celular.

Fotos em pé ou quadradas, com o pão no centro e boa luz, ficam melhores. Produto sem foto aparece com o logo no lugar.

## Rodar no computador

Precisa do [Node.js](https://nodejs.org) 22.12 ou mais novo.

```bash
npm install
npm run dev       # edição, em http://localhost:5173
npm run build     # gera o site pronto na pasta dist/
npm run preview   # confere o que foi gerado, em http://localhost:4173
npm test          # confere pedido, cesta e cardápio
```

## Antes de publicar

- [ ] Conferir o número do WhatsApp fazendo um pedido de teste.
- [ ] Trocar produtos, preços e unidades pelos reais.
- [ ] Trocar as fotos pelas dos pães da Claudia.
- [ ] Confirmar cidade, pagamentos, períodos, entrega, retirada, aviso e recado.
- [ ] Mudar `demonstracao` para `false`. Enquanto for `true`, o Google não indexa o site e o pedido vai com "confirmar valores".
- [ ] Preencher `loja.siteUrl` com o endereço final (Netlify e Vercel são detectados sozinhos).

## Publicar

Rode `npm run build` e envie a pasta `dist/` para qualquer hospedagem de site estático (Netlify, Vercel, Cloudflare Pages, GitHub Pages). Ligando o repositório a um desses serviços, use:

- **Comando de build:** `npm run build`
- **Pasta publicada:** `dist`

Depois de publicado, cadastre o endereço no [Google Search Console](https://search.google.com/search-console) e crie o [Perfil da Empresa no Google](https://www.google.com/business/). É o perfil que faz a padaria aparecer no mapa.

## Como o projeto está organizado

```
src/dados/cardapio.js   o único arquivo para editar no dia a dia
src/render/             monta o HTML na hora do build (bom para o Google)
src/app/                cesta, comanda, WhatsApp e animações
src/estilos/            visual
scripts/preparar.mjs    fotos, logo, ícones, fontes e arquivos de SEO
assets/                 fotos e logo originais
public/                 favicon; o resto é gerado pelo script e não vai para o Git
testes/                 testes automáticos
```
