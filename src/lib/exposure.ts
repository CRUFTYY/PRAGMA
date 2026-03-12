/**
 * Exposure & Asset Classification Utilities for PRAGMA
 */

export type Sector = 'Tech' | 'Finance' | 'Energy' | 'Consumer' | 'Crypto' | 'Fiat' | 'Healthcare' | 'Materials' | 'Industrials' | 'Others';

export const SECTOR_MAP: Record<string, Sector> = {
    // Stocks - US
    'AAPL': 'Tech',
    'MSFT': 'Tech',
    'GOOGL': 'Tech',
    'AMZN': 'Consumer',
    'TSLA': 'Consumer',
    'NVDA': 'Tech',
    'META': 'Tech',
    'NFLX': 'Tech',
    'AMD': 'Tech',
    'INTC': 'Tech',
    
    // Stocks - AR (Common Cedears/Merval)
    'GGAL': 'Finance',
    'BMA': 'Finance',
    'BMA.BA': 'Finance',
    'YPF': 'Energy',
    'YPFD.BA': 'Energy',
    'PAMP': 'Energy',
    'PAMP.BA': 'Energy',
    'ALUA': 'Materials',
    'ALUA.BA': 'Materials',
    'TXAR': 'Materials',
    'TXAR.BA': 'Materials',
    'MELI': 'Tech',
    'KO': 'Consumer', // Coca Cola
    'WMT': 'Consumer',
    'DIS': 'Consumer',
    'V': 'Finance',
    'MA': 'Finance',
    
    // Crypto
    'BTC': 'Crypto',
    'ETH': 'Crypto',
    'USDT': 'Crypto',
    'USDC': 'Crypto',
    'BNB': 'Crypto',
    'SOL': 'Crypto',
};

export function getAssetSector(symbol: string, type: string): Sector {
    if (symbol === 'CASH' || symbol === 'Liquidez') return 'Fiat';
    if (type === 'CRYPTO') return 'Crypto';
    
    // Clean symbol (e.g., remove .BA from Merval stocks if present)
    const cleanSymbol = symbol.split('.')[0].toUpperCase();
    return SECTOR_MAP[cleanSymbol] || 'Others';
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
