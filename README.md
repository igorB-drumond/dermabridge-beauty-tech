# DermaBridge — Protótipo Conceitual Beauty Tech (B2B2C)

> **Aviso importante:** Este é um **protótipo conceitual e estudo de caso independente** desenvolvido em um sprint rápido de 1 dia com foco em Engenharia de Software, Arquitetura de Produto e visão de ecossistema B2B2C. Todos os dados, produtos, valores e termos dermatológicos são fictícios/ilustrativos, sem finalidade médica ou comercial e **sem vínculo oficial com o Grupo L'Oréal**.

---

## Visão Geral do Projeto

Profissionais de beleza e estética (cabeleireiros, barbeiros, esteticistas e profissionais parceiros) frequentemente gerenciam atendimento, indicação de produtos, reposição de estoque e relacionamento com clientes em ferramentas desconectadas.

O **DermaBridge** explora o conceito de uma plataforma unificada que conecta quatro pilares em um único fluxo:

1. **Triagem Assistida com Trava de Segurança:** Registro de perfil profissional, escala de fototipos (**Fitzpatrick I a VI**) e checklist de sinais de atenção. Caso algum sinal de alerta seja marcado, o motor bloqueia automaticamente qualquer recomendação cosmética e gera um alerta de encaminhamento dermatológico.
2. **Protocolos Ilustrativos & Monetização Afiliada (B2B2C):** Geração dinâmica de lista de compras personalizada, cálculo de comissão de afiliado (15%), link rastreável e QR Code para o cliente.
3. **Mini ERP de Cabine e Retenção:** Painel operacional para acompanhar comissões, clientes em ciclo de retorno, encaminhamentos registrados e nível de estoque de produtos de cabine/lavatório com disparo simulado de reposição.
4. **Indicador ESG:** Acompanhamento de plástico evitado (kg) através da adoção de refis profissionais.

---

## Demonstração

<!-- Substitua a linha abaixo por um GIF ou print da sua tela principal após subir a imagem no repositório -->
> *Adicione aqui um print ou GIF da interface em funcionamento.*

---

## Arquitetura e Stack Tecnológica

### Front-end (`/frontend`)
* **React 19** + **Vite 5**
* **Tailwind CSS 3** para estilização responsiva
* **Lucide React** para iconografia
* **Fallback local:** caso a API Python não esteja em execução localmente, o front-end aciona dados simulados para manter a demonstração navegável.

### Back-end (`/backend`)
* **Python 3** + **FastAPI**
* **Pydantic** para tipagem e validação de payloads
* **Uvicorn** como servidor ASGI
* Documentação interativa automática via Swagger UI (`/docs`)

---

## Endpoints da API

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `POST` | `/api/triage` | Avalia fototipo, necessidade selecionada e eventuais sinais de alerta (`red_flags`). Retorna `MEDICAL_REFERRAL_REQUIRED` (bloqueando produtos) ou `SAFE_OTC_PROTOCOL` com protocolo ilustrativo e comissão calculada. |
| `GET` | `/api/b2b-metrics` | Retorna os indicadores do painel operacional (status de certificação, comissão mensal, clientes ativos, encaminhamentos, plástico evitado e status de estoque de cabine). |

---

## Estrutura do Repositório

```text
dermabridge-brandstorm-2027/
├── backend/
│   ├── main.py              # API FastAPI, regras de trava clínica e métricas B2B
│   └── requirements.txt     # Dependências Python
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # Interface principal (Atendimento, Lista/Passaporte e Espaço PRO)
│   │   └── main.jsx         # Ponto de entrada React
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
