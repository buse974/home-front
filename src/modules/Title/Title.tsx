import type { WidgetComponentProps } from "../../types";
import { useDashboardInfo } from "../../contexts/DashboardInfoContext";
import { useElementSize } from "../../hooks/useElementSize";

export type TitleAlign = "left" | "center" | "right";

const ALIGN_CLASS: Record<TitleAlign, string> = {
  left: "justify-start text-left",
  center: "justify-center text-center",
  right: "justify-end text-right",
};

// Average glyph width of the bold title font, relative to its font size.
const CHAR_WIDTH_RATIO = 0.6;
const MIN_FONT_SIZE = 16;
const MAX_FONT_SIZE = 160;

/**
 * Dashboard title as a regular widget: place it and size it like any other.
 * Shows the widget's own name when it has one, otherwise the dashboard name.
 * The text scales to fill the widget on a single line.
 */
export function Title({ dashboardWidget }: WidgetComponentProps) {
  const dashboardInfo = useDashboardInfo();
  const [boxRef, box] = useElementSize();

  const text =
    dashboardWidget.name?.trim() || dashboardInfo?.name?.trim() || "Titre";
  const config = dashboardWidget.config || {};
  const align: TitleAlign =
    config.align === "center" || config.align === "right" ? config.align : "left";

  const fontSize = Math.max(
    MIN_FONT_SIZE,
    Math.min(
      MAX_FONT_SIZE,
      box.height * 0.6,
      box.width / (Math.max(text.length, 4) * CHAR_WIDTH_RATIO),
    ),
  );

  return (
    <div className="relative h-full flex flex-col p-4 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10">
      <div
        ref={boxRef}
        className={`flex-1 min-h-0 w-full flex items-center overflow-hidden ${ALIGN_CLASS[align]}`}
      >
        {box.height > 0 && (
          <h1
            className="font-bold leading-none whitespace-nowrap bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent"
            style={{ fontSize, paddingBottom: "0.1em" }}
          >
            {text}
          </h1>
        )}
      </div>
    </div>
  );
}
