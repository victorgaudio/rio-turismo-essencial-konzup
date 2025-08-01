// Mapeamento de códigos IATA para cidades
export const AIRPORT_CITIES = {
  // Brasil
  'GRU': 'São Paulo',
  'CGH': 'São Paulo',
  'GIG': 'Rio de Janeiro',
  'SDU': 'Rio de Janeiro', 
  'BSB': 'Brasília',
  'CNF': 'Belo Horizonte',
  'SSA': 'Salvador',
  'REC': 'Recife',
  'FOR': 'Fortaleza',
  'POA': 'Porto Alegre',
  'CWB': 'Curitiba',
  'MAO': 'Manaus',
  'BEL': 'Belém',
  'VIX': 'Vitória',
  'FLN': 'Florianópolis',
  'NAT': 'Natal',
  'MCZ': 'Maceió',
  'AJU': 'Aracaju',
  'THE': 'Teresina',
  'SLZ': 'São Luís',
  'CGB': 'Cuiabá',
  'VCP': 'Campinas',
  'GYN': 'Goiânia',
  'UDI': 'Uberlândia',
  'MOC': 'Montes Claros',
  'JPA': 'João Pessoa',
  'CPV': 'Campina Grande',
  'IOS': 'Ilhéus',
  'LEC': 'Lençóis',
  
  // Argentina
  'EZE': 'Buenos Aires',
  'AEP': 'Buenos Aires',
  'COR': 'Córdoba',
  'MDZ': 'Mendoza',
  'BRC': 'Bariloche',
  'IGR': 'Iguaçu',
  'USH': 'Ushuaia',
  'FTE': 'El Calafate',
  'TUC': 'Tucumán',
  'SLA': 'Salta',
  'NQN': 'Neuquén',
  
  // Chile
  'SCL': 'Santiago',
  'IPC': 'Ilha de Páscoa',
  'ANF': 'Antofagasta',
  'CJC': 'Calama',
  'LSC': 'La Serena',
  'ZCO': 'Temuco',
  'PMC': 'Puerto Montt',
  'BBA': 'Balmaceda',
  'PUQ': 'Punta Arenas',
  
  // Peru
  'LIM': 'Lima',
  'CUZ': 'Cusco',
  'AQP': 'Arequipa',
  'TRU': 'Trujillo',
  'PIU': 'Piura',
  'IQT': 'Iquitos',
  'TCQ': 'Tacna',
  'TPP': 'Tarapoto',
  
  // Colômbia
  'BOG': 'Bogotá',
  'MDE': 'Medellín',
  'CLO': 'Cali',
  'CTG': 'Cartagena',
  'BAQ': 'Barranquilla',
  'BGA': 'Bucaramanga',
  'PEI': 'Pereira',
  'ADZ': 'San Andrés',
  'LET': 'Leticia',
  'CUC': 'Cúcuta',
  
  // Equador
  'UIO': 'Quito',
  'GYE': 'Guayaquil',
  'GPS': 'Galápagos',
  'CUE': 'Cuenca',
  
  // Uruguai
  'MVD': 'Montevidéu',
  'PDP': 'Punta del Este',
  
  // Paraguai
  'ASU': 'Assunção',
  'CDE': 'Ciudad del Este',
  
  // Venezuela
  'CCS': 'Caracas',
  'MAR': 'Maracaibo',
  'VLN': 'Valencia',
  'BLA': 'Barcelona',
  
  // Estados Unidos
  'MIA': 'Miami',
  'JFK': 'Nova York',
  'LAX': 'Los Angeles',
  'ORD': 'Chicago',
  'DFW': 'Dallas',
  'ATL': 'Atlanta',
  'DEN': 'Denver',
  'PHX': 'Phoenix',
  'LAS': 'Las Vegas',
  'SEA': 'Seattle',
  'SFO': 'São Francisco',
  'BOS': 'Boston',
  'IAD': 'Washington',
  'MCO': 'Orlando',
  'TPA': 'Tampa',
  'FLL': 'Fort Lauderdale',
  'IAH': 'Houston',
  'MSP': 'Minneapolis',
  'DTW': 'Detroit',
  'PHL': 'Filadélfia',
  
  // Europa
  'MAD': 'Madrid',
  'BCN': 'Barcelona',
  'LIS': 'Lisboa',
  'OPO': 'Porto',
  'CDG': 'Paris',
  'LHR': 'Londres',
  'FCO': 'Roma',
  'MXP': 'Milão',
  'FRA': 'Frankfurt',
  'MUC': 'Munique',
  'AMS': 'Amsterdam',
  'ZUR': 'Zurique',
  'VIE': 'Viena',
  'PRG': 'Praga',
  'WAW': 'Varsóvia',
  'STO': 'Estocolmo',
  'OSL': 'Oslo',
  'CPH': 'Copenhague',
  'HEL': 'Helsinki',
  'IST': 'Istambul',
  'ATH': 'Atenas',
  'BUD': 'Budapeste',
  'DUB': 'Dublin',
  'EDI': 'Edimburgo',
  'BRU': 'Bruxelas',
  'LUX': 'Luxemburgo',
  
  // Outros destinos importantes
  'YYZ': 'Toronto',
  'YVR': 'Vancouver',
  'NRT': 'Tóquio',
  'ICN': 'Seul',
  'HKG': 'Hong Kong',
  'SIN': 'Cingapura',
  'BKK': 'Bangkok',
  'DXB': 'Dubai',
  'DOH': 'Doha',
  'CAI': 'Cairo',
  'JNB': 'Joanesburgo',
  'SYD': 'Sydney',
  'MEL': 'Melbourne',
  'AKL': 'Auckland'
}

// Função para formatar aeroporto com cidade
export const formatAirportWithCity = (airportCode) => {
  const city = AIRPORT_CITIES[airportCode?.toUpperCase()]
  if (city) {
    return `${city} (${airportCode.toUpperCase()})`
  }
  return airportCode?.toUpperCase() || ''
}

// Função para obter apenas o nome da cidade
export const getCityName = (airportCode) => {
  return AIRPORT_CITIES[airportCode?.toUpperCase()] || airportCode?.toUpperCase()
}