const moeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatarMoeda(valor: number) {
  return moeda.format(valor);
}

export function normalizarTelefoneWhatsApp(telefone: string) {
  const digitos = telefone.replace(/\D/g, "");
  return digitos.length === 10 || digitos.length === 11 ? `55${digitos}` : digitos;
}

function campo(id: string, conteudo: string | number): string {
  const str = String(conteudo);
  return `${id}${String(str.length).padStart(2, "0")}${str}`;
}

function normalizarNome(nome: string): string {
  if (!nome || typeof nome !== "string") return "PRESTADOR";
  return nome
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, "")
    .trim()
    .slice(0, 25) || "PRESTADOR";
}

function normalizarCidade(cidade: string): string {
  if (!cidade || typeof cidade !== "string") return "BRASIL";
  return cidade
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, "")
    .trim()
    .slice(0, 15) || "BRASIL";
}

function normalizarTxid(txid: string): string {
  if (!txid || typeof txid !== "string") return "***";
  return txid
    .replace(/[^A-Za-z0-9]/g, "")
    .toUpperCase()
    .slice(0, 25) || "***";
}

function calcularCRC16CCITT(dados: string): string {
  const bytes = new TextEncoder().encode(dados);
  let crc = 0xffff;
  const polinomio = 0x1021;
  
  for (let i = 0; i < bytes.length; i++) {
    crc ^= bytes[i] << 8;
    for (let j = 0; j < 8; j++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ polinomio) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export function gerarPixCopiaECola({
  chave,
  valor,
  nome,
  cidade,
  txid,
}: {
  chave: string;
  valor: number | string;
  nome: string;
  cidade: string;
  txid: string;
}): string {
  const nomeLimpo = normalizarNome(nome);
  const cidadeLimpa = normalizarCidade(cidade);
  const txidLimpo = normalizarTxid(txid);
  
  const merchantAccount = campo("00", "br.gov.bcb.pix") + campo("01", chave.trim());
  
  const payload = 
    campo("00", "01") +
    campo("26", merchantAccount) +
    campo("52", "0000") +
    campo("53", "986") +
    campo("54", Number(valor).toFixed(2)) +
    campo("58", "BR") +
    campo("59", nomeLimpo) +
    campo("60", cidadeLimpa) +
    campo("62", campo("05", txidLimpo)) +
    "6304";
  
  const crc = calcularCRC16CCITT(payload);
  return payload + crc;
}