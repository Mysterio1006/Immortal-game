import { h, Fragment } from 'preact';
import { useState, useRef, useEffect } from 'preact/hooks';
import { useGameStore } from '../store.js';
import { PLANT_DEFS } from '../config.js';

export default function Field() {
    const s = useGameStore();
    const [page, setPage] = useState(0);
    const [selection, setSelection] = useState<number[]>([]);
    const isDragging = useRef(false);

    useEffect(() => {
        const handleMove = (e: PointerEvent) => {
            if (!isDragging.current) return;
            const el = document.elementFromPoint(e.clientX, e.clientY);
            if (el) {
                const cell = el.closest('[data-index]');
                if (cell) {
                    const idxStr = cell.getAttribute('data-index');
                    if (idxStr !== null) {
                        const i = parseInt(idxStr, 10);
                        const state = useGameStore.getState();
                        if (i < state.maxFields && !state.fields[i]) {
                            setSelection(prev => prev.includes(i) ? prev : [...prev, i]);
                        }
                    }
                }
            }
        };

        const handleUp = () => {
            if (isDragging.current) {
                isDragging.current = false;
                setSelection(prev => {
                    if (prev.length > 0) {
                        setTimeout(() => useGameStore.getState().openModal('PLANT', { indices: prev }), 50);
                    }
                    return [];
                });
            }
        };

        document.addEventListener('pointermove', handleMove);
        document.addEventListener('pointerup', handleUp);
        document.addEventListener('pointercancel', handleUp);

        return () => {
            document.removeEventListener('pointermove', handleMove);
            document.removeEventListener('pointerup', handleUp);
            document.removeEventListener('pointercancel', handleUp);
        };
    }, []);

    const maxFields = s.maxFields;
    const fields = s.fields;

    const offset = page * 32;
    const used = fields.filter(f => f !== null).length;

    const handlePointerDown = (e: h.JSX.TargetedPointerEvent<HTMLDivElement>, i: number) => {
        if (i < maxFields && !fields[i]) {
            e.preventDefault();
            isDragging.current = true;
            setSelection([i]);
            window.AppNative?.vibrate(20);
        }
    };

    const handleClick = (i: number) => {
        if (i === maxFields) {
            s.openModal('UNLOCK', null);
        } else if (i < maxFields && fields[i] && fields[i]!.timeLeft <= 0) {
            s.harvestAll();
        }
    };

    return (
        <div className="bg-card p-4 rounded-xl border border-borderC shadow-sm flex flex-col flex-1 min-h-0 animate-[fadeIn_0.3s]">
            <div className="flex justify-between items-center mb-2 flex-shrink-0">
                <h3 className="text-lg font-bold text-[#3e332a] m-0">灵田 ({used}/{maxFields})</h3>
                <div className="flex gap-2">
                    <button className="btn btn-blue w-auto px-3 py-1 text-xs shadow-md flex-shrink-0" onClick={() => {
                        const emptyCount = maxFields - used;
                        if (emptyCount === 0) s.addToast('没有空闲的灵田');
                        else s.openModal('PLANT', { indices: 'ALL' });
                    }}>一键播种</button>
                    <button className="btn btn-green w-auto px-3 py-1 text-xs shadow-md flex-shrink-0" onClick={s.harvestAll}>一键采摘</button>
                </div>
            </div>

            <p className="text-[11px] text-[#847565] mb-3 flex-shrink-0">滑动手指可连选空地播种，点击未开垦土地解锁。</p>

            <div className="grid grid-cols-4 grid-rows-[repeat(8,minmax(0,1fr))] gap-1.5 bg-paper p-1.5 rounded-lg border border-borderC touch-none flex-1 min-h-0">
                {fields.slice(offset, offset + 32).map((plot, localIdx) => {
                    const i = offset + localIdx;
                    const locked = i >= maxFields;
                    const isSel = selection.includes(i);
                    const ready = plot && plot.timeLeft <= 0;
                    const def = plot ? PLANT_DEFS.find(p => p.id === plot.plantId) : null;

                    return (
                        <div
                            key={i}
                            data-index={i}
                            onPointerDown={(e) => handlePointerDown(e, i)}
                            onClick={() => handleClick(i)}
                            className={`rounded flex flex-col items-center justify-center text-[12px] leading-tight transition-colors select-none relative overflow-hidden
                                ${locked ? 'bg-[#e6dac6] border border-[#d1c5af] text-[#a49784]' : (!plot ? 'bg-card border border-dashed border-borderC text-gray-400' : '')}
                                ${isSel ? 'shadow-[inset_0_0_0_2px_#2d5a6b] bg-[#e6f0f5] opacity-80 scale-95' : ''}
                                ${plot && !ready ? 'bg-[#f2f5f1] border border-mortal' : (ready ? 'bg-[#eaf1ea] border-2 border-mortal' : '')}`}
                        >
                            {locked && '未开垦'}
                            {!locked && !plot && '空闲'}

                            {plot && !ready && def && (
                                <Fragment>
                                    <span className={`${def.color} truncate w-full text-center px-1`}>{def.name}</span>
                                    <div className="w-4/5 h-1 bg-[#dcd1c0] rounded-full mt-1 overflow-hidden">
                                        <div className="h-full bg-mortal" style={{ width: `${((def.growthTime - plot.timeLeft) / def.growthTime) * 100}%` }}></div>
                                    </div>
                                </Fragment>
                            )}

                            {ready && def && (
                                <Fragment>
                                    <span className={`${def.color} truncate w-full text-center px-1`}>{def.name}</span>
                                    <span className="text-[10px] text-mortal font-bold mt-1">可采摘</span>
                                </Fragment>
                            )}
                        </div>
                    );
                })}
            </div>

            <div className="flex justify-center items-center gap-4 mt-3 flex-shrink-0">
                <button className={`btn-cave w-12 text-lg ${page === 0 ? 'invisible' : ''}`} onClick={() => setPage(0)}>◀</button>
                <span className="font-bold text-gray-500">{page + 1} / 2</span>
                <button className={`btn-cave w-12 text-lg ${page === 1 ? 'invisible' : ''}`} onClick={() => {
                    if (maxFields > 32) setPage(1);
                    else window.AppNative?.showToast('未开拓到第二页', false);
                }}>▶</button>
            </div>
        </div>
    );
}
