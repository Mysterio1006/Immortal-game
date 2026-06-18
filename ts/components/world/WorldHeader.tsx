import { h } from 'preact';

interface Props {
    title: string;
    onBack: () => void;
}

export default function WorldHeader({ title, onBack }: Props) {
    return (
        <div className="flex items-center mb-4 border-b border-borderC pb-3 flex-shrink-0">
            <button className="btn-cave px-3 py-1 flex-shrink-0" onClick={onBack}>◀ 返回</button>
            <h3 className="flex-1 text-center font-bold text-lg m-0">{title}</h3>
            <div className="w-14"></div>
        </div>
    );
}
