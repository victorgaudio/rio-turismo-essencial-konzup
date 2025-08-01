# Consultas SQL Específicas - Base ForwardKeys Supabase

## Biblioteca de Consultas para Análises de Turismo

Esta seção contém consultas SQL específicas e otimizadas para extrair os dados estratégicos identificados na reunião. Cada consulta está documentada com explicações detalhadas, casos de uso e variações para diferentes necessidades analíticas.

### 1. Chegadas e Partidas de Passageiros

#### 1.1 Análise de Eventos Especiais - Carnaval

**Consulta Principal - Carnaval 2024 vs 2023:**
```sql
-- Análise comparativa do Carnaval entre anos
WITH carnaval_periods AS (
    SELECT 
        CASE 
            WHEN date BETWEEN '2023-02-18' AND '2023-02-25' THEN 2023
            WHEN date BETWEEN '2024-02-10' AND '2024-02-17' THEN 2024
        END as carnaval_year,
        airport_code,
        city,
        country,
        date,
        arrivals_count,
        EXTRACT(DOW FROM date) as day_of_week
    FROM arrivals_historical 
    WHERE (date BETWEEN '2023-02-18' AND '2023-02-25'
           OR date BETWEEN '2024-02-10' AND '2024-02-17')
        AND airport_code != 'ALL'
),
carnaval_summary AS (
    SELECT 
        carnaval_year,
        airport_code,
        city,
        country,
        SUM(arrivals_count) as total_carnaval_arrivals,
        ROUND(AVG(arrivals_count), 1) as avg_daily_arrivals,
        MAX(arrivals_count) as peak_day_arrivals,
        MIN(arrivals_count) as min_day_arrivals,
        COUNT(*) as days_analyzed,
        STDDEV(arrivals_count) as volatility
    FROM carnaval_periods 
    GROUP BY carnaval_year, airport_code, city, country
),
carnaval_comparison AS (
    SELECT 
        airport_code,
        city,
        country,
        MAX(CASE WHEN carnaval_year = 2024 THEN total_carnaval_arrivals END) as arrivals_2024,
        MAX(CASE WHEN carnaval_year = 2023 THEN total_carnaval_arrivals END) as arrivals_2023,
        MAX(CASE WHEN carnaval_year = 2024 THEN avg_daily_arrivals END) as avg_daily_2024,
        MAX(CASE WHEN carnaval_year = 2023 THEN avg_daily_arrivals END) as avg_daily_2023,
        MAX(CASE WHEN carnaval_year = 2024 THEN peak_day_arrivals END) as peak_2024,
        MAX(CASE WHEN carnaval_year = 2023 THEN peak_day_arrivals END) as peak_2023
    FROM carnaval_summary
    GROUP BY airport_code, city, country
)
SELECT 
    airport_code,
    city,
    country,
    arrivals_2024,
    arrivals_2023,
    ROUND(
        (arrivals_2024 - arrivals_2023) * 100.0 / NULLIF(arrivals_2023, 0), 2
    ) as growth_percentage,
    avg_daily_2024,
    avg_daily_2023,
    peak_2024,
    peak_2023,
    CASE 
        WHEN arrivals_2024 > arrivals_2023 * 1.1 THEN 'Crescimento Forte'
        WHEN arrivals_2024 > arrivals_2023 * 1.05 THEN 'Crescimento Moderado'
        WHEN arrivals_2024 BETWEEN arrivals_2023 * 0.95 AND arrivals_2023 * 1.05 THEN 'Estável'
        WHEN arrivals_2024 > arrivals_2023 * 0.9 THEN 'Declínio Moderado'
        ELSE 'Declínio Forte'
    END as performance_category
FROM carnaval_comparison
WHERE arrivals_2023 IS NOT NULL AND arrivals_2024 IS NOT NULL
ORDER BY growth_percentage DESC;
```

**Análise Diária do Carnaval:**
```sql
-- Análise dia a dia durante o Carnaval 2024
WITH carnaval_daily AS (
    SELECT 
        date,
        EXTRACT(DOW FROM date) as day_of_week,
        CASE EXTRACT(DOW FROM date)
            WHEN 0 THEN 'Domingo'
            WHEN 1 THEN 'Segunda'
            WHEN 2 THEN 'Terça'
            WHEN 3 THEN 'Quarta'
            WHEN 4 THEN 'Quinta'
            WHEN 5 THEN 'Sexta'
            WHEN 6 THEN 'Sábado'
        END as day_name,
        airport_code,
        arrivals_count,
        SUM(arrivals_count) OVER (
            PARTITION BY airport_code 
            ORDER BY date 
            ROWS UNBOUNDED PRECEDING
        ) as cumulative_arrivals,
        RANK() OVER (
            PARTITION BY airport_code 
            ORDER BY arrivals_count DESC
        ) as daily_rank
    FROM arrivals_historical 
    WHERE date BETWEEN '2024-02-10' AND '2024-02-17'
        AND airport_code != 'ALL'
)
SELECT 
    date,
    day_name,
    airport_code,
    arrivals_count,
    cumulative_arrivals,
    daily_rank,
    ROUND(
        arrivals_count * 100.0 / SUM(arrivals_count) OVER (PARTITION BY airport_code), 2
    ) as daily_percentage_of_total,
    CASE 
        WHEN daily_rank = 1 THEN 'Dia de Pico'
        WHEN daily_rank <= 3 THEN 'Dia de Alta Demanda'
        ELSE 'Dia Normal'
    END as day_classification
FROM carnaval_daily
ORDER BY airport_code, date;
```

#### 1.2 Análise de Réveillon

