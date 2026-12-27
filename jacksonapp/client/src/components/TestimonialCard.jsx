import { useState } from "react";
import { initials, avatarBackground } from "../avatar";

export default function TestimonialCard({ testimonial }) {
  const [imgError, setImgError] = useState(false);

  return (
    <figure className="testimonial-card">
      <div className="testimonial-card__head">
        {testimonial.url && !imgError ? (
          <img
            className="testimonial-card__avatar"
            src={testimonial.url}
            alt={testimonial.name}
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <span
            className="testimonial-card__avatar testimonial-card__avatar--fallback"
            style={{ background: avatarBackground(testimonial.name) }}
          >
            {initials(testimonial.name)}
          </span>
        )}
        <figcaption className="testimonial-card__name">{testimonial.name}</figcaption>
      </div>
      <blockquote className="testimonial-card__content">{testimonial.content}</blockquote>
    </figure>
  );
}