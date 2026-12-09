# Integração do frontend com a API local

O frontend usa a API FastAPI do checkout `D:\programas\back end do neptus\neptus\neptus-backend`, normalmente disponível em `http://localhost:8001/api`. Configure `NEXT_PUBLIC_API_URL` em `.env.local` e mantenha `NEXTAUTH_URL` igual à origem em que o frontend está aberto. Reinicie o servidor Next.js após mudar essas variáveis.

## Rotas usadas pelas páginas

| Página ou ação | Recurso da API | Comportamento |
| --- | --- | --- |
| Dashboard | `GET /v1/leituras?propriedade_id={uuid}` | Atualiza a última amostra da propriedade; a leitura em tempo real continua vindo do sensor Bluetooth. |
| Histórico | `GET /v1/tanques/{uuid}/leituras`, `PUT /v1/leituras/{uuid}`, `DELETE /v1/leituras/{uuid}` | Consulta por tanque e persiste edições e exclusões no servidor. |
| Configurações | `GET /v1/usuarios/me` | Carrega os dados da sessão autenticada. |
| Tanques | `GET/POST /v1/tanques`, `PUT /v1/tanques/{uuid}` | Lista, cria, atualiza e desativa tanques no escopo da propriedade selecionada. |
| Usuários | `GET/POST /v1/usuarios`, `GET/PUT/PATCH /v1/usuarios/{uuid}` | Lista e mantém usuários conforme o papel do usuário autenticado. |
| Perfis | `GET /v1/perfis` | Lista os papéis disponíveis. A API atual não oferece atualização nem exclusão de perfil; por isso a tela é somente leitura. |
| Propriedades | `GET/POST /v1/propriedades`, `GET/PUT/DELETE /v1/propriedades/{uuid}` | Lista, cria, detalha e atualiza propriedades; também permite gerenciar vínculos de usuários. |
| Sair da conta | NextAuth `signOut` | A API não possui rota de logout; a sessão é encerrada no frontend. |
| Sincronizar Histórico | `POST /v1/leituras/lote` e consultas de tanques/leituras | Envia leituras pendentes e baixa os dados da propriedade selecionada. |

## Identificadores e acesso

A API usa UUIDs nos identificadores de usuários, perfis, propriedades, tanques e leituras. As chamadas autenticadas usam o access token da sessão como `Bearer` token. A API aplica escopo por papel e por propriedade; um usuário cliente só recebe propriedades às quais está associado. `401` indica sessão ou token não aceito; `403` indica que o papel não permite a operação.

Perfis são limitados pela API aos papéis `ADMINISTRADOR`, `CONSULTOR` e `CLIENTE`. A API atual lista perfis e permite uma criação administrativa, mas não implementa edição ou exclusão.

## Validação local

O backend permite origens locais `http://localhost:3000` e `http://127.0.0.1:3000` na configuração de CORS. Verifique `GET /health` para confirmar que o backend de desenvolvimento está ativo. Esse teste confirma disponibilidade da API, mas não substitui a validação das rotas autenticadas com uma conta existente no banco local.
