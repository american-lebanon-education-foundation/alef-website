import { dafWidgetSlotProps, isDafWidgetEnabled } from "@/lib/donateConfig";

// Empty mount point for a future donor advised fund widget. Nothing is visible,
// and no vendor script is loaded. The slot is omitted unless DAF_WIDGET_ENABLED=true.
export default function DafWidgetSlot() {
    const props = dafWidgetSlotProps(isDafWidgetEnabled());
    if (!props) return null;
    return <div {...props} />;
}