**Consulta Réveillon - Período Completo:**
```sql
-- Análise do período de Réveillon (25 dez a 5 jan)
WITH reveillon_periods AS (
    SELECT 
        CASE 
            WHEN month = 12 THEN year
            WHEN month = 1 THEN year - 1
        END as reveillon_season,
        date,
        month,
        day,
        airport_code,
        city,
        country,
        arrivals_count,
        CASE 
            WHEN month = 12 AND day BETWEEN 25 AND 31 THEN 'Pré-Réveillon'
            WHEN month = 1 AND day BETWEEN 1 AND 5 THEN 'Pós-Réveillon'
        END as period_phase
    FROM arrivals_historical 
    WHERE ((month = 12 AND day >= 25) OR (month = 1 AND day <= 5))
        AND airport_code != 'ALL'
),
reveillon_summary AS (
    SELECT 
        reveillon_season,
        airport_code,
        city,
        country,
        period_phase,
        SUM(arrivals_count) as phase_arrivals,
        ROUND(AVG(arrivals_count), 1) as avg_daily_arrivals,
        MAX(arrivals_count) as peak_day,
        COUNT(*) as days_in_phase
    FROM reveillon_periods 
    GROUP BY reveillon_season, airport_code, city, country, period_phase
),
reveillon_totals AS (
    SELECT 
        reveillon_season,
        airport_code,
        city,
        country,
        SUM(phase_arrivals) as total_reveillon_arrivals,
        MAX(CASE WHEN period_phase = 'Pré-Réveillon' THEN phase_arrivals END) as pre_reveillon,
        MAX(CASE WHEN period_phase = 'Pós-Réveillon' THEN phase_arrivals END) as pos_reveillon,
        MAX(CASE WHEN period_phase = 'Pré-Réveillon' THEN avg_daily_arrivals END) as avg_pre,
        MAX(CASE WHEN period_phase = 'Pós-Réveillon' THEN avg_daily_arrivals END) as avg_pos
    FROM reveillon_summary
    GROUP BY reveillon_season, airport_code, city, country
)
SELECT 
    reveillon_season,
    airport_code,
    city,
    country,
    total_reveillon_arrivals,
    pre_reveillon,
    pos_reveillon,
    ROUND(
        pre_reveillon * 100.0 / NULLIF(total_reveillon_arrivals, 0), 2
    ) as pre_reveillon_percentage,
    avg_pre,
    avg_pos,
    ROUND(
        (avg_pre - avg_pos) * 100.0 / NULLIF(avg_pos, 0), 2
    ) as pre_vs_pos_difference_pct,
    LAG(total_reveillon_arrivals) OVER (
        PARTITION BY airport_code 
        ORDER BY reveillon_season
    ) as previous_year_total,
    ROUND(
        (total_reveillon_arrivals - LAG(total_reveillon_arrivals) OVER (
            PARTITION BY airport_code 
            ORDER BY reveillon_season
        )) * 100.0 / LAG(total_reveillon_arrivals) OVER (
            PARTITION BY airport_code 
            ORDER BY reveillon_season
        ), 2
    ) as year_over_year_growth
FROM reveillon_totals
ORDER BY reveillon_season DESC, total_reveillon_arrivals DESC;
```

#### 1.3 Análise de Feriados Prolongados

**Consulta para Feriados Estratégicos:**
```sql
-- Análise de feriados prolongados e seus impactos
WITH holiday_periods AS (
    SELECT 
        date,
        airport_code,
        arrivals_count,
        CASE 
            WHEN date BETWEEN '2024-04-19' AND '2024-04-22' THEN 'Tiradentes'
            WHEN date BETWEEN '2024-06-20' AND '2024-06-24' THEN 'Corpus Christi'
            WHEN date BETWEEN '2024-09-06' AND '2024-09-08' THEN 'Independência'
            WHEN date BETWEEN '2024-10-11' AND '2024-10-14' THEN 'Nossa Senhora'
            WHEN date BETWEEN '2024-11-01' AND '2024-11-03' THEN 'Finados'
            WHEN date BETWEEN '2024-11-15' AND '2024-11-17' THEN 'Proclamação'
        END as holiday_name,
        EXTRACT(DOW FROM date) as day_of_week
    FROM arrivals_historical 
    WHERE airport_code != 'ALL'
        AND year = 2024
        AND (
            date BETWEEN '2024-04-19' AND '2024-04-22' OR
            date BETWEEN '2024-06-20' AND '2024-06-24' OR
            date BETWEEN '2024-09-06' AND '2024-09-08' OR
            date BETWEEN '2024-10-11' AND '2024-10-14' OR
            date BETWEEN '2024-11-01' AND '2024-11-03' OR
            date BETWEEN '2024-11-15' AND '2024-11-17'
        )
),
holiday_analysis AS (
    SELECT 
        holiday_name,
        airport_code,
        SUM(arrivals_count) as total_holiday_arrivals,
        ROUND(AVG(arrivals_count), 1) as avg_daily_arrivals,
        MAX(arrivals_count) as peak_day,
        COUNT(*) as days_analyzed,
        STDDEV(arrivals_count) as volatility
    FROM holiday_periods 
    WHERE holiday_name IS NOT NULL
    GROUP BY holiday_name, airport_code
),
baseline_comparison AS (
    SELECT 
        h.holiday_name,
        h.airport_code,
        h.total_holiday_arrivals,
        h.avg_daily_arrivals as holiday_avg,
        h.peak_day,
        h.days_analyzed,
        ROUND(AVG(a.arrivals_count), 1) as baseline_avg
    FROM holiday_analysis h
    JOIN arrivals_historical a ON a.airport_code = h.airport_code
    WHERE a.year = 2024 
        AND a.airport_code != 'ALL'
        AND EXTRACT(DOW FROM a.date) NOT IN (0, 6)  -- Excluir fins de semana
        AND a.date NOT IN (
            SELECT date FROM holiday_periods WHERE holiday_name IS NOT NULL
        )
    GROUP BY h.holiday_name, h.airport_code, h.total_holiday_arrivals, 
             h.avg_daily_arrivals, h.peak_day, h.days_analyzed
)
SELECT 
    holiday_name,
    airport_code,
    total_holiday_arrivals,
    holiday_avg,
    baseline_avg,
    ROUND(
        (holiday_avg - baseline_avg) * 100.0 / baseline_avg, 2
    ) as holiday_premium_pct,
    peak_day,
    days_analyzed,
    CASE 
        WHEN (holiday_avg - baseline_avg) * 100.0 / baseline_avg > 50 THEN 'Alto Impacto'
        WHEN (holiday_avg - baseline_avg) * 100.0 / baseline_avg > 20 THEN 'Médio Impacto'
        WHEN (holiday_avg - baseline_avg) * 100.0 / baseline_avg > 0 THEN 'Baixo Impacto'
        ELSE 'Sem Impacto Positivo'
    END as impact_classification
FROM baseline_comparison
ORDER BY holiday_premium_pct DESC;
```

### 2. Previsão de Chegadas e Partidas Futuras

#### 2.1 Modelo de Previsão Baseado em Sazonalidade

