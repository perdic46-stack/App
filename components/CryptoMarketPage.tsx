import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, TrendingDown, Globe, Search, Star, MoreHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Coin {
    id: string;
    rank: number;
    name: string;
    symbol: string;
    price: number;
    change24h: number;
    marketCap: string;
    volume24h: string;
    icon: string;
}

// Mock initial data
const initialCoins: Coin[] = [
    { id: 'btc', rank: 1, name: 'Bitcoin', symbol: 'BTC', price: 67450.25, change24h: 2.45, marketCap: '$1.32T', volume24h: '$42.8B', icon: 'https://assets.coingecko.com/coins/images/1/standard/bitcoin.png' },
    { id: 'eth', rank: 2, name: 'Ethereum', symbol: 'ETH', price: 3512.80, change24h: 1.85, marketCap: '$422.5B', volume24h: '$18.2B', icon: 'https://assets.coingecko.com/coins/images/279/standard/ethereum.png' },
    { id: 'usdt', rank: 3, name: 'Tether', symbol: 'USDT', price: 1.00, change24h: 0.01, marketCap: '$112.0B', volume24h: '$54.1B', icon: 'https://assets.coingecko.com/coins/images/325/standard/Tether.png' },
    { id: 'bnb', rank: 4, name: 'BNB', symbol: 'BNB', price: 598.40, change24h: -0.45, marketCap: '$87.4B', volume24h: '$1.8B', icon: 'https://assets.coingecko.com/coins/images/825/standard/bnb-icon2_2x.png' },
    { id: 'sol', rank: 5, name: 'Solana', symbol: 'SOL', price: 148.20, change24h: 5.21, marketCap: '$68.5B', volume24h: '$3.2B', icon: 'https://assets.coingecko.com/coins/images/4128/standard/solana.png' },
    { id: 'xrp', rank: 6, name: 'XRP', symbol: 'XRP', price: 0.52, change24h: -1.20, marketCap: '$28.9B', volume24h: '$1.1B', icon: 'https://assets.coingecko.com/coins/images/44/standard/xrp-symbol-white-128.png' },
    { id: 'doge', rank: 7, name: 'Dogecoin', symbol: 'DOGE', price: 0.12, change24h: 3.15, marketCap: '$17.8B', volume24h: '$980M', icon: 'https://assets.coingecko.com/coins/images/5/standard/dogecoin.png' },
    { id: 'ada', rank: 8, name: 'Cardano', symbol: 'ADA', price: 0.45, change24h: 0.85, marketCap: '$16.1B', volume24h: '$450M', icon: 'https://assets.coingecko.com/coins/images/975/standard/cardano.png' },
];

