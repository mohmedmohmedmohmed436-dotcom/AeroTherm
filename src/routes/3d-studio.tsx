import { SectionHeading } from "@/components/site/Labels";
import { ModelStudio } from "@/components/studio/ModelStudio";

export default function StudioPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <SectionHeading eyebrow="3D Studio" title="Explore the conceptual models">
        <p>
          Drag to rotate, scroll or pinch to zoom, and adjust the Explode slider to inspect internal thermal layers.
          Works with mouse and touch.
        </p>
      </SectionHeading>
      <ModelStudio />
    </div>
  );
}
