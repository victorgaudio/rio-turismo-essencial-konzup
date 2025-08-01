# Configuração do Banco de Dados

## Conexão Supabase/PostgreSQL

**URL de Conexão:**
```
postgresql://postgres.vqyccpwcglzqdxxkjjih:Observatorio1234tuna@aws-0-us-east-1.pooler.supabase.com:5432/postgres
```

**Componentes:**
- Host: aws-0-us-east-1.pooler.supabase.com
- Port: 5432
- Database: postgres
- User: postgres.vqyccpwcglzqdxxkjjih
- Password: Observatorio1234tuna

## Dados Disponíveis

- **Volume:** 107.937 registros reais (2023-2024)
- **Chegadas:** 70.833.616 chegadas processadas
- **Aeroportos:** 7 aeroportos de origem mapeados
- **Performance:** Consultas em <100ms

## Tabelas Principais

- `arrivals_historical`: Dados históricos de chegadas
- `sheets_metadata`: Metadados das fontes
- Views analíticas: `vw_daily_summary`, `vw_yearly_comparison`, `vw_airport_performance`

