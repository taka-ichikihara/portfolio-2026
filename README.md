## Instalação
- Crie uma pasta no seu diretório local
- Extraia todos arquivos
- Abra seu IDE favorito, execute no terminal 
- npm install (vai ser instalado dentro da pasta node_modules todos os pacotes do package.json)
- npm run dev


## Visão Geral do Portfólio 
Este portfólio foi desenvolvido utilizando as seguintes tecnologias principais: 

Frontend:
- React, TypeScript, Tailwind CSS

Roteamento:
- React Router DOM

Banco de Dados/Autenticação:
- Supabase

Build Tool:
- Vite 

## Funcionalidades Principais
Página Inicial (Home):
- Efeito de texto "máquina de escrever" na seção principal.
- Vídeo de fundo na seção hero. 
- Exibição dos projetos recentes buscados do Supabase em um carrossel interativo (navegação por botões e arrastar).
- Seções dedicadas a listar Habilidades Técnicas e Habilidades Comportamentais. 


## Página de Cases:
- Busca e exibição de todos os casos cadastrados no Supabase. 
- Funcionalidade de filtro por categoria para organizar a visualização dos casos. 
- Navegação para a página de detalhes de cada projeto.

## Página de Blog
- Inserção de URL de Video no Youtube.
- Titulo e Descrição através do painel de sistema.
- Detecta http, https ou www ao inserir link na descrição.
- Inserção de links permanentes possibilidade de editar o link para melhorar o posicionamento de SEO.


## Páginas Adicionais:
- Páginas "Sobre", "Serviços" e "Contato" para apresentar informações relevantes. 


## Área Administrativa:
- Área restrita para administração de conteúdo, protegida por autenticação (PrivateRoute). 
- Funcionalidades para adicionar e editar Cases.
- Funcionalidades para adicionar e editar posts do Blog.


## Componentes Reutilizáveis:
- Componentes de navegação (Navbar) e rodapé (Footer) presentes em todo o site. 
- Componentes específicos para a área administrativa (Admin, Login, PrivateRoute). 


## Estrutura do Projeto 
- Utilização de componentes React para modularização. 
- Organização das páginas em `src/pages` e componentes em `src/components`. 
- Integração com Supabase para persistência de dados dos casos. 
- Configurações de deploy para Vercel (`vercel.json`, `_redirects`).


## Conteúdo (sem banco de dados)

Cases e posts ficam em arquivos JSON, não mais no Supabase:

- `public/data/cases.json` e `public/data/posts.json` — dados
- `public/images/` — imagens e vídeos enviados pelo painel

**Painel admin (só local):** rode `npm run dev` e abra `http://localhost:5173/admin`.
O plugin `vite-plugin-content-admin.ts` (ativo só no dev server) grava direto nesses arquivos.
No site publicado o `/admin` não existe — para publicar alterações, faça `npm run build` e o deploy de novo.

Curtidas ficam no `localStorage` do visitante; o número base vem de `likesCount` no JSON.
