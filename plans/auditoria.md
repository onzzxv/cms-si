# Auditoria de Código — Saquarema da Informação

Escopo analisado: app/, lib/, Prisma, BlockNote e configurações do Next.js/TS.

## 🔴 Alta Prioridade (Corrigir antes de ir para produção)

1) **Instância de Prisma criada por arquivo e fora de padrão de reuso (risco de exaustão de conexões).**
   - O `PrismaClient` e o `Pool` são instanciados em múltiplas rotas e páginas, o que pode gerar múltiplas conexões em ambiente serverless/edge e aumentar o uso de memória.
   - Arquivos: [app/api/articles/route.ts:1](app/api/articles/route.ts:1), [app/api/articles/[id]/route.ts:1](app/api/articles/[id]/route.ts:1), [app/(dashboard)/noticias/page.tsx:1](app/(dashboard)/noticias/page.tsx:1)
   - Recomendação: extrair um singleton (ex.: `lib/prisma.ts`) e reutilizar em todos os pontos. Além disso, evitar usar Prisma diretamente em páginas server se a leitura puder ser movida para um handler com cache/controlado.

2) **Tratamento de erro nas rotas retorna objeto de erro bruto (exposição e inconsistência).**
   - As APIs retornam `{ error }` diretamente, o que pode vazar detalhes internos e não padroniza códigos/estruturas de erro.
   - Arquivos: [app/api/articles/route.ts:47](app/api/articles/route.ts:47), [app/api/articles/[id]/route.ts:35](app/api/articles/[id]/route.ts:35)
   - Recomendação: normalizar respostas e mascarar detalhes internos (ex.: `message`, `code`, `details` apenas em ambiente não-prod), além de usar `status` corretos para validação versus erro interno.

3) **Ausência de validação/normalização do payload nas APIs.**
   - `POST`/`PUT` aceitam qualquer payload e escrevem direto no banco, sem schema validation (Zod/Valibot) e sem campos obrigatórios claros.
   - Arquivos: [app/api/articles/route.ts:13](app/api/articles/route.ts:13), [app/api/articles/[id]/route.ts:44](app/api/articles/[id]/route.ts:44)
   - Recomendação: validar schema com mensagens claras para o frontend, reduzindo erros 400 genéricos e garantindo integridade do banco.

4) **Dados sensíveis hard-coded no seed de autor.**
   - Criação automática de usuário admin com senha e email fixos durante `POST`.
   - Arquivo: [app/api/articles/route.ts:18](app/api/articles/route.ts:18)
   - Recomendação: remover do fluxo de produção; usar seed/migrations separados, e/ou autenticação real para autor.

## 🟡 Média Prioridade (Melhorias de performance e refatoração)

1) **Server Components vs Client Components: páginas de criação/edição são client e concentram lógica e dados.**
   - As páginas de criação/edição (client) carregam listas grandes e toda a lógica, limitando oportunidades de streaming e cache server.
   - Arquivos: [app/(dashboard)/noticias/criar/page.tsx:1](app/(dashboard)/noticias/criar/page.tsx:1), [app/(dashboard)/noticias/editar/[id]/page.tsx:1](app/(dashboard)/noticias/editar/[id]/page.tsx:1)
   - Recomendação: separar um Server Component que busque dados iniciais (quando aplicável) e manter o editor como client. Para edição, considerar page server que repassa `initialContent` por props, reduzindo requisição client extra.

2) **Uso de `useParams` no client e fetch para carregar a notícia pode gerar layout shift e experiência frágil.**
   - O estado `loading` exibe texto simples sem skeleton e sem fallback adequado.
   - Arquivo: [app/(dashboard)/noticias/editar/[id]/page.tsx:205](app/(dashboard)/noticias/editar/[id]/page.tsx:205)
   - Recomendação: usar `loading.tsx` do Next para o segmento e skeletons visuais; se possível, renderizar dados no server e hidratar o editor no client.

3) **Cache/Render: listagem de notícias faz `findMany` sem cache explícito.**
   - Sem `revalidate`/`cache` configurado. Pode ficar stale ou gerar carga desnecessária dependendo do default.
   - Arquivo: [app/(dashboard)/noticias/page.tsx:27](app/(dashboard)/noticias/page.tsx:27)
   - Recomendação: definir estratégia de cache (ex.: `export const revalidate` ou `cache` do Next) e, se necessário, `no-store` para dados sensíveis.

