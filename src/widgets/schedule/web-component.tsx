import { createRoot, type Root } from "react-dom/client";
import { TrainingSchedule } from "@schedule/components/TrainingSchedule/TrainingSchedule";
import "./web-component.scss";

class PadlhubScheduleWidget extends HTMLElement {
  private root: Root | null = null;

  connectedCallback() {
    if (this.root) {
      return;
    }

    this.root = createRoot(this);
    this.root.render(<TrainingSchedule />);
  }

  disconnectedCallback() {
    this.root?.unmount();
    this.root = null;
  }
}

if (!customElements.get("padlhub-schedule-widget")) {
  customElements.define("padlhub-schedule-widget", PadlhubScheduleWidget);
}