**Consulta para Análise de Padrões Sazonais:**
```sql
-- Análise de padrões sazonais para projeções futuras
WITH monthly_patterns AS (
    SELECT 
        month,
        airport_code,
        year,
        SUM(arrivals_count) as monthly_arrivals,
        ROUND(AVG(arrivals_count), 1) as avg_daily_arrivals,
        STDDEV(arrivals_count) as daily_volatility,
        COUNT(*) as days_in_month
    FROM arrivals_historical 
    WHERE airport_code != 'ALL'
    GROUP BY month, airport_code, year
),
seasonal_averages AS (
    SELECT 
        month,
        airport_code,
        ROUND(AVG(monthly_arrivals), 0) as avg_monthly_arrivals,
        ROUND(AVG(avg_daily_arrivals), 1) as avg_daily_pattern,
        ROUND(STDDEV(monthly_arrivals), 0) as monthly_volatility,
        COUNT(*) as years_of_data,
        MIN(monthly_arrivals) as min_monthly,
        MAX(monthly_arrivals) as max_monthly
    FROM monthly_patterns
    GROUP BY month, airport_code
),
growth_trends AS (
    SELECT 
        month,
        airport_code,
        ROUND(
            (MAX(CASE WHEN year = 2024 THEN monthly_arrivals END) - 
             MAX(CASE WHEN year = 2023 THEN monthly_arrivals END)) * 100.0 /
            NULLIF(MAX(CASE WHEN year = 2023 THEN monthly_arrivals END), 0), 2
        ) as yoy_growth_rate
    FROM monthly_patterns
    GROUP BY month, airport_code
),
projections AS (
    SELECT 
        s.month,
        s.airport_code,
        s.avg_monthly_arrivals,
        s.avg_daily_pattern,
        s.monthly_volatility,
        g.yoy_growth_rate,
        ROUND(
            s.avg_monthly_arrivals * (1 + COALESCE(g.yoy_growth_rate, 0) / 100.0), 0
        ) as projected_2025_monthly,
        ROUND(
            s.avg_daily_pattern * (1 + COALESCE(g.yoy_growth_rate, 0) / 100.0), 1
        ) as projected_2025_daily,
        ROUND(
            s.avg_monthly_arrivals * (1 + COALESCE(g.yoy_growth_rate, 0) / 100.0) - 
            s.monthly_volatility, 0
        ) as conservative_projection,
        ROUND(
            s.avg_monthly_arrivals * (1 + COALESCE(g.yoy_growth_rate, 0) / 100.0) + 
            s.monthly_volatility, 0
        ) as optimistic_projection
    FROM seasonal_averages s
    LEFT JOIN growth_trends g ON s.month = g.month AND s.airport_code = g.airport_code
)
SELECT 
    month,
    CASE month
        WHEN 1 THEN 'Janeiro'
        WHEN 2 THEN 'Fevereiro'
        WHEN 3 THEN 'Março'
        WHEN 4 THEN 'Abril'
        WHEN 5 THEN 'Maio'
        WHEN 6 THEN 'Junho'
        WHEN 7 THEN 'Julho'
        WHEN 8 THEN 'Agosto'
        WHEN 9 THEN 'Setembro'
        WHEN 10 THEN 'Outubro'
        WHEN 11 THEN 'Novembro'
        WHEN 12 THEN 'Dezembro'
    END as month_name,
    airport_code,
    avg_monthly_arrivals as historical_avg,
    yoy_growth_rate,
    projected_2025_monthly,
    projected_2025_daily,
    conservative_projection,
    optimistic_projection,
    ROUND(
        (optimistic_projection - conservative_projection) * 100.0 / 
        projected_2025_monthly, 2
    ) as uncertainty_range_pct
FROM projections
ORDER BY month, projected_2025_monthly DESC;
```

#### 2.2 Modelo de Previsão com Médias Móveis

**Consulta para Tendências de Curto Prazo:**
```sql
-- Modelo de previsão baseado em médias móveis e tendências
WITH daily_trends AS (
    SELECT 
        airport_code,
        date,
        arrivals_count,
        AVG(arrivals_count) OVER (
            PARTITION BY airport_code 
            ORDER BY date 
            ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
        ) as ma_7,
        AVG(arrivals_count) OVER (
            PARTITION BY airport_code 
            ORDER BY date 
            ROWS BETWEEN 29 PRECEDING AND CURRENT ROW
        ) as ma_30,
        AVG(arrivals_count) OVER (
            PARTITION BY airport_code 
            ORDER BY date 
            ROWS BETWEEN 89 PRECEDING AND CURRENT ROW
        ) as ma_90,
        ROW_NUMBER() OVER (
            PARTITION BY airport_code 
            ORDER BY date DESC
        ) as recency_rank
    FROM arrivals_historical 
    WHERE airport_code != 'ALL'
        AND date >= '2024-01-01'
),
recent_trends AS (
    SELECT 
        airport_code,
        ROUND(AVG(CASE WHEN recency_rank <= 7 THEN arrivals_count END), 1) as last_7_days_avg,
        ROUND(AVG(CASE WHEN recency_rank <= 30 THEN arrivals_count END), 1) as last_30_days_avg,
        ROUND(AVG(CASE WHEN recency_rank <= 90 THEN arrivals_count END), 1) as last_90_days_avg,
        ROUND(AVG(ma_7), 1) as trend_ma_7,
        ROUND(AVG(ma_30), 1) as trend_ma_30,
        ROUND(AVG(ma_90), 1) as trend_ma_90,
        STDDEV(CASE WHEN recency_rank <= 30 THEN arrivals_count END) as recent_volatility
    FROM daily_trends
    WHERE recency_rank <= 90
    GROUP BY airport_code
),
trend_analysis AS (
    SELECT 
        airport_code,
        last_7_days_avg,
        last_30_days_avg,
        last_90_days_avg,
        trend_ma_7,
        trend_ma_30,
        trend_ma_90,
        recent_volatility,
        ROUND(
            (last_7_days_avg - last_30_days_avg) * 100.0 / last_30_days_avg, 2
        ) as short_term_trend_pct,
        ROUND(
            (last_30_days_avg - last_90_days_avg) * 100.0 / last_90_days_avg, 2
        ) as medium_term_trend_pct,
        CASE 
            WHEN (last_7_days_avg - last_30_days_avg) * 100.0 / last_30_days_avg > 10 THEN 'Crescimento Acelerado'
            WHEN (last_7_days_avg - last_30_days_avg) * 100.0 / last_30_days_avg > 5 THEN 'Crescimento Moderado'
            WHEN (last_7_days_avg - last_30_days_avg) * 100.0 / last_30_days_avg BETWEEN -5 AND 5 THEN 'Estável'
            WHEN (last_7_days_avg - last_30_days_avg) * 100.0 / last_30_days_avg > -10 THEN 'Declínio Moderado'
            ELSE 'Declínio Acelerado'
        END as trend_classification
    FROM recent_trends
),
projections_short_term AS (
    SELECT 
        airport_code,
        last_7_days_avg,
        short_term_trend_pct,
        medium_term_trend_pct,
        trend_classification,
        recent_volatility,
        ROUND(
            trend_ma_7 * (1 + short_term_trend_pct / 100.0), 1
        ) as projected_next_week_avg,
        ROUND(
            trend_ma_30 * (1 + medium_term_trend_pct / 100.0), 1
        ) as projected_next_month_avg,
        ROUND(
            (trend_ma_7 * (1 + short_term_trend_pct / 100.0)) * 7, 0
        ) as projected_next_week_total,
        ROUND(
            (trend_ma_30 * (1 + medium_term_trend_pct / 100.0)) * 30, 0
        ) as projected_next_month_total
    FROM trend_analysis
)
SELECT 
    airport_code,
    last_7_days_avg as current_daily_avg,
    trend_classification,
    short_term_trend_pct,
    medium_term_trend_pct,
    projected_next_week_avg,
    projected_next_month_avg,
    projected_next_week_total,
    projected_next_month_total,
    ROUND(recent_volatility, 1) as uncertainty_range,
    ROUND(
        projected_next_month_total - recent_volatility * 30, 0
    ) as conservative_monthly_projection,
    ROUND(
        projected_next_month_total + recent_volatility * 30, 0
    ) as optimistic_monthly_projection
FROM projections_short_term
ORDER BY projected_next_month_total DESC;
```

