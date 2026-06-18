import { h } from 'preact';
import ModalLayout from './ModalLayout.js';
import type { OfflineReport } from '../../types.js';

export default function OfflineModal({ data }: { data: OfflineReport }) {
    if (!data) return null;
    return (
        <ModalLayout title="游历归来" titleClass="text-spirit" showDefaultClose>
            <p className="text-xs text-gray-500 mb-2 mt-1 text-center">
                道友此次云游历练共计 <span className="font-bold text-stone">
                    {data.sec < 3600 ? `${Math.floor(data.sec / 60)}分钟` : data.sec < 86400 ? `${Math.floor(data.sec / 3600)}小时` : `${Math.floor(data.sec / 86400)}天`}
                </span>
                <br/><span className="text-[10px] text-danger opacity-80 mt-1 block">（注：云游期间修为获取率将衰减至 20%）</span>
            </p>
            <div className="bg-paper border border-borderC rounded-md p-3 space-y-2 text-sm w-full">
                <div className="flex justify-between border-b border-dashed border-borderC pb-1"><span>修为精进</span><span className="text-spirit font-bold">+{Math.floor(data.exp)}</span></div>
                <div className="flex justify-between border-b border-dashed border-borderC pb-1"><span>感悟灵石</span><span className="text-stone font-bold">+{data.stones}</span></div>
                <div className="flex justify-between"><span>灵草成熟</span><span className="text-danger font-bold">{data.harvested} 株</span></div>
            </div>
        </ModalLayout>
    );
}