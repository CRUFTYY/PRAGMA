import { TradingJournalView } from '@/components/dashboard/trading/trading-journal-view'
import { MOCK_TRADING_DEMO } from '../_mock-trading'

export const metadata = { title: 'Diario de Trading · PRAGMA' }

export default function MockTradingPage() {
    return <TradingJournalView demo={MOCK_TRADING_DEMO} />
}
