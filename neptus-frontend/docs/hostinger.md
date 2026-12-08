# Publicação do frontend na Hostinger

## Diagnóstico do projeto

Este diretório contém o frontend Next.js 15 (App Router), React 19 e TypeScript.
Os scripts existentes são `npm run build` (`next build`) e `npm start` (`next start`).
A rota `src/app/api/auth/[...nextauth]/route.ts` executa a autenticação NextAuth no
servidor; `src/middleware.ts` também depende do runtime Next.js. Por isso, a
aplicação atual requer hospedagem com Node.js. Não basta extrair o ZIP em
`public_html`, e adicionar `output: "export"` não preservaria a autenticação.

O backend de negócio é uma API separada. Este pacote não publica o backend nem
o banco de dados. `src/utils/api-util.ts` usa `NEXT_PUBLIC_API_URL`; sem ela, o
código aponta para a API de homologação no Railway. Confirme o destino desejado.

## Conteúdo do ZIP

O arquivo `neptus-hostinger-linux.zip` contém os arquivos atuais do disco, inclusive
alterações locais ainda não commitadas. O `package.json` fica na raiz do ZIP:

```text
src/                    # Páginas, autenticação, componentes e serviços
public/                 # Imagens, fontes, PDF e arquivos PWA
types/                  # Declarações TypeScript compartilhadas
docs/hostinger.md        # Este guia
scripts/package-hostinger.py # Empacotamento com permissões Linux
package.json
package-lock.json
next.config.ts
next-env.d.ts
tsconfig.json
postcss.config.mjs
eslint.config.mjs
components.json
```

Não entram dependências instaladas, `.next`, `.git`, arquivos de ambiente,
configurações locais de editor, Docker ou o README principal. A Hostinger instala
as dependências e gera seu próprio build Linux. O README local não é necessário
ao build e contém informações de acesso que não devem acompanhar o pacote.

Para recriar o ZIP, use Python 3 (somente biblioteca padrão), a partir deste
diretório. Python é necessário apenas para empacotar; a aplicação usa Node.js:

```powershell
python scripts/package-hostinger.py

# Para outro pacote, informe um nome novo; o script não sobrescreve arquivos.
$packageName = 'neptus-hostinger-' + (Get-Date -Format 'yyyyMMdd-HHmmss') + '.zip'
python scripts/package-hostinger.py $packageName
```

O script grava todos os diretórios com modo Unix `755` e os arquivos com `644`,
incluindo a identificação Unix nas entradas ZIP. O pacote anterior, gerado por
`Compress-Archive` no Windows, não tinha modos Unix definidos; a implantação
retornou `EACCES: permission denied, scandir` na pasta de login. O novo pacote
elimina essa ambiguidade de permissões. Não use o procedimento anterior para
recriar o ZIP destinado à Hostinger.

Para substituir uma implantação, abra **Redeploy → Source files → Upload new
files** e selecione o pacote Linux; **Use previous files** reutiliza o ZIP antigo.

## Publicação como aplicação Node.js

Na documentação consultada em 27/10/2026, a Hostinger oferece aplicações Node.js
nos planos Business e Cloud. VPS permite configuração manual. Confira se seu
plano disponibiliza a opção Web App antes do envio.

1. No painel, acesse **Sites / Websites → Criar site / Create Website → Web App**.
2. Selecione **Upload your website files** e envie o ZIP.
3. Confirme o framework **Next.js** e a raiz do projeto como `.`.
4. Use Node.js **22.x**, instalação `npm ci` e build `npm run build`, se o painel
   disponibilizar esses campos. Mantenha as dependências de desenvolvimento no
   estágio de build, pois incluem TypeScript e Tailwind/PostCSS.
5. Caso o painel solicite, a saída é `.next` e o comando de início é `npm start`.
   Mantenha as demais configurações sugeridas pelo preset Next.js.
6. Cadastre as variáveis abaixo antes de compilar e publique.

