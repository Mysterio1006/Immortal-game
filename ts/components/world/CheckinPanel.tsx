import { h } from 'preact';
import { useGameStore } from '../../store.js';
import WorldHeader from './WorldHeader.js';
import { CHECKIN_REWARDS } from '../../config.js';

export default function CheckinPanel({ onBack }: { onBack: () => void }) {
    const s = useGameStore();

    const gameMonth = Math.floor((s.timeSecs || 0) / (86400 * 30));
    const gameDay = Math.floor(((s.timeSecs || 0) % (86400 * 30)) / 86400) + 1; 
    const isNewMonth = s.checkIn?.lastMonth !== gameMonth.toString();
    const checkedDays = isNewMonth ? 0 : (s.checkIn?.checkedDays || 0);

    const missedDays = Math.max(0, gameDay - 1 - checkedDays);
    const canCheckIn = checkedDays < gameDay;

    let btnText = "今日已无缺漏，静待明日";
    if (canCheckIn) {
        if (missedDays > 0) btnText = `一键补签并签到 (补 ${missedDays} 天)`;
        else btnText = "今日签到";
    }

    return (
        <div className="bg-card p-4 rounded-xl border border-borderC shadow-sm flex flex-col flex-1 min-h-0 animate-[fadeIn_0.2s]">
            <WorldHeader title="月度签到" onBack={onBack} />
            <div className="flex-1 overflow-y-auto pr-1 min-h-0 flex flex-col relative">
                
                <div className="bg-paper border border-[#e5decb] py-3 text-center rounded text-[13px] text-gray-500 font-bold mb-3 flex-shrink-0">
                    本月已签 <span className="text-[#3e332a] text-sm">{checkedDays}</span> 天，漏签 <span className="text-danger text-sm">{missedDays}</span> 天
                </div>

                <div className="grid grid-cols-5 gap-1.5 mb-2 content-start pb-2">
                    {CHECKIN_REWARDS.map((reward, i) => {
                        const dayNum = i + 1;
                        const isClaimed = dayNum <= checkedDays;
                        const isMissed = !isClaimed && dayNum < gameDay;
                        const isToday = dayNum === gameDay;
                        const isFuture = dayNum > gameDay;

                        let borderClass = 'border-[#e6dfcc] bg-paper text-[#847565]'; 
                        if (isClaimed) borderClass = 'border-[#c5bca5] bg-[#e6dac6]/50'; 
                        else if (isMissed) borderClass = 'border-danger/30 bg-danger/5'; 
                        else if (isToday) borderClass = 'border-[#2d5a6b] bg-card shadow-[0_0_5px_rgba(45,90,107,0.3)] ring-1 ring-[#2d5a6b]'; 

                        return (
                            <div key={i} className={`flex flex-col items-center justify-center p-2 border rounded transition-all relative overflow-hidden ${borderClass} ${isFuture ? 'opacity-60' : ''}`}>
                                {isClaimed && (
                                    <div className="absolute inset-0 bg-[#3a5b3f]/10 flex items-center justify-center pointer-events-none">
                                        <span className="text-[28px] text-[#3a5b3f]/30 font-bold -rotate-12">✓</span>
                                    </div>
                                )}
                                {isMissed && (
                                    <div className="absolute top-0 right-0 bg-danger/10 text-danger text-[9px] px-1 rounded-bl leading-none py-0.5">补</div>
                                )}
                                <span className={`text-[10px] ${isMissed ? 'text-danger/70' : 'text-gray-400'} mb-0.5 z-10`}>第{dayNum}天</span>
                                <span className={`text-[12px] font-bold ${reward.type === 'stones' ? 'text-stone' : 'text-spirit'} ${isClaimed ? 'opacity-70' : ''} z-10`}>
                                    {reward.val}{reward.type === 'stones' ? '石' : '令'}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="flex-shrink-0 pt-3 mt-1 border-t border-dashed border-borderC">
                <button 
                    className={`btn py-3 text-[14px] tracking-[1px] shadow-sm w-full ${canCheckIn ? 'btn-blue' : 'bg-[#e5decb] text-[#a49784]'}`} 
                    disabled={!canCheckIn}
                    onClick={() => s.doCheckIn()}
                >
                    {btnText}
                </button>
            </div>
        </div>
    );
}