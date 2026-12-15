# Como rodar o Neptus no seu computador

Siga estes passos no Windows para iniciar o frontend e conectá-lo ao backend local.

## 1. Pré-requisitos

- Instale o [Node.js](https://nodejs.org/) (versão 20 ou superior).
- Instale e abra o Docker Desktop para iniciar o backend local.

## 2. Inicie o backend

Abra um PowerShell e execute:

```powershell
cd "D:\programas\back end do neptus\neptus\neptus-backend"
docker compose -f docker-compose.dev.yml up -d --build
```

Espere os contêineres iniciarem. Para confirmar que a API está disponível, abra <http://localhost:8001/docs>.

## 3. Configure o frontend

Abra outro PowerShell na pasta do frontend:

```powershell
cd "D:\Estudos\Residência - IFTO\neptus\neptus-frontend"
```

Crie ou edite o arquivo `.env.local` nessa pasta e confira se contém:

```env
NEXT_PUBLIC_API_URL=http://localhost:8001/api
NEXT_PUBLIC_DEV_MODE=false
```

Se `.env.local` já existir, mantenha as outras configurações que já estão nele. Não compartilhe esse arquivo: ele pode conter chaves privadas.

## 4. Instale as dependências e rode

Na pasta `neptus-frontend`, execute:

```powershell
npm.cmd ci
npm.cmd run dev
```

Quando aparecer que o servidor está pronto, acesse <http://localhost:3000> no navegador e entre com uma conta cadastrada no backend.

Depois de alterar `.env.local`, pare o frontend com `Ctrl+C` e execute `npm.cmd run dev` novamente.

## Para parar

- No terminal do frontend, pressione `Ctrl+C`.
- Para parar o backend sem apagar o banco local, execute no terminal do backend:

```powershell
docker compose -f docker-compose.dev.yml down
```
