"use server";

import { headers } from "next/headers";
import { enviarEmail, escaparHtml } from "@/lib/email";
import { bloqueado, registrarFalha } from "@/lib/limite-tentativas";
import { linhasPedido, mensagemWhatsapp, validarPedido, type PedidoTeste } from "@/core/pedido-teste";
import { linkWhatsappFox as linkWhatsapp } from "./contato";

export type EstadoPedido =
  | { fase: "inicio" }
  | {
      fase: "erro";
      erros: Partial<Record<keyof PedidoTeste, string>>;
      geral?: string;
      /** O que a pessoa digitou, para o formulário voltar preenchido */
      valores: ValoresDigitados;
      /** Muda a cada envio com erro, para o formulário remontar com os valores */
      tentativa: number;
    }
  | { fase: "enviado"; whatsapp: string }
  | { fase: "concluir"; whatsapp: string };

export interface ValoresDigitados {
  nome: string;
  empresa: string;
  cnpj: string;
  whatsapp: string;
  ramo: string;
  estados: string[];
  perfil: string;
}

function lerValores(dados: FormData): ValoresDigitados {
  const v = (k: string) => {
    const x = dados.get(k);
    return typeof x === "string" ? x.slice(0, 200) : "";
  };
  return {
    nome: v("nome"),
    empresa: v("empresa"),
    cnpj: v("cnpj"),
    whatsapp: v("whatsapp"),
    ramo: v("ramo"),
    estados: dados.getAll("estados").filter((x): x is string => typeof x === "string").slice(0, 27),
    perfil: v("perfil"),
  };
}

/** Abaixo deste tempo entre abrir a página e enviar, quase sempre é robô. */
const TEMPO_MINIMO_MS = 2500;

/**
 * Recebe o pedido de teste da página pública.
 * Manda por e-mail para PEDIDOS_TESTE_EMAIL quando o envio está configurado;
 * sem isso, devolve o link de WhatsApp para a pessoa concluir o pedido com a Fox.
 */
export async function pedirTeste(anterior: EstadoPedido, dados: FormData): Promise<EstadoPedido> {
  const tentativa = (anterior.fase === "erro" ? anterior.tentativa : 0) + 1;
  const valores = lerValores(dados);
  // Campo-armadilha: invisível para pessoas, preenchido por robôs.
  if (typeof dados.get("site") === "string" && dados.get("site") !== "") return { fase: "concluir", whatsapp: linkWhatsapp("") };
  const aberto = Number(dados.get("aberto"));
  if (Number.isFinite(aberto) && aberto > 0 && Date.now() - aberto < TEMPO_MINIMO_MS) {
    return { fase: "erro", erros: {}, geral: "Envio rápido demais. Confira os dados e envie de novo.", valores, tentativa };
  }

  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0]?.trim() || "sem-ip";
  const chave = `pedido-teste:${ip}`;
  if (bloqueado(chave)) {
    return {
      fase: "erro",
      erros: {},
      geral: "Recebemos vários pedidos deste endereço. Tente de novo em 15 minutos ou chame no WhatsApp.",
      valores,
      tentativa,
    };
  }

  const r = validarPedido(dados);
  if (!r.ok) return { fase: "erro", erros: r.erros, valores, tentativa };
  registrarFalha(chave);

  const whatsapp = linkWhatsapp(mensagemWhatsapp(r.pedido));
  const destino = process.env.PEDIDOS_TESTE_EMAIL?.trim();
  if (!destino) return { fase: "concluir", whatsapp };

  const linhas = linhasPedido(r.pedido);
  const envio = await enviarEmail({
    para: [destino],
    assunto: `Pedido de teste: ${r.pedido.empresa}`,
    texto: ["Novo pedido de teste pela página do FoxLicita Pro.", "", ...linhas].join("\n"),
    html: `<p>Novo pedido de teste pela página do FoxLicita Pro.</p><ul>${linhas
      .map((l) => `<li>${escaparHtml(l)}</li>`)
      .join("")}</ul>`,
  });
  return envio.ok ? { fase: "enviado", whatsapp } : { fase: "concluir", whatsapp };
}
