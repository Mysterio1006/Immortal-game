import { h, Fragment } from 'preact';
import { useGameStore } from '../../store.js';

interface Props {
    title: string;
    titleClass?: string;
    children: any;
    footer?: any;
    showDefaultClose?: boolean;
}

export default function ModalLayout({ title, titleClass = "", children, footer, showDefaultClose = false }: Props) {
    const s = useGameStore();
    return (
        <Fragment>
            <h3 className={`text-center font-bold text-lg mb-3 m-0 flex-shrink-0 ${titleClass}`}>{title}</h3>
            <div className="overflow-y-auto shrink min-h-0 flex flex-col gap-3 pr-1 w-full relative">
                {children}
            </div>
            {footer}
            {showDefaultClose && (
                <button className="btn bg-[#e6dac6] text-[#3e332a] border-transparent shadow-sm mt-3 flex-shrink-0 hover:bg-[#d8cebc] w-full" onClick={s.closeModal}>关闭 / 确定</button>
            )}
        </Fragment>
    );
}
