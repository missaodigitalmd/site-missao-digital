# CLAUDE.md: App do site Missão Digital

Este é o app do site institucional `missaodigitalmd.com`: **Vite + React (SPA) + React Router + Radix UI + Tailwind + framer-motion + Supabase + i18next**.

## Antes de mexer no código

Leia primeiro o mapa do site (um nível acima, fora deste repo):

- `../docs/00_MAPA_DO_SITE.md`: fonte única da verdade: rotas, páginas, seções, integrações e o porquê de cada coisa.
- `../docs/MEMORIA_DO_SITE.md`: histórico de mudanças.

Os docs `../docs/00_VISAO_GERAL.md`, `../docs/00_DESIGN_TECNOLOGIA.md` e `../docs/01`–`12` são spec original de design e estão **desatualizados** na parte técnica. Trate como intenção, não como fato.

## REGRA obrigatória

Toda alteração no site publicado deve ser registrada em `../docs/MEMORIA_DO_SITE.md` antes de encerrar: **o quê** mudou, **por quê**, **arquivos/rotas** tocados. Se a mudança criar/remover página, rota, seção, componente global ou integração, atualize também `../docs/00_MAPA_DO_SITE.md`.

## Deploy

Publicação por integração Git com a Hostinger (sem CI próprio). A Hostinger builda no lado dela ao receber o push; `dist/` é gitignored (nunca comitar build).

1. `npm run build` local só para verificar que compila.
2. `git commit` do fonte e `git push origin main` (branch de produção). Dispara build e deploy automáticos, sem clique manual. Propaga em ~1 a 2 min.
3. Registrar em `../docs/MEMORIA_DO_SITE.md`.

Verificar no ar por **conteúdo**, não por hash (o hash da Hostinger difere do build local para o mesmo commit): pegue `assets/index-<hash>.js` do `index.html` no ar e confira um trecho da mudança. Passo a passo completo em `../docs/00_MAPA_DO_SITE.md` (seção Deploy).

## Estilo

Nunca usar travessão (em dash) no meio do texto, nem em código, comentários ou conteúdo. Usar vírgula, parênteses, dois-pontos ou reescrever.

## Blog

O blog (`blog.missaodigitalmd.com`) é WordPress separado, não faz parte deste app. Ver `../docs/BLOG_WORDPRESS.md`.