### 3. Análise de Malha Aérea (Capacidade)

#### 3.1 Análise de Frequência de Voos

**Consulta para Identificar Padrões de Frequência:**
```sql
-- Análise de frequência e regularidade de voos por rota
WITH flight_frequency AS (
    SELECT 
        airport_code,
        city,
        country,
        date,
        arrivals_count,
        CASE WHEN arrivals_count > 0 THEN 1 ELSE 0 END as flight_day,
        EXTRACT(DOW FROM date) as day_of_week,
        EXTRACT(WEEK FROM date) as week_number,
        year,
        month
    FROM arrivals_historical 
    WHERE airport_code != 'ALL'
),
weekly_patterns AS (
    SELECT 
        airport_code,
        city,
        country,
        year,
        week_number,
        SUM(flight_day) as flights_per_week,
        SUM(arrivals_count) as weekly_arrivals,
        ROUND(AVG(arrivals_count), 1) as avg_daily_arrivals,
        MAX(arrivals_count) as peak_day_arrivals
    FROM flight_frequency
    GROUP BY airport_code, city, country, year, week_number
),
frequency_analysis AS (
    SELECT 
        airport_code,
        city,
        country,
        year,
        ROUND(AVG(flights_per_week), 1) as avg_flights_per_week,
        ROUND(AVG(weekly_arrivals), 0) as avg_weekly_arrivals,
        ROUND(STDDEV(flights_per_week), 1) as frequency_volatility,
        MIN(flights_per_week) as min_weekly_flights,
        MAX(flights_per_week) as max_weekly_flights,
        COUNT(*) as weeks_analyzed,
        ROUND(
            SUM(CASE WHEN flights_per_week >= 7 THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2
        ) as daily_service_percentage,
        ROUND(
            SUM(CASE WHEN flights_per_week >= 5 THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2
        ) as regular_service_percentage
    FROM weekly_patterns
    GROUP BY airport_code, city, country, year
),
capacity_trends AS (
    SELECT 
        airport_code,
        city,
        country,
        MAX(CASE WHEN year = 2024 THEN avg_flights_per_week END) as flights_2024,
        MAX(CASE WHEN year = 2023 THEN avg_flights_per_week END) as flights_2023,
        MAX(CASE WHEN year = 2024 THEN avg_weekly_arrivals END) as arrivals_2024,
        MAX(CASE WHEN year = 2023 THEN avg_weekly_arrivals END) as arrivals_2023,
        MAX(CASE WHEN year = 2024 THEN daily_service_percentage END) as daily_service_2024,
        MAX(CASE WHEN year = 2023 THEN daily_service_percentage END) as daily_service_2023
    FROM frequency_analysis
    GROUP BY airport_code, city, country
)
SELECT 
    airport_code,
    city,
    country,
    flights_2024,
    flights_2023,
    ROUND(
        (flights_2024 - flights_2023) * 100.0 / NULLIF(flights_2023, 0), 2
    ) as frequency_change_pct,
    arrivals_2024,
    arrivals_2023,
    ROUND(
        (arrivals_2024 - arrivals_2023) * 100.0 / NULLIF(arrivals_2023, 0), 2
    ) as capacity_change_pct,
    daily_service_2024,
    daily_service_2023,
    ROUND(
        arrivals_2024 / NULLIF(flights_2024, 0), 0
    ) as avg_passengers_per_flight_2024,
    ROUND(
        arrivals_2023 / NULLIF(flights_2023, 0), 0
    ) as avg_passengers_per_flight_2023,
    CASE 
        WHEN (flights_2024 - flights_2023) * 100.0 / NULLIF(flights_2023, 0) > 20 THEN 'Expansão Significativa'
        WHEN (flights_2024 - flights_2023) * 100.0 / NULLIF(flights_2023, 0) > 10 THEN 'Expansão Moderada'
        WHEN (flights_2024 - flights_2023) * 100.0 / NULLIF(flights_2023, 0) BETWEEN -10 AND 10 THEN 'Estável'
        WHEN (flights_2024 - flights_2023) * 100.0 / NULLIF(flights_2023, 0) > -20 THEN 'Redução Moderada'
        ELSE 'Redução Significativa'
    END as capacity_trend_classification
FROM capacity_trends
WHERE flights_2023 IS NOT NULL AND flights_2024 IS NOT NULL
ORDER BY frequency_change_pct DESC;
```

#### 3.2 Análise de Sazonalidade da Malha

