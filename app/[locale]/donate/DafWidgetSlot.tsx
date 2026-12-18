import Image from "next/image";
import { dafWidgetSlotProps, isDafWidgetEnabled } from "@/lib/donateConfig";

// Renders nothing unless DAF_WIDGET_ENABLED is exactly true. The link and logo
// are the documented DAF Direct assets. This file does not load their script.
export default function DafWidgetSlot() {
    const props = dafWidgetSlotProps(isDafWidgetEnabled());
    if (!props) return null;
    return (
        <div id={props.id}>
            <a href={props.href} target="_blank" rel="noopener noreferrer">
                <Image src={props.logoUrl} alt={props.logoAlt} width={200} height={86} />
            </a>
        </div>
    );
}
