import { Star, Users, MessageCircle } from "lucide-react";

interface Testimonial {
  id: number;
  name: string;
  role: string;
  avatar: string;
  rating: number;
  comment: string;
}

interface TestimonialsSectionProps {
  className?: string;
}

export default function TestimonialsSection({ className }: TestimonialsSectionProps) {
  const testimonials: Testimonial[] = [
    {
      id: 1,
      name: "Ana Silva",
      role: "Empreendedora Digital",
      avatar: "/images/avatars/ana.jpg",
      rating: 5,
      comment: "Migrar para a Sellfy aumentou meus lucros em 40% graças à taxa baixa. O suporte é excepcional!",
    },
    {
      id: 2,
      name: "Carlos Mendes",
      role: "Curso Online de Fotografia",
      avatar: "/images/avatars/carlos.jpg",
      rating: 5,
      comment: "A plataforma é intuitiva e o recebimento rápido me ajuda a reinvestir no meu negócio toda semana.",
    },
    {
      id: 3,
      name: "Fernanda Lima",
      role: "Ebooks de Desenvolvimento Pessoal",
      avatar: "/images/avatars/fernanda.jpg",
      rating: 4,
      comment: "Excelente custo-benefício. A única plataforma que não cobra mensalidade e ainda entrega rápido.",
    },
    {
      id: 4,
      name: "Roberto Santos",
      role: "Templates para Notion",
      avatar: "/images/avatars/roberto.jpg",
      rating: 5,
      comment: "Migrei de outra plataforma e economizo quase R$ 300 por mês em taxas. Recomendo demais!",
    },
  ];

  return (
    <section className={`py-20 sm:py-28 ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight mb-4">
            O que nossos usuários dizem
          </h2>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Junte-se a milhares de criadores que estão vendendo mais com menos taxas
          </p>
        </div>

        <div className="grid gap-6">
          <div className="p-8 rounded-2xl bg-card border border-border">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground tracking-tight">Comunidade Sellfy</h3>
                <p className="text-sm text-muted-foreground">
                  +5.000 criadores satisfeitos
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-primary" />
                <span>4.8/5 avaliação média</span>
              </div>
              <div className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-primary" />
                <span>92% recomendariam a um amigo</span>
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {testimonials.map((testimonial) => (
              <div
                key={testimonial.id}
                className="p-6 rounded-2xl bg-card border border-border hover:border-primary/30 transition-colors duration-300"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Users className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-foreground tracking-tight">{testimonial.name}</h3>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 mb-3">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${star <= testimonial.rating ? "text-primary" : "text-muted-foreground/30"}`}
                    />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  &ldquo;{testimonial.comment}&rdquo;
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
