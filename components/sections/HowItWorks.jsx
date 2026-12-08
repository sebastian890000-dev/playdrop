import { SectionHeading } from "@/components/ui/SectionHeading";
import { StepCard } from "@/components/sections/StepCard";

const steps = [
  { title: "Elegí tu juego", text: "Buscá por título o por consola y agregalo al carrito." },
  { title: "Pagá en bolivianos", text: "Con tarjeta, transferencia o billetera digital. El pago va cifrado." },
  { title: "Recibí la cuenta", text: "Te llega por email con los pasos para descargar el juego en tu consola." },
];

export function HowItWorks() {
  return (
    <section id="como-funciona" className="scroll-mt-16 py-20">
      <div className="wrap">
        <SectionHeading title="Cómo comprar" subtitle="Tres pasos, y el juego queda en tu consola." />
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {steps.map((s, i) => <StepCard key={s.title} number={i + 1} last={i === steps.length - 1} {...s} />)}
        </ol>
      </div>
    </section>
  );
}
