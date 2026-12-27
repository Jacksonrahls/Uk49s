import { useEffect, useState } from "react";
import { api } from "../api";
import TestimonialCard from "./TestimonialCard";

export default function Testimonials() {
  const [testimonials, setTestimonials] = useState([]);

  useEffect(() => {
    api.getTestimonials().then(setTestimonials).catch(() => {});
  }, []);

  if (testimonials.length === 0) return null;

  return (
    <section className="testimonials">
      <div className="section-heading">
        <h2>Testimonials</h2>
        <p className="page__updated">What our community says</p>
      </div>
      <div className="testimonials__grid">
        {testimonials.map((testimonial) => (
          <TestimonialCard key={testimonial.id} testimonial={testimonial} />
        ))}
      </div>
    </section>
  );
}