**Consulta para Variações Sazonais de Capacidade:**
```sql
-- Análise de variações sazonais na malha aérea
WITH monthly_capacity AS (
    SELECT 
        airport_code,
        city,
        country,
        year,
        month,
        COUNT(CASE WHEN arrivals_count > 0 THEN 1 END) as active_days,
        SUM(arrivals_count) as monthly_arrivals,
        ROUND(AVG(CASE WHEN arrivals_count > 0 THEN arrivals_count END), 1) as avg_per_active_day,
        MAX(arrivals_count) as peak_day,
        ROUND(
            COUNT(CASE WHEN arrivals_count > 0 THEN 1 END) * 100.0 / 
            EXTRACT(DAY FROM DATE_TRUNC('month', DATE(year || '-' || month || '-01')) + INTERVAL '1 month' - INTERVAL '1 day'), 2
        ) as service_frequency_pct
    FROM arrivals_historical 
    WHERE airport_code != 'ALL'
    GROUP BY airport_code, city, country, year, month
),
seasonal_patterns AS (
    SELECT 
        airport_code,
        city,
        country,
        month,
        ROUND(AVG(active_days), 1) as avg_active_days,
        ROUND(AVG(monthly_arrivals), 0) as avg_monthly_arrivals,
        ROUND(AVG(service_frequency_pct), 1) as avg_service_frequency,
        ROUND(STDDEV(monthly_arrivals), 0) as monthly_volatility,
        MIN(monthly_arrivals) as min_monthly,
        MAX(monthly_arrivals) as max_monthly,
        COUNT(*) as years_of_data
    FROM monthly_capacity
    GROUP BY airport_code, city, country, month
),
capacity_seasonality AS (
    SELECT 
        airport_code,
        city,
        country,
        month,
        CASE month
            WHEN 1 THEN 'Janeiro'
            WHEN 2 THEN 'Fevereiro'
            WHEN 3 THEN 'Março'
            WHEN 4 THEN 'Abril'
            WHEN 5 THEN 'Maio'
            WHEN 6 THEN 'Junho'
            WHEN 7 THEN 'Julho'
            WHEN 8 THEN 'Agosto'
            WHEN 9 THEN 'Setembro'
            WHEN 10 THEN 'Outubro'
            WHEN 11 THEN 'Novembro'
            WHEN 12 THEN 'Dezembro'
        END as month_name,
        avg_active_days,
        avg_monthly_arrivals,
        avg_service_frequency,
        monthly_volatility,
        ROUND(
            (avg_monthly_arrivals - AVG(avg_monthly_arrivals) OVER (PARTITION BY airport_code)) * 100.0 /
            AVG(avg_monthly_arrivals) OVER (PARTITION BY airport_code), 2
        ) as seasonal_index,
        RANK() OVER (PARTITION BY airport_code ORDER BY avg_monthly_arrivals DESC) as capacity_rank,
        CASE 
            WHEN RANK() OVER (PARTITION BY airport_code ORDER BY avg_monthly_arrivals DESC) <= 3 THEN 'Alta Temporada'
            WHEN RANK() OVER (PARTITION BY airport_code ORDER BY avg_monthly_arrivals DESC) <= 6 THEN 'Média Temporada'
            WHEN RANK() OVER (PARTITION BY airport_code ORDER BY avg_monthly_arrivals DESC) <= 9 THEN 'Baixa Temporada'
            ELSE 'Temporada Muito Baixa'
        END as season_classification
    FROM seasonal_patterns
)
SELECT 
    airport_code,
    city,
    country,
    month,
    month_name,
    avg_active_days,
    avg_monthly_arrivals,
    avg_service_frequency,
    seasonal_index,
    season_classification,
    capacity_rank,
    monthly_volatility,
    CASE 
        WHEN seasonal_index > 25 THEN 'Pico de Demanda'
        WHEN seasonal_index > 10 THEN 'Acima da Média'
        WHEN seasonal_index BETWEEN -10 AND 10 THEN 'Média'
        WHEN seasonal_index > -25 THEN 'Abaixo da Média'
        ELSE 'Vale de Demanda'
    END as demand_level
FROM capacity_seasonality
ORDER BY airport_code, month;
```

### 4. Tempo de Permanência (Análise Indireta)

#### 4.1 Análise de Padrões de Chegada por Dia da Semana

**Consulta para Inferir Padrões de Permanência:**
```sql
-- Análise de padrões de chegada que podem indicar diferentes durações de estadia
WITH arrival_patterns AS (
    SELECT 
        airport_code,
        city,
        country,
        date,
        arrivals_count,
        EXTRACT(DOW FROM date) as day_of_week,
        CASE EXTRACT(DOW FROM date)
            WHEN 0 THEN 'Domingo'
            WHEN 1 THEN 'Segunda'
            WHEN 2 THEN 'Terça'
            WHEN 3 THEN 'Quarta'
            WHEN 4 THEN 'Quinta'
            WHEN 5 THEN 'Sexta'
            WHEN 6 THEN 'Sábado'
        END as day_name,
        CASE 
            WHEN EXTRACT(DOW FROM date) IN (5, 6) THEN 'Weekend Arrival'
            WHEN EXTRACT(DOW FROM date) IN (0, 1) THEN 'Weekend Departure Pattern'
            ELSE 'Weekday'
        END as arrival_pattern,
        year,
        month
    FROM arrivals_historical 
    WHERE airport_code != 'ALL'
        AND arrivals_count > 0
),
weekly_distribution AS (
    SELECT 
        airport_code,
        city,
        country,
        day_of_week,
        day_name,
        arrival_pattern,
        COUNT(*) as frequency,
        SUM(arrivals_count) as total_arrivals,
        ROUND(AVG(arrivals_count), 1) as avg_arrivals,
        ROUND(STDDEV(arrivals_count), 1) as volatility,
        year
    FROM arrival_patterns
    GROUP BY airport_code, city, country, day_of_week, day_name, arrival_pattern, year
),
pattern_analysis AS (
    SELECT 
        airport_code,
        city,
        country,
        year,
        SUM(CASE WHEN arrival_pattern = 'Weekend Arrival' THEN total_arrivals ELSE 0 END) as weekend_arrivals,
        SUM(CASE WHEN arrival_pattern = 'Weekend Departure Pattern' THEN total_arrivals ELSE 0 END) as weekend_departure_pattern,
        SUM(CASE WHEN arrival_pattern = 'Weekday' THEN total_arrivals ELSE 0 END) as weekday_arrivals,
        SUM(total_arrivals) as total_annual_arrivals,
        ROUND(
            SUM(CASE WHEN arrival_pattern = 'Weekend Arrival' THEN total_arrivals ELSE 0 END) * 100.0 /
            SUM(total_arrivals), 2
        ) as weekend_arrival_percentage,
        ROUND(
            SUM(CASE WHEN day_of_week IN (5, 6, 0) THEN total_arrivals ELSE 0 END) * 100.0 /
            SUM(total_arrivals), 2
        ) as weekend_total_percentage
    FROM weekly_distribution
    GROUP BY airport_code, city, country, year
),
stay_pattern_inference AS (
    SELECT 
        airport_code,
        city,
        country,
        year,
        weekend_arrival_percentage,
        weekend_total_percentage,
        CASE 
            WHEN weekend_arrival_percentage > 40 THEN 'Predominantemente Lazer (Estadia Longa)'
            WHEN weekend_arrival_percentage > 25 THEN 'Misto Lazer/Negócios (Estadia Média)'
            WHEN weekend_arrival_percentage > 15 THEN 'Predominantemente Negócios (Estadia Curta)'
            ELSE 'Principalmente Negócios (Estadia Muito Curta)'
        END as inferred_stay_pattern,
        CASE 
            WHEN weekend_arrival_percentage > 40 THEN '4-7 dias'
            WHEN weekend_arrival_percentage > 25 THEN '3-5 dias'
            WHEN weekend_arrival_percentage > 15 THEN '2-3 dias'
            ELSE '1-2 dias'
        END as estimated_avg_stay,
        weekend_arrivals,
        weekday_arrivals,
        total_annual_arrivals
    FROM pattern_analysis
),
stay_comparison AS (
    SELECT 
        airport_code,
        city,
        country,
        MAX(CASE WHEN year = 2024 THEN inferred_stay_pattern END) as pattern_2024,
        MAX(CASE WHEN year = 2023 THEN inferred_stay_pattern END) as pattern_2023,
        MAX(CASE WHEN year = 2024 THEN estimated_avg_stay END) as stay_2024,
        MAX(CASE WHEN year = 2023 THEN estimated_avg_stay END) as stay_2023,
        MAX(CASE WHEN year = 2024 THEN weekend_arrival_percentage END) as weekend_pct_2024,
        MAX(CASE WHEN year = 2023 THEN weekend_arrival_percentage END) as weekend_pct_2023
    FROM stay_pattern_inference
    GROUP BY airport_code, city, country
)
SELECT 
    airport_code,
    city,
    country,
    pattern_2024,
    pattern_2023,
    stay_2024,
    stay_2023,
    weekend_pct_2024,
    weekend_pct_2023,
    ROUND(weekend_pct_2024 - weekend_pct_2023, 2) as weekend_trend_change,
    CASE 
        WHEN weekend_pct_2024 > weekend_pct_2023 + 5 THEN 'Tendência para Estadia Mais Longa'
        WHEN weekend_pct_2024 < weekend_pct_2023 - 5 THEN 'Tendência para Estadia Mais Curta'
        ELSE 'Padrão Estável'
    END as stay_trend_analysis,
    CASE 
        WHEN pattern_2024 LIKE '%Lazer%' THEN 'Alto Potencial Turístico'
        WHEN pattern_2024 LIKE '%Misto%' THEN 'Mercado Equilibrado'
        WHEN pattern_2024 LIKE '%Negócios%' THEN 'Foco Corporativo'
        ELSE 'Padrão Indefinido'
    END as market_segment_inference
FROM stay_comparison
WHERE pattern_2024 IS NOT NULL AND pattern_2023 IS NOT NULL
ORDER BY weekend_pct_2024 DESC;
```

