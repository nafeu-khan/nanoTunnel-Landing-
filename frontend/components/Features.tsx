import type { Feature } from "@/lib/types";
import { Icon } from "./Icon";
import { Reveal } from "./Reveal";

export function Features({ features }: { features: Feature[] }) {
  return (
    <ul className="features">
      {features.map((f, i) => (
        <Reveal as="li" key={f.title} delay={(i % 3) * 0.08} className={`feature ${i < 2 ? "feature-wide" : ""}`}>
          <span className="feature-icon">
            <Icon name={f.icon} size={20} />
          </span>
          <h3>{f.title}</h3>
          <p>{f.body}</p>
        </Reveal>
      ))}
    </ul>
  );
}
