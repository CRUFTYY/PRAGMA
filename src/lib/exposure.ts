/**
 * Exposure & Asset Classification Utilities for PRAGMA
 */

export type Sector = 'Tech' | 'Finance' | 'Energy' | 'Consumer' | 'Crypto' | 'Fiat' | 'Healthcare' | 'Materials' | 'Industrials' | 'Others';

export const SECTOR_MAP: Record<string, Sector> = {
    // Tech & Semis
    'AAPL': 'Tech', 'MSFT': 'Tech', 'GOOGL': 'Tech', 'GOOG': 'Tech', 'NVDA': 'Tech', 
    'AMD': 'Tech', 'INTC': 'Tech', 'TSM': 'Tech', 'AVGO': 'Tech', 'ASML': 'Tech',
    'ORCL': 'Tech', 'CRM': 'Tech', 'SAP': 'Tech', 'ADBE': 'Tech', 'CSCO': 'Tech',
    'IBM': 'Tech', 'TXN': 'Tech', 'QCOM': 'Tech', 'MU': 'Tech', 'AMAT': 'Tech',
    'MELI': 'Tech', 'GLOB': 'Tech', 'SPOT': 'Tech', 'U': 'Tech',
    
    // Consumer
    'AMZN': 'Consumer', 'TSLA': 'Consumer', 'META': 'Consumer', 'NFLX': 'Consumer',
    'KO': 'Consumer', 'PEP': 'Consumer', 'WMT': 'Consumer', 'COST': 'Consumer',
    'MCD': 'Consumer', 'NKE': 'Consumer', 'SBUX': 'Consumer', 'DIS': 'Consumer',
    'PG': 'Consumer', 'HD': 'Consumer', 'LOW': 'Consumer', 'TGT': 'Consumer',
    'EL': 'Consumer', 'CL': 'Consumer', 'OR.PA': 'Consumer', 'LVMH': 'Consumer',
    
    // Finance
    'GGAL': 'Finance', 'BMA': 'Finance', 'BPI': 'Finance', 'V': 'Finance', 
    'MA': 'Finance', 'JPM': 'Finance', 'BAC': 'Finance', 'WFC': 'Finance',
    'C': 'Finance', 'GS': 'Finance', 'MS': 'Finance', 'BRK-B': 'Finance',
    'BRK.B': 'Finance', 'AXP': 'Finance', 'PYPL': 'Finance', 'BLK': 'Finance',
    'HSBC': 'Finance', 'RY': 'Finance', 'TD': 'Finance', 'SAN': 'Finance',
    'SUPV': 'Finance', 'BBAR': 'Finance',
    
    // Energy & Materials
    'YPF': 'Energy', 'PAMP': 'Energy', 'XOM': 'Energy', 'CVX': 'Energy',
    'SHEL': 'Energy', 'TTE': 'Energy', 'BP': 'Energy', 'SLB': 'Energy',
    'COP': 'Energy', 'VIST': 'Energy', 'TGS': 'Energy',
    'ALUA': 'Materials', 'TXAR': 'Materials', 'GOLD': 'Materials', 'NEM': 'Materials',
    'FCX': 'Materials', 'VALE': 'Materials', 'RIO': 'Materials', 'BHP': 'Materials',
    'LIN': 'Materials', 'SHW': 'Materials', 'APD': 'Materials',
    
    // Healthcare
    'JNJ': 'Healthcare', 'UNH': 'Healthcare', 'PFE': 'Healthcare', 'ABBV': 'Healthcare',
    'MRK': 'Healthcare', 'LLY': 'Healthcare', 'BMY': 'Healthcare', 'AMGN': 'Healthcare',
    'GILD': 'Healthcare', 'ISRG': 'Healthcare', 'VRTX': 'Healthcare', 'REGN': 'Healthcare',
    
    // Industrials & Others
    'BA': 'Industrials', 'GE': 'Industrials', 'HON': 'Industrials', 'LMT': 'Industrials',
    'CAT': 'Industrials', 'UPS': 'Industrials', 'FDX': 'Industrials', 'DE': 'Industrials',
    'MMM': 'Industrials', 'RTX': 'Industrials', 'SPGI': 'Finance',
    
    // Crypto
    'BTC': 'Crypto', 'ETH': 'Crypto', 'USDT': 'Crypto', 'USDC': 'Crypto',
    'BNB': 'Crypto', 'SOL': 'Crypto', 'ADA': 'Crypto', 'XRP': 'Crypto',
    'DOT': 'Crypto', 'MATIC': 'Crypto', 'LINK': 'Crypto', 'AVAX': 'Crypto',
};

export function getAssetSector(symbol: string, type: string): Sector {
    if (symbol === 'CASH' || symbol === 'Liquidez') return 'Fiat';
    if (type === 'CRYPTO') return 'Crypto';
    
    // Clean symbol (remove .BA from Merval/Cedears, handle Binance prefixes)
    let cleanSymbol = symbol.split('.')[0].split(':')[1] || symbol.split('.')[0];
    cleanSymbol = cleanSymbol.toUpperCase();
    
    // Direct map
    if (SECTOR_MAP[cleanSymbol]) return SECTOR_MAP[cleanSymbol];

    // Common partial matches or derived logic
    if (cleanSymbol.endsWith('ARS') || cleanSymbol.endsWith('USD')) return 'Fiat';
    if (cleanSymbol.startsWith('X') && cleanSymbol.length <= 4) return 'Materials'; // Gold/Silver etc
    
    return 'Others';
}

export function isHardCurrency(symbol: string, type: string): boolean {
    // Assets that are considered "Hard Currency" or store of value in USD/Equivalent
    if (type === 'CRYPTO') return true;
    if (type === 'STOCK') return true; // Most stocks in the app seem to be USD denominated or Cedears (USD linked)
    if (symbol === 'CASH') return true; // Internal CASH is normalized to USD in processPortfolio
    
    // Add specific checks if needed
    return true;
}

export function getCurrencyExposure(symbol: string, type: string, assetCurrency: string): 'Hard' | 'Local' {
    if (assetCurrency === 'ARS' && (symbol === 'CASH' || symbol === 'Liquidez')) {
        return 'Local';
    }
    
    // If it's a Stock, even if bought in ARS (Cedear), it's Hard Currency linked.
    // If it's Crypto, it's Hard Currency.
    // Only ARS Liquidity is "Local".
    
    return 'Hard';
}