### 5. Lead Time (Análise de Padrões de Reserva)

#### 5.1 Análise de Variações de Demanda

**Consulta para Inferir Padrões de Antecedência:**
```sql
-- Análise de variações de demanda para inferir padrões de lead time
WITH demand_volatility AS (
    SELECT 
        airport_code,
        city,
        country,
        date,
        arrivals_count,
        LAG(arrivals_count, 1) OVER (PARTITION BY airport_code ORDER BY date) as prev_day,
        LAG(arrivals_count, 7) OVER (PARTITION BY airport_code ORDER BY date) as prev_week,
        LAG(arrivals_count, 30) OVER (PARTITION BY airport_code ORDER BY date) as prev_month,
        AVG(arrivals_count) OVER (
            PARTITION BY airport_code 
            ORDER BY date 
            ROWS BETWEEN 30 PRECEDING AND 1 PRECEDING
        ) as rolling_avg_30,
        STDDEV(arrivals_count) OVER (
            PARTITION BY airport_code 
            ORDER BY date 
            ROWS BETWEEN 30 PRECEDING AND 1 PRECEDING
        ) as rolling_stddev_30,
        year,
        month,
        EXTRACT(DOW FROM date) as day_of_week
    FROM arrivals_historical 
    WHERE airport_code != 'ALL'
        AND arrivals_count > 0
),
demand_spikes AS (
    SELECT 
        airport_code,
        city,
        country,
        date,
        arrivals_count,
        rolling_avg_30,
        rolling_stddev_30,
        ROUND(
            (arrivals_count - rolling_avg_30) / NULLIF(rolling_stddev_30, 0), 2
        ) as demand_z_score,
        CASE 
            WHEN (arrivals_count - rolling_avg_30) / NULLIF(rolling_stddev_30, 0) > 2 THEN 'Pico Extremo'
            WHEN (arrivals_count - rolling_avg_30) / NULLIF(rolling_stddev_30, 0) > 1.5 THEN 'Pico Alto'
            WHEN (arrivals_count - rolling_avg_30) / NULLIF(rolling_stddev_30, 0) > 1 THEN 'Pico Moderado'
            WHEN (arrivals_count - rolling_avg_30) / NULLIF(rolling_stddev_30, 0) < -1.5 THEN 'Vale Significativo'
            ELSE 'Normal'
        END as demand_classification,
        year,
        month,
        day_of_week
    FROM demand_volatility
    WHERE rolling_stddev_30 > 0
),
lead_time_inference AS (
    SELECT 
        airport_code,
        city,
        country,
        year,
        COUNT(CASE WHEN demand_classification IN ('Pico Extremo', 'Pico Alto') THEN 1 END) as high_demand_days,
        COUNT(CASE WHEN demand_classification = 'Pico Moderado' THEN 1 END) as moderate_demand_days,
        COUNT(CASE WHEN demand_classification = 'Normal' THEN 1 END) as normal_days,
        COUNT(CASE WHEN demand_classification = 'Vale Significativo' THEN 1 END) as low_demand_days,
        COUNT(*) as total_days,
        ROUND(
            COUNT(CASE WHEN demand_classification IN ('Pico Extremo', 'Pico Alto') THEN 1 END) * 100.0 /
            COUNT(*), 2
        ) as high_volatility_percentage,
        ROUND(AVG(ABS(demand_z_score)), 2) as avg_demand_volatility,
        ROUND(STDDEV(demand_z_score), 2) as demand_unpredictability
    FROM demand_spikes
    GROUP BY airport_code, city, country, year
),
booking_pattern_inference AS (
    SELECT 
        airport_code,
        city,
        country,
        year,
        high_volatility_percentage,
        avg_demand_volatility,
        demand_unpredictability,
        CASE 
            WHEN high_volatility_percentage > 15 AND avg_demand_volatility > 1.5 THEN 'Lead Time Curto (0-7 dias)'
            WHEN high_volatility_percentage > 10 AND avg_demand_volatility > 1.2 THEN 'Lead Time Médio (7-21 dias)'
            WHEN high_volatility_percentage > 5 AND avg_demand_volatility > 0.8 THEN 'Lead Time Longo (21-60 dias)'
            ELSE 'Lead Time Muito Longo (60+ dias)'
        END as inferred_lead_time_pattern,
        CASE 
            WHEN high_volatility_percentage > 15 THEN 'Reservas de Última Hora'
            WHEN high_volatility_percentage > 10 THEN 'Reservas Mistas'
            WHEN high_volatility_percentage > 5 THEN 'Reservas Antecipadas'
            ELSE 'Reservas Muito Antecipadas'
        END as booking_behavior_type,
        high_demand_days,
        total_days
    FROM lead_time_inference
),
seasonal_booking_patterns AS (
    SELECT 
        ds.airport_code,
        ds.city,
        ds.country,
        ds.month,
        CASE ds.month
            WHEN 1 THEN 'Janeiro'
            WHEN 2 THEN 'Fevereiro'
            WHEN 3 THEN 'Março'
            WHEN 4 THEN 'Abril'
            WHEN 5 THEN 'Maio'
            WHEN 6 THEN 'Junho'
            WHEN 7 THEN 'Julho'
            WHEN 8 THEN 'Agosto'
            WHEN 9 THEN 'Setembro'
            WHEN 10 THEN 'Outubro'
            WHEN 11 THEN 'Novembro'
            WHEN 12 THEN 'Dezembro'
        END as month_name,
        ROUND(AVG(ABS(ds.demand_z_score)), 2) as monthly_volatility,
        COUNT(CASE WHEN ds.demand_classification IN ('Pico Extremo', 'Pico Alto') THEN 1 END) as monthly_spikes,
        COUNT(*) as days_in_month,
        ROUND(
            COUNT(CASE WHEN ds.demand_classification IN ('Pico Extremo', 'Pico Alto') THEN 1 END) * 100.0 /
            COUNT(*), 2
        ) as spike_percentage,
        CASE 
            WHEN COUNT(CASE WHEN ds.demand_classification IN ('Pico Extremo', 'Pico Alto') THEN 1 END) * 100.0 / COUNT(*) > 20 THEN 'Reservas Muito Tardias'
            WHEN COUNT(CASE WHEN ds.demand_classification IN ('Pico Extremo', 'Pico Alto') THEN 1 END) * 100.0 / COUNT(*) > 15 THEN 'Reservas Tardias'
            WHEN COUNT(CASE WHEN ds.demand_classification IN ('Pico Extremo', 'Pico Alto') THEN 1 END) * 100.0 / COUNT(*) > 10 THEN 'Reservas Médias'
            ELSE 'Reservas Antecipadas'
        END as monthly_booking_pattern
    FROM demand_spikes ds
    WHERE ds.year = 2024
    GROUP BY ds.airport_code, ds.city, ds.country, ds.month
)
SELECT 
    bp.airport_code,
    bp.city,
    bp.country,
    bp.year,
    bp.inferred_lead_time_pattern,
    bp.booking_behavior_type,
    bp.high_volatility_percentage,
    bp.avg_demand_volatility,
    bp.high_demand_days,
    bp.total_days,
    STRING_AGG(
        sbp.month_name || ': ' || sbp.monthly_booking_pattern, 
        ', ' ORDER BY sbp.month
    ) as seasonal_patterns,
    CASE 
        WHEN bp.booking_behavior_type = 'Reservas de Última Hora' THEN 'Campanhas de Marketing Contínuas'
        WHEN bp.booking_behavior_type = 'Reservas Mistas' THEN 'Campanhas Segmentadas por Período'
        WHEN bp.booking_behavior_type = 'Reservas Antecipadas' THEN 'Campanhas de Longo Prazo'
        ELSE 'Campanhas Estratégicas Anuais'
    END as marketing_strategy_recommendation
FROM booking_pattern_inference bp
LEFT JOIN seasonal_booking_patterns sbp ON bp.airport_code = sbp.airport_code AND bp.year = 2024
WHERE bp.year = 2024
GROUP BY bp.airport_code, bp.city, bp.country, bp.year, bp.inferred_lead_time_pattern, 
         bp.booking_behavior_type, bp.high_volatility_percentage, bp.avg_demand_volatility,
         bp.high_demand_days, bp.total_days
ORDER BY bp.high_volatility_percentage DESC;
```

