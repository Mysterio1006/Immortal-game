import { h } from 'preact';
import { useGameStore } from '../store.js';

import { WanderingSetupModal, WanderingResultModal } from './modals/WanderingModals.js';
import PlantModal from './modals/PlantModal.js';
import TempBagModal from './modals/TempBagModal.js';
import TradeModal from './modals/TradeModal.js';
import AlchemyModal from './modals/AlchemyModal.js';
import ConsumeModal from './modals/ConsumeModal.js';

// 🌟 这里引入分离完毕的五个弹窗
import UnlockModal from './modals/UnlockModal.js';
import WishlistModal from './modals/WishlistModal.js';
import OfflineModal from './modals/OfflineModal.js';
import BuyTokensModal from './modals/BuyTokensModal.js';
import ExchangeCurrencyModal from './modals/ExchangeCurrencyModal.js';

export default function Modals() {
    const s = useGameStore();
    const { modal, modalData } = s.ui;

    if (!modal || modal === 'GACHA_RESULT') return null;

    const renderModalContent = () => {
        switch (modal) {
            case 'WANDERING_SETUP': return <WanderingSetupModal data={modalData as any} />;
            case 'WANDERING_RESULT': return <WanderingResultModal data={modalData as any} />;
            case 'PLANT': return <PlantModal data={modalData as any} />;
            case 'TEMP_BAG': return <TempBagModal />;
            case 'TRADE': return <TradeModal data={modalData as any} />;
            case 'ALCHEMY_CRAFT': return <AlchemyModal data={modalData as any} />;
            case 'CONSUME': return <ConsumeModal />;
            case 'UNLOCK': return <UnlockModal />;
            case 'WISHLIST': return <WishlistModal />;
            case 'OFFLINE': return <OfflineModal data={modalData as any} />;
            case 'BUY_TOKENS': return <BuyTokensModal />;
            case 'EXCHANGE_CURRENCY': return <ExchangeCurrencyModal data={modalData as any} />;
            default: return null;
        }
    };

    return (
        <div className="fixed inset-0 bg-[#3a2a21]/50 backdrop-blur-[2px] z-[5000] flex items-center justify-center p-6" onClick={s.closeModal}>
            <div className="bg-card w-full max-w-[320px] max-h-[90%] flex flex-col p-5 rounded-xl border border-borderC shadow-2xl animate-[popIn_0.2s_ease-out] relative overflow-hidden" onClick={e => e.stopPropagation()}>
                {renderModalContent()}
            </div>
        </div>
    );
}