| Variável | Valor de produção | Visibilidade e momento de uso |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | URL HTTPS da API, incluindo o prefixo usado por ela (por exemplo, `https://api.seudominio.com/api`) | Pública; incorporada no build do navegador e usada pelo servidor |
| `NEXTAUTH_URL` | URL HTTPS do frontend, por exemplo `https://app.seudominio.com` | Configuração de execução do servidor |
| `NEXTAUTH_SECRET` | Segredo aleatório exclusivo de produção | Secreta; somente servidor |
| `NEXT_PUBLIC_DEV_MODE` | `false` | Pública; incorporada no build; desativa o modo de desenvolvimento da autenticação offline |

Gere o segredo localmente com
`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` e
cadastre o resultado apenas no painel. Não o adicione ao ZIP ou ao repositório.
O runtime deve usar `NODE_ENV=production`; respeite o gerenciamento automático
da plataforma para não impedir a instalação das dependências de build.
Não copie `NODE_ENV=development` do ambiente local para a Hostinger. Prefira
remover essa variável do painel: `next build` e `next start` adotam `production`
automaticamente quando ela não está definida. Se a plataforma exigir um valor
explícito, use `production` e assegure dependências de desenvolvimento na etapa
de instalação/build (por exemplo, `npm ci --include=dev`).

Após publicar, as variáveis podem ser gerenciadas no painel da aplicação em
**Environment Variables**. Execute um novo deploy ao alterá-las; variáveis
`NEXT_PUBLIC_*` exigem recompilação. A configuração atual de NextAuth utiliza
CredentialsProvider; não há provedor Google configurado nessa rota.

## Integração e verificações antes de liberar o acesso

- Mantenha a API disponível por HTTPS e autorize o domínio do frontend no CORS
  do backend. Isso é uma configuração do backend, fora deste pacote.
- Valide login, sessão em `/api/auth/session`, logout, páginas autenticadas e
  requisições da API. Verifique também recuperação de senha e seus links.
- Teste o PWA e o Bluetooth em navegador/dispositivo compatível. O serviço
  Bluetooth exige contexto seguro (HTTPS em produção).
- `src/app/layout.tsx` ainda define `metadataBase` como
  `https://neptus.vercel.app`; ajuste para o domínio definitivo ao migrar.
- `next.config.ts` ignora erros de TypeScript e ESLint durante o build. Um build
  concluído não significa que essas verificações passaram.
- `docker/BuildDockerfile` copia `.next` para Nginx; isso não disponibiliza o
  runtime necessário à autenticação. `Prod.dockerfile` espera `.next/standalone`,
  mas `next.config.ts` não ativa `output: "standalone"`. Esses fluxos Docker não
  foram alterados nem são utilizados pelo upload Node.js descrito aqui.

O ZIP é um pacote de fontes, não uma comprovação de deploy bem-sucedido. A
validação final depende do build e dos testes com o domínio e a API de produção.

## Erro de prerenderização de /404 com referência a Html

Se o build mostrar `<Html> should not be imported outside of pages/_document`,
verifique primeiro os imports e também o ambiente da compilação. Na análise
deste projeto não havia imports de `next/document`; `src/app/not-found.tsx` já
usava App Router e `src/app/layout.tsx` já renderizava `<html>` e `<body>`.
Foi confirmado `NODE_ENV=development` no painel da Hostinger. Esse valor deve
ser removido ou substituído por `production` antes de executar o build.

Após salvar as variáveis, execute **Redeploy** para recompilar. O ZIP gerado pelo
script não inclui `.next`; não é necessário apagar o build local para recriá-lo.
Evite substituir a página 404 por causa dessa mensagem sem confirmar um import
incorreto. Se o erro persistir em produção, consulte o log completo do novo build.

Validação local: em 27/10/2026, o build com Next.js 15.5.7 e Node.js 24.15.0,
em cópia isolada sem `.env.local` e com `NODE_ENV=production`, terminou com
sucesso e gerou 16 páginas, incluindo `/_not-found`. Tipagem e lint foram
ignorados conforme `next.config.ts`; não foram validados por esse build.

## Referências

- [Hostinger: publicação de aplicação Node.js por ZIP](https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/)
- [Hostinger: opções de hospedagem Node.js](https://www.hostinger.com/support/node-js-hosting-options-at-hostinger/)
