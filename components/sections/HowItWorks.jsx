import { SectionHeading } from "@/components/ui/SectionHeading";
import { StepCard } from "@/components/sections/StepCard";

const steps = [
  { title: "Elegí tu juego", text: "Buscá por título o plataforma y agregalo al carrito." },
  { title: "Pagá seguro", text: "Tarjeta, transferencia o billetera digital, con pago cifrado." },
  { title: "Activá tu clave", text: "Recibís el código por email y en tu biblioteca. Lo canjeás en tu plataforma." },
];

export function HowItWorks() {
  return (
    <section id="como-funciona" className="scroll-mt-16 border-t border-line py-20">
      <div className="wrap">
        <SectionHeading title="Cómo funciona la compra" />
        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map((s, i) => <StepCard key={s.title} number={i + 1} {...s} />)}
        </ol>
      </div>
    </section>
  );
}