export function CryptoMarketPage() {
    const [coins, setCoins] = useState<Coin[]>(initialCoins);
    const [searchTerm, setSearchTerm] = useState('');

    // Simulation of live ticks
    useEffect(() => {
        const interval = setInterval(() => {
            setCoins(prevCoins => prevCoins.map(coin => {
                // Don't change stablecoins much
                if (coin.symbol === 'USDT' || coin.symbol === 'USDC') {
                     return {
                        ...coin,
                        price: 1.00 + (Math.random() - 0.5) * 0.001
                    };
                }
                // Random small fluctuation
                const fluctuation = (Math.random() - 0.5) * (coin.price * 0.002);
                const newPrice = coin.price + fluctuation;
                // Slightly adjust 24h change based on the fluctuation
                const newChange = coin.change24h + (fluctuation / coin.price) * 100;
                
                return {
                    ...coin,
                    price: newPrice,
                    change24h: newChange
                };
            }));
        }, 3000);

        return () => clearInterval(interval);
    }, []);

    const filteredCoins = coins.filter(coin => 
        coin.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        coin.symbol.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="min-h-full w-full p-6 md:p-10 text-white flex flex-col overflow-hidden">
             <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
                        <Globe className="w-8 h-8 text-emerald-500" />
                        Mercado Cripto
                    </h1>
                    <p className="text-neutral-400 mt-1">Visão geral global em tempo real</p>
                </div>
                
                {/* Global Stats */}
                <div className="flex gap-6 bg-neutral-900/50 border border-white/5 px-6 py-3 rounded-full backdrop-blur-md overflow-x-auto">
                    <div className="flex flex-col">
                        <span className="text-xs text-neutral-500 uppercase font-medium">Cap. Global</span>
                        <span className="text-sm font-bold text-emerald-400">$2.41T <TrendingUp className="w-3 h-3 inline ml-0.5" /></span>
                    </div>
                     <div className="flex flex-col border-l border-white/10 pl-6">
                        <span className="text-xs text-neutral-500 uppercase font-medium">Volume 24h</span>
                        <span className="text-sm font-bold text-white">$84.5B</span>
                    </div>
                     <div className="flex flex-col border-l border-white/10 pl-6">
                        <span className="text-xs text-neutral-500 uppercase font-medium">Dominância BTC</span>
                        <span className="text-sm font-bold text-emerald-400">54.8%</span>
                    </div>
                </div>
            </div>

            {/* Search and Filters */}
            <div className="mb-6 relative max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-500" />
                <input 
                    type="text"
                    placeholder="Buscar moeda..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-neutral-900/50 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-white placeholder:text-neutral-600 focus:outline-none focus:border-emerald-500/50 transition-colors"
                />
            </div>

            {/* Table */}
            <div className="bg-neutral-900/30 border border-white/5 rounded-3xl overflow-hidden backdrop-blur-md flex-1">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-white/5 bg-black/20 text-left">
                                <th className="py-4 px-6 text-xs font-medium text-neutral-500 uppercase tracking-wider w-16">#</th>
                                <th className="py-4 px-6 text-xs font-medium text-neutral-500 uppercase tracking-wider">Nome</th>
                                <th className="py-4 px-6 text-xs font-medium text-neutral-500 uppercase tracking-wider text-right">Preço</th>
                                <th className="py-4 px-6 text-xs font-medium text-neutral-500 uppercase tracking-wider text-right">24h %</th>
                                <th className="py-4 px-6 text-xs font-medium text-neutral-500 uppercase tracking-wider text-right hidden md:table-cell">Cap. Mercado</th>
                                <th className="py-4 px-6 text-xs font-medium text-neutral-500 uppercase tracking-wider text-right hidden lg:table-cell">Volume (24h)</th>
                                <th className="py-4 px-6 w-10"></th>
                            </tr>
                        </thead>
                        <tbody>
                            <AnimatePresence>
                                {filteredCoins.map((coin) => (
                                    <motion.tr 
                                        key={coin.id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="border-b border-white/5 hover:bg-white/[0.02] transition-colors group"
                                    >
                                        <td className="py-4 px-6 text-sm text-neutral-500">{coin.rank}</td>
                                        <td className="py-4 px-6">
                                            <div className="flex items-center gap-3">
                                                <img src={coin.icon} alt={coin.name} className="w-8 h-8 rounded-full" />
                                                <div className="flex flex-col">
                                                    <span className="font-medium text-white">{coin.name}</span>
                                                    <span className="text-xs text-neutral-500 uppercase">{coin.symbol}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-4 px-6 text-right font-mono font-medium">
                                            ${coin.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: coin.price < 1 ? 4 : 2 })}
                                        </td>
                                        <td className="py-4 px-6 text-right">
                                            <div className={cn(
                                                "inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium",
                                                coin.change24h >= 0 ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
                                            )}>
                                                {coin.change24h >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                                                {Math.abs(coin.change24h).toFixed(2)}%
                                            </div>
                                        </td>
                                        <td className="py-4 px-6 text-right text-neutral-400 hidden md:table-cell">{coin.marketCap}</td>
                                        <td className="py-4 px-6 text-right text-neutral-400 hidden lg:table-cell">{coin.volume24h}</td>
                                        <td className="py-4 px-6 text-right">
                                             <button className="text-neutral-600 hover:text-white transition-colors p-1">
                                                <MoreHorizontal className="w-5 h-5" />
                                            </button>
                                        </td>
                                    </motion.tr>
                                ))}
                            </AnimatePresence>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}