### 6. Consultas de Monitoramento e Alertas

#### 6.1 Sistema de Alertas para Variações Significativas

**Consulta para Detecção de Anomalias:**
```sql
-- Sistema de alertas para variações significativas na demanda
WITH recent_performance AS (
    SELECT 
        airport_code,
        city,
        country,
        date,
        arrivals_count,
        AVG(arrivals_count) OVER (
            PARTITION BY airport_code 
            ORDER BY date 
            ROWS BETWEEN 30 PRECEDING AND 8 PRECEDING
        ) as baseline_avg,
        STDDEV(arrivals_count) OVER (
            PARTITION BY airport_code 
            ORDER BY date 
            ROWS BETWEEN 30 PRECEDING AND 8 PRECEDING
        ) as baseline_stddev,
        AVG(arrivals_count) OVER (
            PARTITION BY airport_code 
            ORDER BY date 
            ROWS BETWEEN 7 PRECEDING AND CURRENT ROW
        ) as recent_avg,
        ROW_NUMBER() OVER (PARTITION BY airport_code ORDER BY date DESC) as recency_rank
    FROM arrivals_historical 
    WHERE airport_code != 'ALL'
        AND date >= CURRENT_DATE - INTERVAL '60 days'
),
alert_analysis AS (
    SELECT 
        airport_code,
        city,
        country,
        ROUND(recent_avg, 1) as current_7day_avg,
        ROUND(baseline_avg, 1) as baseline_30day_avg,
        ROUND(baseline_stddev, 1) as baseline_volatility,
        ROUND(
            (recent_avg - baseline_avg) * 100.0 / NULLIF(baseline_avg, 0), 2
        ) as performance_change_pct,
        ROUND(
            (recent_avg - baseline_avg) / NULLIF(baseline_stddev, 0), 2
        ) as z_score,
        CASE 
            WHEN (recent_avg - baseline_avg) / NULLIF(baseline_stddev, 0) > 2 THEN 'ALERTA: Crescimento Anômalo'
            WHEN (recent_avg - baseline_avg) / NULLIF(baseline_stddev, 0) > 1.5 THEN 'ATENÇÃO: Crescimento Significativo'
            WHEN (recent_avg - baseline_avg) / NULLIF(baseline_stddev, 0) < -2 THEN 'ALERTA: Queda Anômala'
            WHEN (recent_avg - baseline_avg) / NULLIF(baseline_stddev, 0) < -1.5 THEN 'ATENÇÃO: Queda Significativa'
            WHEN ABS((recent_avg - baseline_avg) / NULLIF(baseline_stddev, 0)) > 1 THEN 'MONITORAR: Variação Moderada'
            ELSE 'NORMAL: Dentro do Esperado'
        END as alert_status,
        CASE 
            WHEN ABS((recent_avg - baseline_avg) / NULLIF(baseline_stddev, 0)) > 2 THEN 'CRÍTICO'
            WHEN ABS((recent_avg - baseline_avg) / NULLIF(baseline_stddev, 0)) > 1.5 THEN 'ALTO'
            WHEN ABS((recent_avg - baseline_avg) / NULLIF(baseline_stddev, 0)) > 1 THEN 'MÉDIO'
            ELSE 'BAIXO'
        END as alert_priority
    FROM recent_performance
    WHERE recency_rank = 1
        AND baseline_stddev > 0
),
actionable_alerts AS (
    SELECT 
        airport_code,
        city,
        country,
        current_7day_avg,
        baseline_30day_avg,
        performance_change_pct,
        z_score,
        alert_status,
        alert_priority,
        CASE 
            WHEN alert_status LIKE '%Crescimento%' THEN 'Investigar oportunidades de expansão de capacidade'
            WHEN alert_status LIKE '%Queda%' THEN 'Analisar causas e implementar ações corretivas'
            WHEN alert_status LIKE '%Variação%' THEN 'Monitorar tendência nos próximos dias'
            ELSE 'Manter monitoramento regular'
        END as recommended_action,
        CURRENT_DATE as alert_date
    FROM alert_analysis
    WHERE alert_priority IN ('CRÍTICO', 'ALTO', 'MÉDIO')
)
SELECT 
    alert_date,
    alert_priority,
    airport_code,
    city,
    country,
    alert_status,
    current_7day_avg,
    baseline_30day_avg,
    performance_change_pct,
    z_score,
    recommended_action
FROM actionable_alerts
ORDER BY 
    CASE alert_priority 
        WHEN 'CRÍTICO' THEN 1 
        WHEN 'ALTO' THEN 2 
        WHEN 'MÉDIO' THEN 3 
        ELSE 4 
    END,
    ABS(z_score) DESC;
```

