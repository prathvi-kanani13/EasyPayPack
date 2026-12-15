import PreviousScans from "../Components/PreviousScans";
import AttachmentEditor from "../Components/AttachmentEditor";
import { useLayoutWidth } from "@/layout/Layout";

export default function PhotoScanTab({ readOnly = false }: { readOnly?: boolean }) {


    const width = useLayoutWidth();

    const breakpoints = {
        lg: 1024
    }

    const isLg = width >= breakpoints.lg;

    return (
        <div className={`flex flex-col gap-4 ${readOnly ? "pointer-events-none select-none opacity-95" : ""}`}>
            <div className={`flex gap-4 ${isLg ? 'flex-row' : 'flex-col'}`}>
                {/* left  */}
                <div className="flex-1 flex flex-col gap-4">
                    <AttachmentEditor />
                </div>

                {/* right  */}
                <div className="flex-1">
                    <PreviousScans />
                </div>

            </div>
        </div>
    );
}