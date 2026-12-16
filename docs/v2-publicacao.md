# Site v2 (lapidado): checklist de publicação

Branch: `v2/site` (a partir de `origin/main`). **Não está em main.** A VPS publica `main` sozinha: só fazer merge quando o Vitor mandar publicar (junto com back + painel v2).

## O que muda

Mesmo site, mesma estrutura, mesmas cores, cartões e degradês. Só acabamento e responsividade.

| Onde | Mudança | Arquivo |
|---|---|---|
| Todo o site | Fonte IBM Plex Sans no lugar da Inter (mesma do painel v2). A variável segue `--font-inter`. | `app/layout.tsx` |
| Header | Curva central mais estreita e mais baixa (celular 170×34, computador 210×40). Logo no mesmo tamanho de antes (75/90 px), centralizada. | `app/components/MenuDrawer.tsx` |
| Header no tablet (768 a 1023 px) | Links INÍCIO / EVENTOS / CERTIFICADOS menores para não bater na logo | `app/globals.css` (`.header-links-v2`) |
| Hero da home | Título sem negrito | `app/components/HeroPrincipal.tsx` |
| Rodapé | Rodapé novo: logo maior, fundo com brilho suave, no celular vira sanfona (começa fechado); no computador colunas abertas | `app/components/Footer.tsx` |
| Barra de baixo do celular | Escura, flutuante, ícones do painel v2, item ativo destacado (vale para subpáginas, ex. `/eventos/...`) | `app/components/MobileBottomNav.tsx`, `app/layout.tsx` (espaço no fim da página: `pb-24`) |
| Home, "Sua conta DADG" | No celular, a marca d'água do QR passava por baixo dos botões: agora some e o QR aparece embaixo dos botões | `app/components/QuickAccess.tsx` |
| Coordenadorias no celular | Logo menor (264 px de largura máx.) | `app/components/coordinator-template.tsx` |
| Página de cada liga | Logo abaixo do header, círculo branco com a logo inteira, título branco legível, Sigla e Área lado a lado, cartões com margem no celular | `app/coordenadorias/clam/liga/[id]/style.css` |
| Logo da liga | Novas: `public/leagues/laad.png`, `laplast.png`, `luma.png` (do Instagram de cada liga, 150 px). Se a logo não existir, tenta `.jpg` e, se não houver, o círculo some (ex.: LAMI) | `app/coordenadorias/clam/liga/[id]/page.tsx` |
| Nome da liga | Corrigido só na tela: "Liga Academica" vira "Liga Acadêmica" e nomes em minúsculas ganham maiúsculas (o cadastro no banco não muda) | idem |
| Textos | "Missão", "Inscrições", "faça sua inscrição"; mural: "Nenhum aviso no momento" / "1 aviso disponível" / "N avisos disponíveis" | `app/sobre/page.tsx`, `app/lib/site-content.ts`, `app/coordenadorias/clam/page.tsx`, `app/mural/page.tsx` |

Nada de banco, API ou schema mudou.

## Conferido

- `npm run build` passa.
- Local (`next start`) em 390, 768 e 1440 px: home, sobre, mural, certificados, eventos, CAEP, ligas LAAD / LAMI / LUMA. Nenhuma página rola para o lado.
- Liga testada com os dados reais do ar (a API local foi trocada pela resposta de www.dadg.com.br, só leitura). Local não tem banco, então CLAM e páginas com login não carregam dados aqui.

## Teste

Não há ambiente de teste: o teste é local (feito acima). O Vitor só vê o vídeo. Nada é copiado para o PC dele.

## Para publicar (só com ok do Vitor, junto com back + painel v2)

1. **Backup na VPS do DADG, antes de tudo:**
   - `systemctl start backup.service`
   - conferir que `/srv/backup/ultimo-status` diz ok com a hora de agora;
   - `cp -a /srv/apps/dadg-site-principal/current /srv/backup/antes-v2-$(date +%F)`.
2. Atualizar a branch com main: `git fetch && git merge origin/main` (resolver conflito se houver) e `npm run build`.
3. Merge de `v2/site` em `main`. A VPS publica sozinha.
4. Conferir no ar:
   - celular: barra de baixo escura não cobre o fim da página; QR embaixo dos botões em "Sua conta DADG"; rodapé abre e fecha;
   - computador e tablet: header com curva menor e logo centralizada, links sem encostar na logo;
   - `/coordenadorias/clam`: LAAD, LAPLAST e LUMA com logo; LAMI sem círculo e com título abaixo do header; "Liga Acadêmica de Medicina da Família e Comunidade" com maiúsculas;
   - páginas com login (perfil, meus certificados, inscrição): fonte e barra novas, nada quebrado.
5. Se algo quebrar: voltar `/srv/backup/antes-v2-<data>` para `current` e reverter o merge em main.

## Fora deste pacote

- Logo da LAMI: não existe; fica sem círculo até a liga mandar o arquivo.
- As 3 logos novas têm 150 px (o Instagram só entrega isso sem login). Se as ligas mandarem o original, trocar em `public/leagues/`.
- Nomes da liga corrigidos só na tela; o certo é corrigir no cadastro também.
- Blog segue desligado (não foi mexido).
- Cor dos botões (azul claro em umas páginas, preto em outras) ficou como está, porque o pedido foi não mudar cor.