4) **BlockNote carregado via `dynamic` sem particionar dependências e CSS no client.**
   - Embora `ssr: false` esteja correto, o componente importa CSS global e o schema no client, potencialmente pesado.
   - Arquivo: [components/editor/BlockNoteEditor.tsx:1](components/editor/BlockNoteEditor.tsx:1)
   - Recomendação: avaliar carregamento condicional, reduzir schema/custom blocks quando não necessários, e split por feature se o editor crescer.

5) **Consultas Prisma podem ganhar índices em filtros futuros.**
   - No schema atual há índice em `authorId`, mas `category` e `location` não possuem índices. Dado o plano de filtros, isso pode degradar performance.
   - Arquivo: [prisma/schema.prisma:37](prisma/schema.prisma:37)
   - Recomendação: adicionar `@@index([category])`, `@@index([location])` e/ou composto (`@@index([category, location])`) conforme o padrão de filtros.

6) **Configuração do Next.js está vazia; oportunidades de otimização.**
   - `next.config.ts` sem ajustes de image/experimental/headers.
   - Arquivo: [next.config.ts:1](next.config.ts:1)
   - Recomendação: configurar `images`, `logging`, `experimental` (quando aplicável) e headers de cache/segurança conforme o contexto do CMS.

## 🟢 Baixa Prioridade (Sugestões de melhoria contínua)

1) **Duplicação de listas e helpers entre criar/editar.**
   - `ASSUNTOS`, `LOCALIZACOES_RJ`, `BRASIL_ESTADOS`, `GERAL`, `tagClasses`, `locationButtonClasses` duplicados.
   - Arquivos: [app/(dashboard)/noticias/criar/page.tsx:12](app/(dashboard)/noticias/criar/page.tsx:12), [app/(dashboard)/noticias/editar/[id]/page.tsx:12](app/(dashboard)/noticias/editar/[id]/page.tsx:12)
   - Recomendação: mover para `lib/` (dados) e `components/` (UI), reduzindo manutenção.

2) **Experiência de login ainda não integrada a auth real.**
   - Página é estática; pode confundir fluxo de permissões.
   - Arquivo: [app/(auth)/login/page.tsx:1](app/(auth)/login/page.tsx:1)
   - Recomendação: definir integração (NextAuth, custom JWT) e proteção de rotas no layout do dashboard.

3) **Metadata e layout base ainda com defaults do template.**
   - Título/descrição genéricos, idioma em `en` e homepage padrão do template.
   - Arquivos: [app/layout.tsx:15](app/layout.tsx:15), [app/page.tsx:1](app/page.tsx:1)
   - Recomendação: personalizar metadata e pagina inicial, além de definir `lang="pt-BR"`.

4) **Ausência de utilitários para mensagens de erro e loading states.**
   - Mensagens e loading são ad-hoc nas páginas.
   - Arquivos: [app/(dashboard)/noticias/criar/page.tsx:185](app/(dashboard)/noticias/criar/page.tsx:185), [app/(dashboard)/noticias/editar/[id]/page.tsx:264](app/(dashboard)/noticias/editar/[id]/page.tsx:264)
   - Recomendação: criar componentes de feedback reutilizáveis e padronizados.

---

### Observações sobre Next.js 15 e rotas dinâmicas
- O uso de `await params` em rotas de API está correto para Next 15 e evita warnings de `params` síncrono.
  - Arquivo: [app/api/articles/[id]/route.ts:13](app/api/articles/[id]/route.ts:13)
- Nas páginas client, `useParams` é adequado, mas idealmente o dado inicial deveria vir de Server Components quando possível para reduzir `fetch` no client e melhorar cache.
  - Arquivo: [app/(dashboard)/noticias/editar/[id]/page.tsx:191](app/(dashboard)/noticias/editar/[id]/page.tsx:191)

### Resumo Executivo
- Priorizar: singleton de Prisma, validação e padronização de erros, remoção de credenciais hard-coded.
- Em seguida: ajustes de cache/SSR, otimização de BlockNote, índices em `category`/`location`.
- Por fim: refatorações de duplicações e melhorias contínuas de UX/metadata.
