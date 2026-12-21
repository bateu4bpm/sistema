import { BATEU_CONFIG } from "./config.js";

export function onlyDigits(v) {
  return String(v || "").replace(/\D/g, "");
}

export function maskCpf(digits) {
  const d = onlyDigits(digits);
  if (d.length !== 11) return "***.***.***-**";
  return `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**`;
}

export function firstName(full) {
  return String(full || "").trim().split(/\s+/)[0] || "";
}

export function waUrl(phone, text) {
  const d = onlyDigits(phone);
  if (d.length < 10) return null;
  const e164 = d.startsWith("55") ? d : `55${d}`;
  return `https://wa.me/${e164}?text=${encodeURIComponent(text)}`;
}

export function isFixedHoliday(dateStr) {
  const mmdd = String(dateStr || "").slice(5);
  return BATEU_CONFIG.FERIADOS_FIXOS_MMDD.includes(mmdd);
}

export function turnoFromDate(dateObj) {
  const mins = dateObj.getHours() * 60 + dateObj.getMinutes();
  return mins < 13 * 60 + 30 ? "manha" : "tarde";
}

export function msgPosAtendimento(row) {
  const linkRetirada = `${BATEU_CONFIG.PUBLIC_URL}?cpf=${row.cpf_digits}&tipo=retirada_presencial`;
  const ass = row.eh_assessoria
    ? `\n• Assessor/Adv.: ${row.assessor_nome || "-"} (${row.assessor_doc_tipo || ""}: ${row.assessor_doc_numero || ""})`
    : "";
  const base = `*Resumo do Atendimento - B.A.T.E.U.*\n• Envolvido: ${row.nome_completo}\n• CPF: ${row.cpf_digits}\n• Nº B.A.T.E.U.: ${row.numero_bateu || "Não informado"}${ass}`;

  if (row.tipo_slug === "confeccao_presencial") {
    return `${base}\n\nAtendimento concluído, agende sua retirada:\n${linkRetirada}`;
  }
  if (row.tipo_slug === "retirada_presencial") {
    return `${base}\n\nAtendimento concluído. Sua documentação foi entregue.`;
  }
  return `${base}\n\nSua solicitação foi atendida. Na próxima mensagem enviaremos o arquivo PDF do seu B.A.T.E.U.`;
}

export function msgPendenciaDoc(row) {
  const link = `${BATEU_CONFIG.PUBLIC_URL}?reagendar=${row.token_reagendamento}`;
  return `*Pendência de Documentação - B.A.T.E.U.*\nOlá, ${row.nome_completo}! Seu atendimento (B.A.T.E.U.: ${row.numero_bateu || "-"}) não pôde ser concluído por falta de documentação obrigatória.\n\nSerá necessário reagendar após reunir os documentos:\n${link}`;
}

export function msgReducaoEquipe(row, modo, motivo = "Redução de equipe") {
  const link = `${BATEU_CONFIG.PUBLIC_URL}?reagendar=${row.token_reagendamento}`;
  const dt = row.data_hora_agendada ? new Date(row.data_hora_agendada) : null;
  const dataStr = dt ? dt.toLocaleDateString("pt-BR") : "";
  const horaStr = dt ? dt.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : "";

  if (modo === "atraso_turno_atual") {
    return `*Aviso de Atendimento - B.A.T.E.U.*\nOlá, ${row.nome_completo}! Informamos que neste período do dia ${dataStr} estamos operando com equipe reduzida.\n\nSeu agendamento de ${row.tipo_slug} às ${horaStr} (B.A.T.E.U.: ${row.numero_bateu || "-"}) continua mantido, porém pode ocorrer atrasos. Agradecemos a compreensão. Caso deseje, reagende para um melhor atendimento:\n${link}`;
  }
  return `*Aviso de Reagendamento - B.A.T.E.U.*\nOlá, ${row.nome_completo}! Devido a ${motivo} no dia ${dataStr}, recomendamos reagendar seu horário de ${row.tipo_slug} às ${horaStr} (B.A.T.E.U.: ${row.numero_bateu || "-"}):\n${link}`;
}