#### 6.2 Relatório de Performance Semanal

**Consulta para Relatório Executivo Semanal:**
```sql
-- Relatório executivo semanal de performance
WITH weekly_metrics AS (
    SELECT 
        airport_code,
        city,
        country,
        DATE_TRUNC('week', date) as week_start,
        SUM(arrivals_count) as weekly_arrivals,
        ROUND(AVG(arrivals_count), 1) as avg_daily_arrivals,
        MAX(arrivals_count) as peak_day,
        MIN(arrivals_count) as min_day,
        COUNT(*) as active_days,
        STDDEV(arrivals_count) as weekly_volatility
    FROM arrivals_historical 
    WHERE airport_code != 'ALL'
        AND date >= CURRENT_DATE - INTERVAL '8 weeks'
    GROUP BY airport_code, city, country, DATE_TRUNC('week', date)
),
weekly_comparison AS (
    SELECT 
        airport_code,
        city,
        country,
        week_start,
        weekly_arrivals,
        avg_daily_arrivals,
        peak_day,
        LAG(weekly_arrivals) OVER (
            PARTITION BY airport_code 
            ORDER BY week_start
        ) as previous_week_arrivals,
        LAG(avg_daily_arrivals) OVER (
            PARTITION BY airport_code 
            ORDER BY week_start
        ) as previous_week_avg,
        weekly_arrivals - LAG(weekly_arrivals, 4) OVER (
            PARTITION BY airport_code 
            ORDER BY week_start
        ) as month_over_month_change,
        ROW_NUMBER() OVER (
            PARTITION BY airport_code 
            ORDER BY week_start DESC
        ) as week_recency
    FROM weekly_metrics
),
current_week_summary AS (
    SELECT 
        airport_code,
        city,
        country,
        weekly_arrivals as current_week_total,
        avg_daily_arrivals as current_week_avg,
        previous_week_arrivals,
        previous_week_avg,
        ROUND(
            (weekly_arrivals - previous_week_arrivals) * 100.0 / 
            NULLIF(previous_week_arrivals, 0), 2
        ) as week_over_week_change_pct,
        ROUND(
            month_over_month_change * 100.0 / 
            NULLIF(weekly_arrivals - month_over_month_change, 0), 2
        ) as month_over_month_change_pct,
        peak_day,
        CASE 
            WHEN (weekly_arrivals - previous_week_arrivals) * 100.0 / NULLIF(previous_week_arrivals, 0) > 10 THEN '📈 Crescimento Forte'
            WHEN (weekly_arrivals - previous_week_arrivals) * 100.0 / NULLIF(previous_week_arrivals, 0) > 5 THEN '📊 Crescimento Moderado'
            WHEN (weekly_arrivals - previous_week_arrivals) * 100.0 / NULLIF(previous_week_arrivals, 0) BETWEEN -5 AND 5 THEN '➡️ Estável'
            WHEN (weekly_arrivals - previous_week_arrivals) * 100.0 / NULLIF(previous_week_arrivals, 0) > -10 THEN '📉 Declínio Moderado'
            ELSE '⚠️ Declínio Forte'
        END as trend_indicator
    FROM weekly_comparison
    WHERE week_recency = 1
),
market_share AS (
    SELECT 
        airport_code,
        city,
        country,
        current_week_total,
        ROUND(
            current_week_total * 100.0 / SUM(current_week_total) OVER (), 2
        ) as market_share_pct,
        RANK() OVER (ORDER BY current_week_total DESC) as market_rank
    FROM current_week_summary
),
executive_summary AS (
    SELECT 
        'RESUMO EXECUTIVO' as section,
        'Total Semanal' as metric,
        SUM(current_week_total)::TEXT as value,
        'chegadas' as unit,
        1 as sort_order
    FROM current_week_summary
    
    UNION ALL
    
    SELECT 
        'RESUMO EXECUTIVO' as section,
        'Média Diária' as metric,
        ROUND(AVG(current_week_avg), 0)::TEXT as value,
        'chegadas/dia' as unit,
        2 as sort_order
    FROM current_week_summary
    
    UNION ALL
    
    SELECT 
        'RESUMO EXECUTIVO' as section,
        'Crescimento Semanal' as metric,
        ROUND(AVG(week_over_week_change_pct), 1)::TEXT || '%' as value,
        'variação' as unit,
        3 as sort_order
    FROM current_week_summary
    
    UNION ALL
    
    SELECT 
        'RESUMO EXECUTIVO' as section,
        'Aeroportos Ativos' as metric,
        COUNT(*)::TEXT as value,
        'rotas' as unit,
        4 as sort_order
    FROM current_week_summary
)
SELECT 
    'PERFORMANCE POR AEROPORTO' as report_section,
    ms.market_rank,
    ms.airport_code,
    ms.city,
    ms.country,
    ms.current_week_total,
    ms.market_share_pct,
    cws.current_week_avg,
    cws.week_over_week_change_pct,
    cws.month_over_month_change_pct,
    cws.trend_indicator,
    cws.peak_day
FROM market_share ms
JOIN current_week_summary cws ON ms.airport_code = cws.airport_code

UNION ALL

SELECT 
    es.section as report_section,
    es.sort_order as market_rank,
    es.metric as airport_code,
    es.value as city,
    es.unit as country,
    NULL as current_week_total,
    NULL as market_share_pct,
    NULL as current_week_avg,
    NULL as week_over_week_change_pct,
    NULL as month_over_month_change_pct,
    NULL as trend_indicator,
    NULL as peak_day
FROM executive_summary es

ORDER BY report_section, market_rank;
```

Esta biblioteca de consultas SQL específicas fornece uma base sólida para extrair todos os insights estratégicos necessários da base ForwardKeys no Supabase. Cada consulta foi otimizada para performance e pode ser adaptada conforme necessidades específicas de análise.

