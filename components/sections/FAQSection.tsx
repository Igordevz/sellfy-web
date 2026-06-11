"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { glassPanel } from "@/lib/glass";
import { cn } from "@/lib/utils";

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQSectionProps {
  className?: string;
}

export default function FAQSection({ className }: FAQSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const faqs: FAQItem[] = [
    {
      question: "A Sellfy realmente não tem mensalidade?",
      answer: "Sim! A Sellfy não cobra nenhuma taxa mensal ou de adesão. Você paga apenas 4% por cada venda realizada, sem custos fixos ou surpresas no final do mês.",
    },
    {
      question: "Como funciona o recebimento das vendas?",
      answer: "O recebimento é feito em 1-2 dias úteis diretamente na sua conta bancária cadastrada. Processamos os pagamentos diariamente e o transferimos automaticamente para você.",
    },
    {
      question: "Preciso de conhecimento técnico para usar a plataforma?",
      answer: "Nenhum! Nossa plataforma foi projetada para ser intuitiva e fácil de usar. Você pode criar sua conta, adicionar produtos e começar a vender em menos de 10 minutos, mesmo sem experiência técnica.",
    },
    {
      question: "Quais formas de pagamento são aceitas?",
      answer: "Aceitamos cartões de crédito (Visa, Mastercard, Elo, American Express), boleto bancário e PIX. Todas as transações são processadas com segurança e criptografia de ponta a ponta.",
    },
    {
      question: "E se eu precisar de ajuda ou suporte?",
      answer: "Nosso suporte especializado está disponível via chat, e-mail e telefone. Como usuário Sellfy, você tem acesso ao suporte VIP com respostas rápidas e soluções eficazes para qualquer dúvida ou problema.",
    },
    {
      question: "Posso vender qualquer tipo de infoproduto?",
      answer: "Sim! Você pode vender ebooks, cursos online, templates, memberships, áudios, vídeos, softwares e qualquer outro tipo de produto digital. Não há restrições de categoria ou nicho.",
    },
  ];

  return (
    <section id="faq" data-landing-reveal className={`py-20 sm:py-28 ${className}`}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight mb-4">
            Perguntas frequentes
          </h2>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Esclareça suas dúvidas antes de começar
          </p>
        </div>

        <div className={cn("rounded-3xl px-6 py-2 sm:px-8", glassPanel())}>
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className={`border-b border-border transition-colors duration-300 ${
                  isOpen ? "border-primary/30" : ""
                }`}
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="flex items-center justify-between w-full py-5 text-left group"
                >
                  <h3 className="text-base font-medium text-foreground group-hover:text-primary transition-colors duration-200 pr-4">
                    {faq.question}
                  </h3>
                  <Plus
                    className={`w-4 h-4 text-muted-foreground shrink-0 transition-all duration-300 ${
                      isOpen ? "rotate-45 text-primary" : "group-hover:text-foreground"
                    }`}
                  />
                </button>
                <div
                  className={`grid transition-all duration-300 ease-in-out ${
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="text-sm text-muted-foreground leading-relaxed pb-5">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
