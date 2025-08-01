# Arquitetura e Design do Dashboard de Turismo Rio de Janeiro

## 1. Arquitetura do Sistema

### Stack Tecnológico
- **Frontend:** React 18 + TypeScript
- **Styling:** Tailwind CSS + Shadcn/UI
- **Ícones:** Lucide React
- **Gráficos:** Recharts
- **Backend:** Node.js/Express (API)
- **Banco de Dados:** PostgreSQL (Supabase)
- **Deploy:** Vercel/Netlify (Frontend) + Railway/Render (Backend)

### Estrutura de Pastas
```
rio-turismo-dashboard/
├── src/
│   ├── components/
│   │   ├── ui/           # Componentes base (shadcn/ui)
│   │   ├── layout/       # Header, Footer, Navigation
│   │   ├── dashboard/    # Componentes específicos do dashboard
│   │   ├── charts/       # Componentes de gráficos
│   │   └── common/       # Componentes reutilizáveis
│   ├── pages/
│   │   ├── Dashboard.tsx
│   │   ├── Analytics.tsx
│   │   └── Reports.tsx
│   ├── services/
│   │   ├── api.ts        # Configuração da API
│   │   ├── supabase.ts   # Cliente Supabase
│   │   └── queries.ts    # Queries SQL
│   ├── types/
│   │   └── index.ts      # Tipos TypeScript
│   ├── utils/
│   │   ├── constants.ts  # Constantes (cores, etc.)
│   │   └── helpers.ts    # Funções auxiliares
│   └── assets/
│       ├── images/       # Logos e imagens
│       └── icons/        # Ícones customizados
```

### Componentes Principais

#### 1. Layout Components
- **Header:** Logo institucional + navegação + seletor de idioma
- **Sidebar:** Navegação lateral (opcional para desktop)
- **Footer:** Créditos, parceiros, links institucionais

#### 2. Dashboard Components
- **HeroSection:** Métricas principais + background do Cristo
- **MetricsGrid:** Grid de cards com métricas em tempo real
- **ChartsSection:** Seção com gráficos interativos
- **EventsAnalysis:** Análises de eventos especiais
- **OriginsMap:** Mapa/lista de origens dos turistas

#### 3. Chart Components
- **ArrivalsChart:** Gráfico de chegadas ao longo do tempo
- **OccupancyChart:** Taxa de ocupação hoteleira
- **OriginsChart:** Distribuição por países de origem
- **SeasonalityChart:** Análise de sazonalidade
- **ComparisonChart:** Comparações ano a ano

## 2. Design System

### Paleta de Cores (CSS Variables)
```css
:root {
  /* Cores Primárias */
  --primary-blue: #1e40af;
  --primary-turquoise: #06b6d4;
  --primary-sky: #3b82f6;
  
  /* Cores Secundárias */
  --secondary-yellow: #fbbf24;
  --secondary-orange: #f97316;
  --secondary-green: #10b981;
  
  /* Cores Neutras */
  --neutral-white: #ffffff;
  --neutral-gray-50: #f9fafb;
  --neutral-gray-100: #f3f4f6;
  --neutral-gray-900: #111827;
  
  /* Gradientes */
  --gradient-primary: linear-gradient(135deg, var(--primary-blue), var(--primary-turquoise));
  --gradient-hero: linear-gradient(135deg, #1e40af 0%, #06b6d4 100%);
}
```

### Tipografia
```css
/* Fontes */
--font-primary: 'Inter', sans-serif;
--font-display: 'Poppins', sans-serif;

/* Tamanhos */
--text-xs: 0.75rem;    /* 12px */
--text-sm: 0.875rem;   /* 14px */
--text-base: 1rem;     /* 16px */
--text-lg: 1.125rem;   /* 18px */
--text-xl: 1.25rem;    /* 20px */
--text-2xl: 1.5rem;    /* 24px */
--text-3xl: 1.875rem;  /* 30px */
--text-4xl: 2.25rem;   /* 36px */
--text-5xl: 3rem;      /* 48px */
```

### Componentes Base (Shadcn/UI)
- **Card:** Container principal para métricas
- **Button:** Botões de ação e navegação
- **Badge:** Indicadores de status e crescimento
- **Tabs:** Navegação entre seções
- **Select:** Seletores de filtros
- **Dialog:** Modais para detalhes
- **Tooltip:** Informações adicionais

## 3. Wireframes e Layout

### Desktop Layout (1920x1080)
```
┌─────────────────────────────────────────────────────────────┐
│ Header: Logo Prefeitura + Nav + Idioma                     │
├─────────────────────────────────────────────────────────────┤
│ Hero Section (Gradiente + Cristo de fundo)                 │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ "Observatório de Turismo do Rio de Janeiro"            │ │
│ │ Subtitle institucional                                  │ │
│ │ ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐                      │ │
│ │ │ 6.1M│ │ 7.2 │ │ 78% │ │ R$  │ Métricas Principais  │ │
│ │ └─────┘ └─────┘ └─────┘ └─────┘                      │ │
│ └─────────────────────────────────────────────────────────┘ │
├─────────────────────────────────────────────────────────────┤
│ Dashboard Principal                                         │
│ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │
│ │ Chegadas    │ │ Permanência │ │ Ocupação    │           │
│ │ Hoje        │ │ Média       │ │ Hoteleira   │           │
│ │ +2,847      │ │ 7.2 dias    │ │ 78.4%       │           │
│ └─────────────┘ └─────────────┘ └─────────────┘           │
│ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │
│ │ Lead Time   │ │ Receita     │ │ Países      │           │
│ │ 45 dias     │ │ R$ 12.3M    │ │ 180+        │           │
│ └─────────────┘ └─────────────┘ └─────────────┘           │
├─────────────────────────────────────────────────────────────┤
│ Seção de Gráficos                                          │
│ ┌─────────────────────┐ ┌─────────────────────┐           │
│ │ Gráfico Chegadas    │ │ Origens Principais  │           │
│ │ (Linha temporal)    │ │ (Barras/Bandeiras)  │           │
│ └─────────────────────┘ └─────────────────────┘           │
├─────────────────────────────────────────────────────────────┤
│ Footer: Parceiros + Créditos                               │
└─────────────────────────────────────────────────────────────┘
```

