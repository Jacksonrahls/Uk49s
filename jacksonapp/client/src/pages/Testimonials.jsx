import { useEffect, useState } from "react";
import { api } from "../api";
import TestimonialCard from "../components/TestimonialCard";

export default function TestimonialsPage() {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getTestimonials()
      .then(setTestimonials)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page content-page">
      <h1>Testimonials</h1>
      <p>Real feedback from our community — here's what players say about checking UK49s results with us.</p>

      {loading ? (
        <p>Loading…</p>
      ) : testimonials.length === 0 ? (
        <p>No testimonials yet — check back soon.</p>
      ) : (
        <div className="testimonials__grid testimonials__grid--page">
          {testimonials.map((testimonial) => (
            <TestimonialCard key={testimonial.id} testimonial={testimonial} />
          ))}
        </div>
      )}
    </div>
  );
}