"use client";

import {ReactNode, useEffect, useMemo, useState} from "react";
import {WalletAdapterNetwork} from "@solana/wallet-adapter-base";
import {clusterApiUrl} from "@solana/web3.js";
import {PhantomWalletAdapter, SolflareWalletAdapter} from "@solana/wallet-adapter-wallets";
import {ConnectionProvider, WalletProvider} from "@solana/wallet-adapter-react";
import {WalletModalProvider, WalletMultiButton} from "@solana/wallet-adapter-react-ui";
import "@solana/wallet-adapter-react-ui/styles.css";
import Link from "next/link";

function WalletButtonWrapper() {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return null; // avoid rendering mismatched server HTML
    }

    return <WalletMultiButton style={{background: "#123456"}} />;
}

const AppWalletProvider = ({children}: {children: ReactNode}) => {
    const network = WalletAdapterNetwork.Devnet;
    const endpoint = useMemo(() => clusterApiUrl(network), [network]);

    const wallets = useMemo(() => [
            new PhantomWalletAdapter(),
            new SolflareWalletAdapter(),
        ],
        [network]);
    return(
        <ConnectionProvider endpoint={endpoint}>
            <WalletProvider wallets={wallets} autoConnect={true}>
                <WalletModalProvider>
                    <header className="bg-white shadow-md sticky top-0">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                            <div className="flex justify-between items-center h-16">
                                {/* Logo (text) */}
                                <div>
                                    {""}
                                </div>

                                {/* Wallet button */}
                                <WalletButtonWrapper />
                            </div>
                        </div>
                    </header>
                    {children}
                </WalletModalProvider>
            </WalletProvider>
        </ConnectionProvider>
    )
}

export default AppWalletProvider;
