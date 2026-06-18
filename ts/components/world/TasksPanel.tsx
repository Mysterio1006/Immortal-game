import { h } from 'preact';
import { useState } from 'preact/hooks';
import { useGameStore } from '../../store.js';
import { DAILY_TASKS, WEEKLY_TASKS, OBJECTIVE_TASKS, ACTIVITY_REWARDS } from '../../config.js';
import WorldHeader from './WorldHeader.js';

type TaskTab = 'daily' | 'weekly' | 'obj';

export default function TasksPanel({ onBack }: { onBack: () => void }) {
    const s = useGameStore();
    const [taskTab, setTaskTab] = useState<TaskTab>('daily');

    const dAct = s.tasks?.dailyActivity || 0;
    const wAct = s.tasks?.weeklyActivity || 0;

    const nextDailyIdx = ACTIVITY_REWARDS.daily.findIndex((_, i) => !(s.tasks?.dailyClaimed || []).includes(i));
    const currentDailyReward = nextDailyIdx >= 0 ? ACTIVITY_REWARDS.daily[nextDailyIdx] : null;

    const nextWeeklyIdx = ACTIVITY_REWARDS.weekly.findIndex((_, i) => !(s.tasks?.weeklyClaimed || []).includes(i));
    const currentWeeklyReward = nextWeeklyIdx >= 0 ? ACTIVITY_REWARDS.weekly[nextWeeklyIdx] : null;

    return (
        <div className="bg-card p-4 rounded-xl border border-borderC shadow-sm flex flex-col flex-1 min-h-0 animate-[fadeIn_0.2s]">
            <WorldHeader title="修仙课业" onBack={onBack} />
            <div className="flex justify-around border-b border-borderC mb-3 flex-shrink-0">
                <div className={`nav-tab !py-2 !text-sm ${taskTab === 'daily' ? '!text-main !border-btnBg border-b-2 font-bold' : ''}`} onClick={() => setTaskTab('daily')}>日课</div>
                <div className={`nav-tab !py-2 !text-sm ${taskTab === 'weekly' ? '!text-main !border-btnBg border-b-2 font-bold' : ''}`} onClick={() => setTaskTab('weekly')}>周课</div>
                <div className={`nav-tab !py-2 !text-sm ${taskTab === 'obj' ? '!text-main !border-btnBg border-b-2 font-bold' : ''}`} onClick={() => setTaskTab('obj')}>修行目标</div>
            </div>

            {taskTab === 'daily' && (
                <div className="bg-card border border-dashed border-[#d8cebc] p-3 rounded-lg mb-3 flex items-center justify-between shadow-sm flex-shrink-0">
                    <div>
                        <div className="text-[14px] font-bold text-[#3e332a]">今日活跃度 <span className="text-danger text-lg">{dAct}</span> <span className="text-gray-400 text-xs">/ 100</span></div>
                        <div className="text-[11px] text-gray-500 mt-1">
                            {currentDailyReward ? `下一里程碑: ${currentDailyReward.req}活跃，奖 ${currentDailyReward.stones ? currentDailyReward.stones+'石 ' : ''}${currentDailyReward.tokens ? currentDailyReward.tokens+'令' : ''}` : '今日里程碑奖励已全部领完'}
                        </div>
                    </div>
                    <button 
                        className={`btn !w-auto px-4 !py-1.5 text-xs shadow-sm flex-shrink-0 ${currentDailyReward && dAct >= currentDailyReward.req ? 'btn-blue' : 'bg-[#e5decb] text-[#847565]'}`} 
                        disabled={!currentDailyReward || dAct < currentDailyReward.req} 
                        onClick={() => currentDailyReward && s.claimTask('daily_reward', nextDailyIdx.toString())}
                    >
                        领取奖励
                    </button>
                </div>
            )}

            {taskTab === 'weekly' && (
                <div className="bg-card border border-dashed border-[#d8cebc] p-3 rounded-lg mb-3 flex items-center justify-between shadow-sm flex-shrink-0">
                    <div>
                        <div className="text-[14px] font-bold text-[#3e332a]">本周活跃度 <span className="text-danger text-lg">{wAct}</span> <span className="text-gray-400 text-xs">/ 1000</span></div>
                        <div className="text-[11px] text-gray-500 mt-1">
                            {currentWeeklyReward ? `下一里程碑: ${currentWeeklyReward.req}活跃，奖 ${currentWeeklyReward.stones ? currentWeeklyReward.stones+'石 ' : ''}${currentWeeklyReward.tokens ? currentWeeklyReward.tokens+'令' : ''}` : '本周里程碑奖励已全部领完'}
                        </div>
                    </div>
                    <button 
                        className={`btn !w-auto px-4 !py-1.5 text-xs shadow-sm flex-shrink-0 ${currentWeeklyReward && wAct >= currentWeeklyReward.req ? 'btn-blue' : 'bg-[#e5decb] text-[#847565]'}`} 
                        disabled={!currentWeeklyReward || wAct < currentWeeklyReward.req} 
                        onClick={() => currentWeeklyReward && s.claimTask('weekly_reward', nextWeeklyIdx.toString())}
                    >
                        领取奖励
                    </button>
                </div>
            )}

            <div className="flex-1 overflow-y-auto pr-1 min-h-0 space-y-2">
                {taskTab === 'daily' && DAILY_TASKS.map(t => {
                    const progress = s.stats?.daily?.[t.type as keyof typeof s.stats.daily] ?? 0;
                    const isDone = progress >= t.target;
                    const isClaimed = (s.tasks?.dailyTaskClaimed || []).includes(t.id);
                    return (
                        <div key={t.id} className="bg-paper border border-borderC rounded p-2.5 flex justify-between items-center">
                            <div>
                                <div className="font-bold text-sm text-[#3e332a] mb-0.5">{t.desc} <span className="text-xs text-blue">({Math.min(t.target, progress)}/{t.target})</span></div>
                                <div className="text-[11px] text-mortal">活跃度 +{t.activity}</div>
                            </div>
                            {isClaimed ? <span className="text-xs text-gray-400 font-bold">已完成</span> :
                                <button className={`btn !w-16 !py-1 text-xs ${isDone ? 'btn-green' : 'btn-cave border-borderC'}`} disabled={!isDone} onClick={() => s.claimTask('daily', t.id)}>领取</button>}
                        </div>
                    );
                })}
                {taskTab === 'weekly' && WEEKLY_TASKS.map(t => {
                    const progress = s.stats?.weekly?.[t.type as keyof typeof s.stats.weekly] ?? 0;
                    const isDone = progress >= t.target;
                    const isClaimed = (s.tasks?.weeklyTaskClaimed || []).includes(t.id);
                    return (
                        <div key={t.id} className="bg-paper border border-borderC rounded p-2.5 flex justify-between items-center">
                            <div>
                                <div className="font-bold text-sm text-[#3e332a] mb-0.5">{t.desc} <span className="text-xs text-spirit">({Math.min(t.target, progress)}/{t.target})</span></div>
                                <div className="text-[11px] text-mortal">活跃度 +{t.activity}</div>
                            </div>
                            {isClaimed ? <span className="text-xs text-gray-400 font-bold">已完成</span> :
                                <button className={`btn !w-16 !py-1 text-xs ${isDone ? 'btn-green' : 'btn-cave border-borderC'}`} disabled={!isDone} onClick={() => s.claimTask('weekly', t.id)}>领取</button>}
                        </div>
                    );
                })}
                {taskTab === 'obj' && OBJECTIVE_TASKS.map(t => {
                    let progress = 0;
                    if (t.type === 'realm') progress = s.realm;
                    else if (t.type === 'fields') progress = s.maxFields;
                    else if (t.type === 'harvested') progress = s.stats?.total?.harvested ?? 0;
                    else if (t.type === 'gacha') progress = s.stats?.total?.gacha ?? 0;
                    else if (t.type === 'stonesSpent') progress = s.stats?.total?.stonesSpent ?? 0;
                    else if (t.type === 'orders') progress = s.stats?.total?.orders ?? 0;
                    else if (t.type === 'wandering') progress = s.stats?.total?.wandering ?? 0;

                    const isDone = progress >= t.target;
                    const isClaimed = (s.tasks?.objClaimed || []).includes(t.id);
                    return (
                        <div key={t.id} className="bg-paper border border-borderC rounded p-2.5 flex justify-between items-center">
                            <div className="flex-1 min-w-0 pr-2">
                                <div className="font-bold text-sm text-[#3e332a] mb-0.5 truncate">{t.desc} <span className="text-xs text-stone">({Math.min(t.target, progress)}/{t.target})</span></div>
                                <div className="text-[11px] text-danger truncate">奖励: {t.tokens ? `${t.tokens}造化令` : ''} {t.stones ? `${t.stones}仙石` : ''}</div>
                            </div>
                            {isClaimed ? <span className="text-xs text-gray-400 font-bold flex-shrink-0">已领悟</span> :
                                <button className={`btn !w-16 !py-1 text-xs flex-shrink-0 ${isDone ? 'btn-blue' : 'btn-cave border-borderC'}`} disabled={!isDone} onClick={() => s.claimTask('obj', t.id)}>领取</button>}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}