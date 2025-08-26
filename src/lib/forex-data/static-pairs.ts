import { ForexPair } from '@/types/forex'

export function getStaticPairs(): ForexPair[] {
  return [
    // Major Pairs
    { symbol: 'EUR/USD', name: 'یورو/دلار آمریکا', category: 'major' },
    { symbol: 'GBP/USD', name: 'پوند انگلیس/دلار آمریکا', category: 'major' },
    { symbol: 'USD/JPY', name: 'دلار آمریکا/ین ژاپن', category: 'major' },
    { symbol: 'USD/CHF', name: 'دلار آمریکا/فرانک سوئیس', category: 'major' },
    { symbol: 'AUD/USD', name: 'دلار استرالیا/دلار آمریکا', category: 'major' },
    { symbol: 'USD/CAD', name: 'دلار آمریکا/دلار کانادا', category: 'major' },
    { symbol: 'NZD/USD', name: 'دلار زلاند نو/دلار آمریکا', category: 'major' },

    // Minor Pairs (Cross Currencies)
    { symbol: 'EUR/GBP', name: 'یورو/پوند انگلیس', category: 'minor' },
    { symbol: 'EUR/CHF', name: 'یورو/فرانک سوئیس', category: 'minor' },
    { symbol: 'EUR/JPY', name: 'یورو/ین ژاپن', category: 'minor' },
    { symbol: 'GBP/JPY', name: 'پوند انگلیس/ین ژاپن', category: 'minor' },
    { symbol: 'GBP/CHF', name: 'پوند انگلیس/فرانک سوئیس', category: 'minor' },
    { symbol: 'CHF/JPY', name: 'فرانک سوئیس/ین ژاپن', category: 'minor' },
    { symbol: 'AUD/JPY', name: 'دلار استرالیا/ین ژاپن', category: 'minor' },
    { symbol: 'CAD/JPY', name: 'دلار کانادا/ین ژاپن', category: 'minor' },
    { symbol: 'EUR/AUD', name: 'یورو/دلار استرالیا', category: 'minor' },
    { symbol: 'EUR/CAD', name: 'یورو/دلار کانادا', category: 'minor' },
    { symbol: 'GBP/AUD', name: 'پوند انگلیس/دلار استرالیا', category: 'minor' },
    { symbol: 'GBP/CAD', name: 'پوند انگلیس/دلار کانادا', category: 'minor' },

    // Exotic Pairs
    { symbol: 'USD/TRY', name: 'دلار آمریکا/لیر ترکیه', category: 'exotic' },
    { symbol: 'USD/ZAR', name: 'دلار آمریکا/رند آفریقای جنوبی', category: 'exotic' },
    { symbol: 'USD/MXN', name: 'دلار آمریکا/پزو مکزیک', category: 'exotic' },
    { symbol: 'USD/SEK', name: 'دلار آمریکا/کرون سوئد', category: 'exotic' },
    { symbol: 'USD/NOK', name: 'دلار آمریکا/کرون نروژ', category: 'exotic' },
    { symbol: 'USD/DKK', name: 'دلار آمریکا/کرون دانمارک', category: 'exotic' },
    { symbol: 'USD/PLN', name: 'دلار آمریکا/زلوتی لهستان', category: 'exotic' },
    { symbol: 'USD/HUF', name: 'دلار آمریکا/فورینت مجارستان', category: 'exotic' },
    { symbol: 'USD/CZK', name: 'دلار آمریکا/کورونا چک', category: 'exotic' },
    { symbol: 'USD/SGD', name: 'دلار آمریکا/دلار سنگاپور', category: 'exotic' },
    { symbol: 'USD/HKD', name: 'دلار آمریکا/دلار هنگ کنگ', category: 'exotic' },
    { symbol: 'EUR/TRY', name: 'یورو/لیر ترکیه', category: 'exotic' },
    { symbol: 'EUR/ZAR', name: 'یورو/رند آفریقای جنوبی', category: 'exotic' },
    { symbol: 'EUR/SEK', name: 'یورو/کرون سوئد', category: 'exotic' },
    { symbol: 'EUR/NOK', name: 'یورو/کرون نروژ', category: 'exotic' },
    { symbol: 'GBP/TRY', name: 'پوند انگلیس/لیر ترکیه', category: 'exotic' },
    { symbol: 'GBP/ZAR', name: 'پوند انگلیس/رند آفریقای جنوبی', category: 'exotic' },
  ]
}

export function searchPairs(query: string, pairs: ForexPair[]): ForexPair[] {
  const lowerQuery = query.toLowerCase()
  
  return pairs.filter(pair => 
    pair.symbol.toLowerCase().includes(lowerQuery) ||
    pair.name.toLowerCase().includes(lowerQuery)
  )
}

export function filterByCategory(category: string, pairs: ForexPair[]): ForexPair[] {
  if (category === 'all') return pairs
  return pairs.filter(pair => pair.category === category)
}