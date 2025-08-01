# 🚀 Instruções de Instalação - Dashboard Turismo Rio

## 📋 Pré-requisitos

Antes de instalar, certifique-se de ter:
- **Node.js** (versão 18 ou superior)
- **Python** (versão 3.8 ou superior)
- **pip** (gerenciador de pacotes Python)
- **pnpm** (opcional, pode usar npm)

## 📦 Instalação

### 1. Extrair o projeto
```bash
unzip rio-turismo-essencial.zip
cd rio-turismo-essencial/
```

### 2. Configurar o Backend (Flask)
```bash
cd rio-turismo-api

# Criar ambiente virtual
python -m venv venv

# Ativar ambiente virtual
# No Windows:
venv\Scripts\activate
# No Linux/Mac:
source venv/bin/activate

# Instalar dependências
pip install -r requirements.txt
```

### 3. Configurar o Frontend (React)
```bash
cd ../rio-turismo-dashboard

# Instalar dependências
pnpm install
# ou se preferir npm:
# npm install
```

### 4. Configurar Banco de Dados

O projeto já está configurado para conectar com o banco ForwardKeys/Supabase.
A string de conexão está em `rio-turismo-api/src/database_config.py`:

```python
self.connection_string = "postgresql://postgres.vqyccpwcglzqdxxkjjih:Observatorio1234tuna@aws-0-us-east-1.pooler.supabase.com:5432/postgres"
```

## 🚀 Executar o Projeto

### Opção 1: Aplicação Integrada (Recomendado)
```bash
cd rio-turismo-api
source venv/bin/activate  # Linux/Mac
# ou venv\Scripts\activate  # Windows
python src/main.py
```
Acesse: http://localhost:5000

### Opção 2: Desenvolvimento Separado

**Terminal 1 - Backend:**
```bash
cd rio-turismo-api
source venv/bin/activate
python src/main.py
```

**Terminal 2 - Frontend:**
```bash
cd rio-turismo-dashboard
pnpm run dev
```
Acesse: http://localhost:5173

## 🔧 Build para Produção

### 1. Build do Frontend
```bash
cd rio-turismo-dashboard
pnpm run build
```

### 2. Copiar para Flask
```bash
cp -r dist/* ../rio-turismo-api/src/static/
```

### 3. Deploy
O projeto está pronto para deploy em qualquer plataforma que suporte Flask:
- Heroku
- Vercel
- AWS
- Google Cloud
- DigitalOcean

## 📊 APIs Disponíveis

Quando o backend estiver rodando, você pode testar as APIs:

- `GET /api/health` - Status da API
- `GET /api/metrics/summary` - Métricas resumidas
- `GET /api/arrivals/daily?days=30` - Chegadas diárias
- `GET /api/origins/ranking?limit=10` - Ranking de origens
- `GET /api/analysis/seasonal` - Análise sazonal
- `GET /api/events/carnival?year=2024` - Dados do Carnaval
- `GET /api/events/reveillon?year=2024` - Dados do Réveillon

## 🛠️ Personalização

### Alterar Cores
Edite `rio-turismo-dashboard/src/App.css` nas variáveis CSS:
```css
--color-rio-blue: #1e40af;
--color-rio-turquoise: #06b6d4;
--color-rio-yellow: #fbbf24;
```

### Alterar Conexão do Banco
Edite `rio-turismo-api/src/database_config.py`:
```python
self.connection_string = "sua_nova_string_de_conexao"
```

### Adicionar Novas APIs
Crie novas rotas em `rio-turismo-api/src/routes/tourism.py`

## 🐛 Solução de Problemas

### Erro de Conexão com Banco
- Verifique se a string de conexão está correta
- Teste a conectividade com o Supabase
- Verifique se as credenciais não expiraram

### Erro de CORS
- Certifique-se que o Flask-CORS está instalado
- Verifique se `CORS(app, origins=['*'])` está configurado

### Erro de Dependências
```bash
# Reinstalar dependências Python
pip install --force-reinstall -r requirements.txt

# Reinstalar dependências Node
rm -rf node_modules package-lock.json
pnpm install
```

## 📞 Suporte

Para dúvidas ou problemas:
1. Verifique a documentação em `DASHBOARD_COMPLETO.md`
2. Consulte os logs do console do navegador
3. Verifique os logs do servidor Flask

**Status**: ✅ Projeto Testado e Funcional