### Mobile Layout (375x812)
```
┌─────────────────────┐
│ Header Compacto     │
├─────────────────────┤
│ Hero Section        │
│ ┌─────────────────┐ │
│ │ Título Principal│ │
│ │ ┌─────┐ ┌─────┐ │ │
│ │ │ 6.1M│ │ 78% │ │ │
│ │ └─────┘ └─────┘ │ │
│ └─────────────────┘ │
├─────────────────────┤
│ ┌─────────────────┐ │
│ │ Card Métrica 1  │ │
│ └─────────────────┘ │
│ ┌─────────────────┐ │
│ │ Card Métrica 2  │ │
│ └─────────────────┘ │
│ ┌─────────────────┐ │
│ │ Gráfico         │ │
│ └─────────────────┘ │
├─────────────────────┤
│ Footer Compacto     │
└─────────────────────┘
```

## 4. Estrutura de Dados

### Interfaces TypeScript
```typescript
interface TourismMetrics {
  totalArrivals: number;
  averageStay: number;
  occupancyRate: number;
  leadTime: number;
  revenue: number;
  countries: number;
  growthRate: number;
  lastUpdated: Date;
}

interface ArrivalData {
  date: string;
  airportCode: string;
  city: string;
  country: string;
  arrivalsCount: number;
  year: number;
  month: number;
  day: number;
}

interface CountryOrigin {
  country: string;
  countryCode: string;
  visitors: number;
  growthRate: number;
  flag: string;
}

interface EventAnalysis {
  eventName: string;
  startDate: string;
  endDate: string;
  totalArrivals: number;
  averageDaily: number;
  peakDay: number;
  growthVsPreviousYear: number;
}
```

### API Endpoints
```typescript
// Métricas principais
GET /api/metrics/summary
GET /api/metrics/real-time

// Dados de chegadas
GET /api/arrivals/daily?start=YYYY-MM-DD&end=YYYY-MM-DD
GET /api/arrivals/by-airport
GET /api/arrivals/by-country

// Análises especiais
GET /api/events/carnival?year=2024
GET /api/events/reveillon?year=2024
GET /api/forecasts/next-month

// Comparações
GET /api/comparisons/year-over-year
GET /api/comparisons/seasonal
```

## 5. Funcionalidades Específicas

### 1. Dashboard Principal
- **Métricas em Tempo Real:** Atualização automática a cada 5 minutos
- **Indicadores de Crescimento:** Setas e percentuais coloridos
- **Filtros Temporais:** Hoje, semana, mês, ano
- **Comparações:** Ano anterior, mesmo período

### 2. Análises de Eventos
- **Carnaval:** Comparação entre anos, análise diária
- **Réveillon:** Período completo (25 dez - 5 jan)
- **Feriados:** Impacto de feriados prolongados
- **Eventos Especiais:** Rock in Rio, Copa do Mundo, etc.

### 3. Visualizações Interativas
- **Gráficos de Linha:** Tendências temporais
- **Gráficos de Barras:** Comparações entre aeroportos/países
- **Mapas de Calor:** Sazonalidade por mês
- **Gráficos de Pizza:** Distribuição por origem

### 4. Recursos Avançados
- **Exportação:** PDF, Excel, PNG dos gráficos
- **Compartilhamento:** URLs específicas para análises
- **Alertas:** Notificações para mudanças significativas
- **API Pública:** Endpoints para desenvolvedores

## 6. Responsividade e Acessibilidade

### Breakpoints
- **Mobile:** 320px - 767px
- **Tablet:** 768px - 1023px
- **Desktop:** 1024px+
- **Large Desktop:** 1440px+

### Acessibilidade (WCAG 2.1 AA)
- **Contraste:** Mínimo 4.5:1 para texto normal
- **Navegação:** Keyboard-friendly
- **Screen Readers:** Aria-labels e semantic HTML
- **Cores:** Não dependência exclusiva de cores para informação

### Performance
- **Lazy Loading:** Componentes e imagens
- **Code Splitting:** Divisão por rotas
- **Caching:** Service Workers para dados estáticos
- **Otimização:** Imagens WebP, minificação CSS/JS

## 7. Integração com ForwardKeys

### Queries Principais
```sql
-- Métricas do dashboard
SELECT 
  SUM(arrivals_count) as total_arrivals,
  COUNT(DISTINCT date) as days_active,
  AVG(arrivals_count) as avg_daily
FROM arrivals_historical 
WHERE date >= CURRENT_DATE - INTERVAL '30 days'
  AND airport_code != 'ALL';

-- Crescimento ano a ano
SELECT 
  EXTRACT(YEAR FROM date) as year,
  SUM(arrivals_count) as total,
  LAG(SUM(arrivals_count)) OVER (ORDER BY EXTRACT(YEAR FROM date)) as previous_year
FROM arrivals_historical 
WHERE airport_code != 'ALL'
GROUP BY EXTRACT(YEAR FROM date);
```

### Atualização de Dados
- **Frequência:** A cada 6 horas (dados históricos)
- **Cache:** Redis para consultas frequentes
- **Fallback:** Dados estáticos em caso de falha
- **Monitoramento:** Logs de performance e erros

