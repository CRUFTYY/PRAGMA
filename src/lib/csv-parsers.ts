import Papa from 'papaparse';

export type ParsedTransaction = {
    date: string;
    symbol: string;
    type: 'BUY' | 'SELL' | 'DIVIDEND' | 'DEPOSIT' | 'WITHDRAWAL';
    quantity: number;
    price: number;
    currency: string;
    notes?: string;
    originalSource: string; // 'Binance', 'IBKR', 'Manual'
};

export type ParseResult = {
    data: ParsedTransaction[];
    errors: string[];
};

// Generic Template Headers: DATE, SYMBOL, TYPE, QUANTITY, PRICE, CURRENCY, NOTES
const GENERIC_HEADERS = ['DATE', 'SYMBOL', 'TYPE', 'QUANTITY', 'PRICE', 'CURRENCY', 'NOTES'];

export async function parseCSV(file: File): Promise<ParseResult> {
    return new Promise((resolve) => {
        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
                const data: ParsedTransaction[] = [];
                const errors: string[] = [];

                if (results.errors.length > 0) {
                    results.errors.forEach(e => errors.push(`Line ${e.row}: ${e.message}`));
                }

                results.data.forEach((row: any, index) => {
                    // Basic validation for Generic Template
                    // Detect if it matches generic structure
                    // For now, we assume Generic Template if they use this uploaded

                    // Logic to detect broker can be added here
                    // if (row['User_ID']) -> Binance
                    // if (row['ClientAccountID']) -> IBKR

                    // Mapping Generic Template
                    try {
                        const type = row['TYPE']?.toUpperCase();
                        if (!['BUY', 'SELL', 'DIVIDEND', 'DEPOSIT', 'WITHDRAWAL'].includes(type)) {
                            // Skip invalid types or mark error? For now skip
                            return;
                        }

                        data.push({
                            date: row['DATE'] || new Date().toISOString(),
                            symbol: row['SYMBOL']?.toUpperCase() || 'UNKNOWN',
                            type: type as any,
                            quantity: parseFloat(row['QUANTITY'] || '0'),
                            price: parseFloat(row['PRICE'] || '0'),
                            currency: row['CURRENCY']?.toUpperCase() || 'USD',
                            notes: row['NOTES'] || '',
                            originalSource: 'Manual_CSV'
                        });
                    } catch (err) {
                        errors.push(`Row ${index + 2}: Invalid data format`);
                    }
                });

                resolve({ data, errors });
            },
            error: (error) => {
                resolve({ data: [], errors: [error.message] });
            }
        });
    });
}
